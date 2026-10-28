import { useDb } from '../../../utils/db'
import { pageViews } from '../../../db/schema'
import { sql, gte } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })

  const query = getQuery(event)
  const range = (query.range as string) || '7d'
  const fromQ = query.from ? String(query.from) : ''
  const toQ = query.to ? String(query.to) : ''

  const now = new Date()
  let start: Date
  let end: Date
  let prevStart: Date
  let prevEnd: Date

  if (fromQ && toQ) {
    start = new Date(fromQ + 'T00:00:00')
    end = new Date(toQ + 'T23:59:59')
    const span = end.getTime() - start.getTime()
    prevEnd = new Date(start.getTime() - 1)
    prevStart = new Date(prevEnd.getTime() - span)
  } else {
    const days = range === '30d' || range === 'prev30d' ? 30 : 7
    start = new Date(now.getTime() - days * 86400000)
    end = now
    prevStart = new Date(start.getTime() - days * 86400000)
    prevEnd = start
  }

  const db = useDb()
  const [cur] = await db
    .select({
      pageviews: sql<number>`COUNT(*)`,
      uniqueVisitors: sql<number>`COUNT(DISTINCT ${pageViews.ip})`,
    })
    .from(pageViews)
    .where(sql`${pageViews.createdAt} >= ${start.toISOString()} AND ${pageViews.createdAt} <= ${end.toISOString()}`)
  const [prev] = await db
    .select({
      pageviews: sql<number>`COUNT(*)`,
      uniqueVisitors: sql<number>`COUNT(DISTINCT ${pageViews.ip})`,
    })
    .from(pageViews)
    .where(sql`${pageViews.createdAt} >= ${prevStart.toISOString()} AND ${pageViews.createdAt} <= ${prevEnd.toISOString()}`)

  const pv = Number(cur?.pageviews) || 0
  const pvPrev = Number(prev?.pageviews) || 0
  const uv = Number(cur?.uniqueVisitors) || 0
  const uvPrev = Number(prev?.uniqueVisitors) || 0
  const trendPv = pvPrev > 0 ? Math.round(((pv - pvPrev) / pvPrev) * 100) : (pv > 0 ? 100 : 0)
  const trendUv = uvPrev > 0 ? Math.round(((uv - uvPrev) / uvPrev) * 100) : (uv > 0 ? 100 : 0)

  const devices = await db
    .select({ device: pageViews.device, count: sql<number>`COUNT(*)` })
    .from(pageViews)
    .where(sql`${pageViews.createdAt} >= ${start.toISOString()} AND ${pageViews.createdAt} <= ${end.toISOString()}`)
    .groupBy(pageViews.device)
  const browsers = await db
    .select({ browser: pageViews.browser, count: sql<number>`COUNT(*)` })
    .from(pageViews)
    .where(sql`${pageViews.createdAt} >= ${start.toISOString()} AND ${pageViews.createdAt} <= ${end.toISOString()}`)
    .groupBy(pageViews.browser)

  const topDevice = devices.sort((a, b) => Number(b.count) - Number(a.count))[0]
  const topBrowser = browsers.sort((a, b) => Number(b.count) - Number(a.count))[0]

  return {
    pageviews: pv,
    pageviewsPrev: pvPrev,
    trendPageviews: trendPv,
    uniqueVisitors: uv,
    uniquePrev: uvPrev,
    trendUnique: trendUv,
    topDevice: topDevice?.device || 'desktop',
    topDeviceCount: Number(topDevice?.count) || 0,
    topBrowser: topBrowser?.browser || 'Unknown',
    topBrowserCount: Number(topBrowser?.count) || 0,
    devices,
    browsers,
  }
})