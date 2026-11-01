import { useDb } from '../../utils/db'
import { berita } from '../../db/schema'
import { eq, sql } from 'drizzle-orm'

export default defineEventHandler(async () => {
  const db = useDb()
  const [row] = await db
    .select({ total: sql<number>`COUNT(*)` })
    .from(berita)
    .where(eq(berita.status, 'published'))
  return { total: Number(row?.total || 0) }
})
