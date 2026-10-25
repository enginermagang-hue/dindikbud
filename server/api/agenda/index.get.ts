import { useDb } from '../../utils/db'
import { agenda } from '../../db/schema'
import { asc, sql } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const limit = Number(query.limit) || 50
  const offset = Number(query.offset) || 0
  const upcoming = query.upcoming === 'true' || query.upcoming === '1'
  const db = useDb()

  let q = db
    .select()
    .from(agenda)
    .orderBy(asc(agenda.startAt))
    .limit(limit)
    .offset(offset)

  if (upcoming) {
    q = q.where(sql`${agenda.startAt} >= datetime('now')`) as any
  }

  return q
})
