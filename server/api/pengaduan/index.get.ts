import { useDb } from '../../utils/db'
import { pengaduan } from '../../db/schema'
import { desc } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401 })
  const db = useDb()
  return db.select().from(pengaduan).orderBy(desc(pengaduan.createdAt))
})