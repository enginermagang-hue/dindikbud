import { useDb } from '../../../utils/db'
import { pageViews } from '../../../db/schema'
import { sql } from 'drizzle-orm'

function classify(referrer: string | null): string {
  if (!referrer) return 'Direct'
  const r = referrer.toLowerCase()
  if (/google|bing|yahoo|duckduckgo|baidu|yandex/.test(r)) return 'Organic Search'
  if (/facebook|instagram|twitter|tiktok|youtube|linkedin|whatsapp/.test(r)) return 'Social'
  return 'Referral'
}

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
    .where(sql`${pageViews.createdAt} >= ${start.toISOString()} AND ${pageViews.createdAt} <= ${end.toISOString()}`)
    .groupBy(pageViews.referrer)

  const map = new Map<string, number>()
  for (const r of rows) {
    const src = classify(r.referrer)
    map.set(src, (map.get(src) || 0) + (Number(r.count) || 0))
  }
  const total = Array.from(map.values()).reduce((a, b) => a + b, 0) || 1
  return Array.from(map.entries()).map(([source, count]) => ({
    source,
    count,
    percent: Math.round((count / total) * 100),
  })).sort((a, b) => b.count - a.count)
})