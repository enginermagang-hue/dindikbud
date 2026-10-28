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
  let start: Date
  let end: Date
  if (fromQ && toQ) {
    start = new Date(fromQ + 'T00:00:00')
    end = new Date(toQ + 'T23:59:59')
  } else {
    end = now
    start = new Date(now.getTime() - days * 86400000)
  }

  const db = useDb()
  const rows = await db
    .select({
      day: sql<string>`date(${pageViews.createdAt})`,
      pageviews: sql<number>`COUNT(*)`,
      visitors: sql<number>`COUNT(DISTINCT ${pageViews.ip})`,
    })
    .from(pageViews)
    .where(sql`${pageViews.createdAt} >= ${start.toISOString()} AND ${pageViews.createdAt} <= ${end.toISOString()}`)
    .groupBy(sql`date(${pageViews.createdAt})`)
    .orderBy(sql`date(${pageViews.createdAt})`)

  const map = new Map(rows.map((r) => [r.day, r]))
  const result: { date: string; label: string; pageviews: number; visitors: number }[] = []
  const dayNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']

  const totalDays = Math.max(1, Math.round((end.getTime() - start.getTime()) / 86400000) + 1)
  const cap = Math.min(totalDays, 90)
  for (let i = cap - 1; i >= 0; i--) {
    const d = new Date(end.getTime() - i * 86400000)
    const key = d.toISOString().slice(0, 10)
    const r = map.get(key)
    result.push({
      date: key,
      label: dayNames[d.getDay()] ?? '',
      pageviews: Number(r?.pageviews) || 0,
      visitors: Number(r?.visitors) || 0,
    })
  }
  return result
})