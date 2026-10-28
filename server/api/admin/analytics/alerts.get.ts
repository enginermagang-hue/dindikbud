import { useDb } from '../../../utils/db'
import { pageViews } from '../../../db/schema'
import { sql } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })

  const query = getQuery(event)
  const fromQ = query.from ? String(query.from) : ''
  const toQ = query.to ? String(query.to) : ''
  const now = new Date()
  const today = fromQ ? new Date(fromQ + 'T00:00:00') : new Date(now); if (!fromQ) today.setHours(0, 0, 0, 0)
  const end = toQ ? new Date(toQ + 'T23:59:59') : now
  const yesterday = new Date(today.getTime() - 86400000)

  const db = useDb()
  const todayRows = await db
    .select({ path: pageViews.path, count: sql<number>`COUNT(*)` })
    .from(pageViews)
    .where(sql`${pageViews.createdAt} >= ${today.toISOString()} AND ${pageViews.createdAt} <= ${end.toISOString()}`)
    .groupBy(pageViews.path)
  const yestRows = await db
    .select({ path: pageViews.path, count: sql<number>`COUNT(*)` })
    .from(pageViews)
    .where(sql`${pageViews.createdAt} >= ${yesterday.toISOString()} AND ${pageViews.createdAt} < ${today.toISOString()}`)
    .groupBy(pageViews.path)

  const yestMap = new Map(yestRows.map((r) => [r.path, Number(r.count) || 0]))
  const alerts: { message: string; path: string; today: number; yesterday: number }[] = []
  for (const r of todayRows) {
    const t = Number(r.count) || 0
    const y = yestMap.get(r.path) || 0
    if (t >= 5 && (y === 0 || t >= 2 * Math.max(y, 1))) {
      alerts.push({ message: `${r.path} viral — views naik signifikan`, path: r.path, today: t, yesterday: y })
    }
  }
  if (alerts.length === 0 && todayRows.length > 0) {
    const sorted = [...todayRows].sort((a, b) => Number(b.count) - Number(a.count))
    const top = sorted[0]
    if (top) {
      alerts.push({ message: `${top.path} paling banyak dikunjungi`, path: top.path, today: Number(top.count) || 0, yesterday: yestMap.get(top.path) || 0 })
    }
  }
  return alerts.slice(0, 5)
})