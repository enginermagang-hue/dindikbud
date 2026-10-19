import { drizzle } from 'drizzle-orm/libsql'
import { createClient } from '@libsql/client'
import * as schema from '../db/schema'

let _db: ReturnType<typeof drizzle> | null = null

export function useDb() {
  if (_db) return _db
  const config = useRuntimeConfig()
  const url = (config.tursoDatabaseUrl as string) || process.env.TURSO_DATABASE_URL || 'file:./local.db'
  const authToken = (config.tursoAuthToken as string) || process.env.TURSO_AUTH_TOKEN
  const client = createClient({ url, authToken })
  _db = drizzle({ client, schema })
  return _db
}