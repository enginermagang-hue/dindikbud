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
  const limit = Math.min(Number(query.limit) || 10, 50)
  const db = useDb()
  const now = new Date()
  const start = fromQ ? new Date(fromQ + 'T00:00:00') : new Date(now.getTime() - days * 86400000)
  const end = toQ ? new Date(toQ + 'T23:59:59') : now

  const rows = await db
    .select({
      path: pageViews.path,
      views: sql<number>`COUNT(*)`,
      unique: sql<number>`COUNT(DISTINCT ${pageViews.ip})`,
    })
    .from(pageViews)
    .where(sql`${pageViews.createdAt} >= ${start.toISOString()} AND ${pageViews.createdAt} <= ${end.toISOString()}`)
    .groupBy(pageViews.path)
    .orderBy(sql`COUNT(*) DESC`)
    .limit(limit)

  return rows.map((r) => ({
    path: r.path,
    title: r.path === '/' ? 'Beranda' : r.path,
    views: Number(r.views) || 0,
    unique: Number(r.unique) || 0,
    avgDuration: 0,
    bounce: 0,
    trend: 0,
  }))
})