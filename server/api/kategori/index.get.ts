import { useDb } from '../../utils/db'
import { kategori } from '../../db/schema'
import { desc } from 'drizzle-orm'

export default defineEventHandler(async () => {
  const db = useDb()
  return db.select().from(kategori).orderBy(desc(kategori.createdAt))
})
