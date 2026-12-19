import { MongoClient } from 'mongodb'

let connection
export function getDatabase() {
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
