import express from 'express'
import { createHash, createHmac, randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { getDatabase } from '../database.js'
import { initialContent } from '../src/initialContent.js'

const app = express()
app.disable('x-powered-by')
const lifetime = 8 * 60 * 60 * 1000
const cookie = 'aisu_session'
const cookieOptions = {
  httpOnly: true, sameSite: 'strict', secure: !!process.env.VERCEL || process.env.NODE_ENV === 'production',
  path: '/api/content',
}
const hash = value => createHash('sha256').update(value).digest('hex')
const deriveKey = promisify(scrypt)

async function verifyPassword(password) {
  if (typeof password !== 'string') return false
  const stored = process.env.ADMIN_PASSWORD
  if (!stored.startsWith('scrypt:')) {
    return timingSafeEqual(Buffer.from(hash(password)), Buffer.from(hash(stored)))
  }
  const match = /^scrypt:([a-f0-9]{32}):([a-f0-9]{128})$/.exec(stored)
  if (!match) return false
  const key = await deriveKey(password, Buffer.from(match[1], 'hex'), 64)
  return timingSafeEqual(key, Buffer.from(match[2], 'hex'))
}
const sessionId = token => createHmac('sha256', process.env.ADMIN_PASSWORD).update(token).digest('hex')
const seedImages = new Set(initialContent.projects.map(item => item.image))
const imagePath = '/api/content?image='

let initialized
async function initialize(db) {
  await db.collection('adminAccess').createIndex({ expires: 1 }, { expireAfterSeconds: 0 })
  await db.collection('site').updateOne({ _id: 'public' }, { $setOnInsert: initialContent }, { upsert: true })
}

app.use(async (req, res, next) => {
  res.set('Cache-Control', 'private, no-store')
  if (req.method !== 'GET' && (req.get('X-Aisu') !== 'admin' || !req.is('application/json'))) {
    return res.sendStatus(403)
  }
  if (!process.env.MONGODB_URI) return res.sendStatus(503)
  const db = await getDatabase()
  initialized ??= initialize(db).catch(error => {
    initialized = undefined
    throw error
  })
  await initialized
  req.site = db.collection('site')
  req.access = db.collection('adminAccess')
  req.images = db.collection('projectImages')
  if (req.method !== 'GET' || req.query.session) {
    if (!process.env.ADMIN_PASSWORD || process.env.ADMIN_PASSWORD.length < 16) return res.sendStatus(503)
    const token = req.headers.cookie?.match(/(?:^|;\s*)aisu_session=([a-f0-9]{64})(?:;|$)/)?.[1]
    if (token) req.sessionKey = sessionId(token)
  }
  next()
})

async function authenticated(req) {
  return req.sessionKey && await req.access.findOne({ _id: req.sessionKey, expires: { $gt: new Date() } })
}

app.get('/api/content', async (req, res) => {
  if (req.query.session) {
    return res.json({ signedIn: !!(await authenticated(req)) })
  }
  if (req.query.image) {
    if (typeof req.query.image !== 'string' || !/^[a-f0-9]{64}$/.test(req.query.image)) return res.sendStatus(404)
    const image = await req.images.findOne({ _id: req.query.image })
    if (!image) return res.sendStatus(404)
    return res.set('Cache-Control', 'public, max-age=31536000, immutable')
      .set('X-Content-Type-Options', 'nosniff').type('image/webp').send(image.data.buffer)
  }
  const data = await req.site.findOne({ _id: 'public' }, { projection: { _id: 0 } })
  if (String(data.revision) === req.query.revision) return res.status(204).end()
  res.json(data)
})

app.post('/api/content', express.json({ limit: '2kb' }), async (req, res) => {
  const ip = process.env.VERCEL ? req.get('x-vercel-forwarded-for') || req.ip : req.ip
  const window = Math.floor(Date.now() / 600000)
  const key = 'login-' + hash(ip) + '-' + window
  const attempt = await req.access.findOneAndUpdate({ _id: key }, {
    $inc: { count: 1 }, $setOnInsert: { expires: new Date((window + 1) * 600000) },
  }, { upsert: true, returnDocument: 'after' })
  if (attempt.count > 10) return res.sendStatus(429)
  const password = req.body?.password
  if (!await verifyPassword(password)) {
    return res.sendStatus(401)
  }
  const token = randomBytes(32).toString('hex')
  await req.access.insertOne({ _id: sessionId(token), expires: new Date(Date.now() + lifetime) })
  res.cookie(cookie, token, { ...cookieOptions, maxAge: lifetime }).status(204).end()
})

app.delete('/api/content', async (req, res) => {
  if (req.sessionKey) await req.access.deleteOne({ _id: req.sessionKey })
  res.clearCookie(cookie, cookieOptions).status(204).end()
})

function validLink(value) {
  if (typeof value !== 'string' || value.length > 2048 || !URL.canParse(value)) return false
  const link = new URL(value)
  return link.protocol === 'https:' && !link.username && !link.password
}

function validItems(items) {
  return Array.isArray(items) && items.length <= 100 &&
    items.every(item => typeof item?.id === 'string' && /^[a-z0-9-]{1,64}$/.test(item.id) &&
      typeof item.name === 'string' && item.name.trim() && item.name.length <= 100) &&
    new Set(items.map(item => item.id)).size === items.length
}

app.put('/api/content', async (req, res, next) => {
  if (!await authenticated(req)) return res.sendStatus(401)
  next()
}, express.json({ limit: '3mb' }), async (req, res) => {
  const { revision, projects, skills } = req.body || {}
  if (!Number.isSafeInteger(revision) || !validItems(projects) || !validItems(skills)) return res.sendStatus(400)
  const content = { projects: [], skills: [] }
  for (const { id, name, url, category, icon } of skills) {
    if (![0, 1, 2].includes(category) || !Number.isInteger(icon) || icon < 0 || icon > 8 ||
        (url !== '' && !validLink(url))) return res.sendStatus(400)
    content.skills.push({ id, name: name.trim(), url, category, icon })
  }
  const uploads = []
  for (const project of projects) {
    const { id, name, url } = project
    let { image } = project
    if (!validLink(url) || typeof image !== 'string') return res.sendStatus(400)
    if (image.startsWith('data:image/webp;base64,')) {
      const data = Buffer.from(image.slice(23), 'base64')
      if (data.length > 1500000 || data.toString('ascii', 0, 4) !== 'RIFF' ||
          data.toString('ascii', 8, 12) !== 'WEBP') return res.sendStatus(400)
      const digest = hash(data)
      uploads.push({ digest, data })
      image = imagePath + digest
    } else if (!seedImages.has(image) && !validLink(image) && !/^\/api\/content\?image=[a-f0-9]{64}$/.test(image)) {
      return res.sendStatus(400)
    }
    content.projects.push({ id, name: name.trim(), url, image })
  }
  // Content-addressed covers are reusable when a save is retried.
  for (const { digest, data } of uploads) {
    await req.images.updateOne({ _id: digest }, { $setOnInsert: { data } }, { upsert: true })
  }
  const updated = await req.site.findOneAndUpdate({ _id: 'public', revision }, {
    $set: content, $inc: { revision: 1 },
  }, { returnDocument: 'after', projection: { _id: 0 } })
  if (!updated) return res.sendStatus(409)
  res.json(updated)
})

app.use((error, _req, res, _next) => {
  if (error.type === 'entity.too.large') return res.sendStatus(413)
  if (error.type === 'entity.parse.failed') return res.sendStatus(400)
  console.error('Content API error', error.name, error.code)
  res.sendStatus(503)
})

export default app
