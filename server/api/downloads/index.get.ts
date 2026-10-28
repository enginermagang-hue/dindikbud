import { useDb } from '../../utils/db'
import { downloads } from '../../db/schema'
import { desc } from 'drizzle-orm'

export default defineEventHandler(async () => {
  const db = useDb()
  return db.select().from(downloads).orderBy(desc(downloads.createdAt))
})