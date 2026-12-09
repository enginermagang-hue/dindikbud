import { useDb } from '../../utils/db'
import { agenda } from '../../db/schema'
import { asc, sql, like, or, and, eq } from 'drizzle-orm'
import { applyTranslations, resolveContentLocale } from '../../utils/i18n-content'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const limit = Number(query.limit) || 200
  const offset = Number(query.offset) || 0
  const upcoming = query.upcoming === 'true' || query.upcoming === '1'
  const month = query.month ? Number(query.month) : null
  const year = query.year ? Number(query.year) : null
  const category = query.category ? String(query.category) : null
  const status = query.status ? String(query.status) : null
  const organizer = query.organizer ? String(query.organizer) : null
  const search = query.search ? String(query.search).trim() : null
  const publicOnly = query.showInPublic === 'true' || query.showInPublic === '1'

  const db = useDb()
  const conditions = []

  if (publicOnly) conditions.push(eq(agenda.showInPublic, true))
  if (upcoming) conditions.push(sql`${agenda.startAt} >= datetime('now')`)
  if (category && category !== 'Semua') conditions.push(eq(agenda.category, category))
  if (status && status !== 'Semua') conditions.push(eq(agenda.status, status))
  if (organizer && organizer !== 'Semua') conditions.push(eq(agenda.organizer, organizer))
  if (month && year) {
    conditions.push(sql`strftime('%m', ${agenda.startAt}) = ${String(month).padStart(2, '0')}`)
    conditions.push(sql`strftime('%Y', ${agenda.startAt}) = ${String(year)}`)
  }
  if (search) {
    conditions.push(
      or(
        like(agenda.title, `%${search}%`),
        like(agenda.location, `%${search}%`),
        like(agenda.organizer, `%${search}%`),
      ),
    )
  }

  let q = db.select().from(agenda).orderBy(asc(agenda.startAt)).limit(limit).offset(offset)
  if (conditions.length) q = q.where(and(...conditions)) as any
  const rows = await q
  const locale = resolveContentLocale(event)
  return applyTranslations(rows, 'agenda', locale)
})