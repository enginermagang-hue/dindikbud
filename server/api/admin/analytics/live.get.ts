import { useDb } from '../../../utils/db'
import { pageViews } from '../../../db/schema'
import { sql, gte } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })

  const db = useDb()
  const now = new Date()
  const start = new Date(now.getTime() - 5 * 60000)

  const rows = await db
    .select({
      path: pageViews.path,
      ip: pageViews.ip,
      device: pageViews.device,
      browser: pageViews.browser,
      country: pageViews.country,
      createdAt: pageViews.createdAt,
    })
    .from(pageViews)
    .where(gte(pageViews.createdAt, start.toISOString()))
    .orderBy(sql`${pageViews.createdAt} DESC`)
    .limit(20)

  return rows.map((r) => {
    const diff = now.getTime() - new Date(r.createdAt).getTime()
    const secs = Math.floor(diff / 1000)
    const timeAgo = secs < 60 ? `${secs} detik lalu` : `${Math.floor(secs / 60)} menit lalu`
    return { ...r, timeAgo }
  })
})