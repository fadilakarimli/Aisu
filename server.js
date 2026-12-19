import express from 'express'
import contact from './api/contact.js'
import content from './api/content.js'

if (!process.env.MONGODB_URI) {
  const { startLocalMongo } = await import('./localMongo.js')
  process.env.MONGODB_URI = await startLocalMongo()
}

const app = express()
app.disable('x-powered-by')
app.all('/api/contact', contact)
app.use(content)

app.listen(3001, '127.0.0.1', () => {
  console.log('Aitheria API running on http://127.0.0.1:3001')
})
