import { mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'
import { MongoMemoryServer } from 'mongodb-memory-server-core'

export async function startLocalMongo() {
  const dbPath = resolve('.local/data')
  await mkdir(dbPath, { recursive: true })
  const mongo = await MongoMemoryServer.create({
    binary: { downloadDir: resolve('.local/bin'), version: '7.0.24' },
    instance: { dbPath, storageEngine: 'wiredTiger', ip: '127.0.0.1' },
  })
  return mongo.getUri()
}
