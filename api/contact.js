import express from 'express'
import { MongoClient } from 'mongodb'

const app = express()
app.disable('x-powered-by')
app.use(express.json({ limit: '12kb' }))

let connection
function getDatabase() {
  if (!connection) {
    const client = new MongoClient(process.env.MONGODB_URI, {
      maxPoolSize: 5,
      serverSelectionTimeoutMS: 5000,
    })
    connection = client.connect().catch(async (error) => {
      connection = undefined
      await client.close()
      throw error
    })
  }
  return connection.then((client) => client.db(process.env.MONGODB_DB || 'aisu'))
}

async function notify(inquiry) {
  const { RESEND_API_KEY, CONTACT_FROM, CONTACT_TO } = process.env
  if (!RESEND_API_KEY || !CONTACT_FROM || !CONTACT_TO) throw new Error('Email configuration missing')
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + RESEND_API_KEY,
      'Content-Type': 'application/json',
      'Idempotency-Key': 'contact-' + inquiry._id,
    },
    body: JSON.stringify({
      from: CONTACT_FROM,
      to: [CONTACT_TO],
      reply_to: inquiry.email,
      subject: 'Aitheria • New portfolio inquiry',
      text: ['Name: ' + inquiry.name, 'Email: ' + inquiry.email, '', inquiry.message].join('\n'),
    }),
    signal: AbortSignal.timeout(5000),
  })
  if (!response.ok) throw new Error('Resend returned ' + response.status)
}

app.post('/api/contact', async (req, res) => {
  const body = req.body || {}
  const { id, website } = body
  const normalize = (value) => typeof value === 'string' ? value.trim() : ''
  const name = normalize(body.name)
  const email = normalize(body.email)
  const message = normalize(body.message)

  if (website) return res.status(201).json({ status: 'received' })
  if (typeof id !== 'string' || !/^[0-9a-f-]{36}$/i.test(id) ||
      !name || name.length > 100 || email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      message.length < 10 || message.length > 3000) {
    return res.status(400).json({ status: 'invalid' })
  }

  if (!process.env.MONGODB_URI) return res.status(503).json({ status: 'unavailable' })

  try {
    const collection = (await getDatabase()).collection('inquiries')
    const inquiry = await collection.findOneAndUpdate(
      { _id: id },
      { $setOnInsert: { name, email, message, createdAt: new Date() } },
      { upsert: true, returnDocument: 'after' },
    )
    if (inquiry.name !== name || inquiry.email !== email || inquiry.message !== message) {
      return res.status(409).json({ status: 'invalid' })
    }
    if (!inquiry.notifiedAt) {
      try {
        await notify(inquiry)
        await collection.updateOne({ _id: id }, { $set: { notifiedAt: new Date() } })
      } catch (error) {
        console.error('Inquiry email failed', error instanceof Error ? error.name : 'Error')
        return res.status(202).json({ status: 'saved' })
      }
    }
    return res.status(201).json({ status: 'received' })
  } catch (error) {
    console.error('Inquiry storage failed', error instanceof Error ? error.name : 'Error')
    return res.status(503).json({ status: 'unavailable' })
  }
})

app.all('/api/contact', (_req, res) => {
  res.set('Allow', 'POST').status(405).json({ status: 'method_not_allowed' })
})

app.use((error, _req, res, _next) => {
  if (error.type === 'entity.too.large') return res.status(413).json({ status: 'invalid' })
  if (error.type === 'entity.parse.failed') return res.status(400).json({ status: 'invalid' })
  res.status(500).json({ status: 'unavailable' })
})

export default app
