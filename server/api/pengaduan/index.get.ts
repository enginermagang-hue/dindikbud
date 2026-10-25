import { useDb } from '../../utils/db'
import { pengaduan } from '../../db/schema'
import { desc, eq, or, and, like } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401 })
  const query = getQuery(event)
  const status = (query.status as string) || ''
  const q = (query.q as string) || ''
  const db = useDb()

  let conditions: any[] = []
  if (status) conditions.push(eq(pengaduan.status, status))
  if (q) {
    const pattern = `%${q}%`
    conditions.push(or(
      like(pengaduan.subject, pattern),
      like(pengaduan.name, pattern),
      like(pengaduan.email, pattern),
      like(pengaduan.ticketNo, pattern),
    ) as any)
  }

  const qb = db.select().from(pengaduan)
  const filtered = conditions.length ? qb.where(conditions.length === 1 ? conditions[0] : and(...conditions) as any) : qb
  return filtered.orderBy(desc(pengaduan.createdAt))
})
