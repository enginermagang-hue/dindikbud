import { useDb } from '../../../utils/db'
import { pageViews } from '../../../db/schema'
import { sql } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })

  const query = getQuery(event)
  const fromQ = query.from ? String(query.from) : ''
  const toQ = query.to ? String(query.to) : ''
  const days = Math.min(Number(query.days) || 7, 90)
  const now = new Date()
  const start = fromQ ? new Date(fromQ + 'T00:00:00') : new Date(now.getTime() - days * 86400000)
  const end = toQ ? new Date(toQ + 'T23:59:59') : now

  const db = useDb()
  const rows = await db
    .select({
      country: pageViews.country,
      city: pageViews.city,
      count: sql<number>`COUNT(*)`,
    })
    .from(pageViews)
    .where(sql`${pageViews.createdAt} >= ${start.toISOString()} AND ${pageViews.createdAt} <= ${end.toISOString()}`)
    .groupBy(pageViews.country, pageViews.city)
    .orderBy(sql`COUNT(*) DESC`)
    .limit(10)

  const grandTotalRow = await db
    .select({ c: sql<number>`COUNT(*)` })
    .from(pageViews)
    .where(sql`${pageViews.createdAt} >= ${start.toISOString()} AND ${pageViews.createdAt} <= ${end.toISOString()}`)
  const grand = Number(grandTotalRow[0]?.c) || 1

  return rows.map((r) => ({
    country: r.country || 'Unknown',
    city: r.city || 'Unknown',
    count: Number(r.count) || 0,
    percent: Math.round(((Number(r.count) || 0) / grand) * 100),
  }))
})