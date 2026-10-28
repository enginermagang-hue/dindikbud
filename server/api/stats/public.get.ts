import { useDb } from '../../utils/db'
import { pageViews } from '../../db/schema'
import { sql } from 'drizzle-orm'

export default defineCachedEventHandler(async () => {
  const db = useDb()
  const [today] = await db
    .select({ count: sql<number>`COUNT(*)` })
    .from(pageViews)
    .where(sql`date(${pageViews.createdAt}) = date('now')`)
  const [total] = await db
    .select({ count: sql<number>`COUNT(*)` })
    .from(pageViews)

  return {
    today: Number(today?.count) || 0,
    total: Number(total?.count) || 0,
  }
}, { maxAge: 300, name: 'public-visitor-stats' })
