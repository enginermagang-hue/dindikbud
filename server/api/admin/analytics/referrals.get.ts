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
    .select({ referrer: pageViews.referrer, count: sql<number>`COUNT(*)` })
    .from(pageViews)
    .where(sql`${pageViews.createdAt} >= ${start.toISOString()} AND ${pageViews.createdAt} <= ${end.toISOString()} AND ${pageViews.referrer} IS NOT NULL AND ${pageViews.referrer} != ''`)
    .groupBy(pageViews.referrer)
    .orderBy(sql`COUNT(*) DESC`)
    .limit(20)

  const domainMap = new Map<string, number>()
  for (const r of rows) {
    let domain = r.referrer || ''
    try { domain = new URL(domain).hostname } catch { domain = (domain.replace(/^https?:\/\//, '').split('/')[0]) || domain }
    domainMap.set(domain, (domainMap.get(domain) || 0) + (Number(r.count) || 0))
  }
  return Array.from(domainMap.entries()).map(([domain, count]) => ({ domain, count })).sort((a, b) => b.count - a.count).slice(0, 10)
})