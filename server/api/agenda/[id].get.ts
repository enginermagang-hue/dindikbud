import { useDb } from '../../utils/db'
import { agenda } from '../../db/schema'
import { eq } from 'drizzle-orm'
import { applyTranslations, resolveContentLocale } from '../../utils/i18n-content'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  if (!id) throw createError({ statusCode: 400, statusMessage: 'Invalid id' })
  const db = useDb()
  const [row] = await db.select().from(agenda).where(eq(agenda.id, id)).limit(1)
  if (!row) throw createError({ statusCode: 404, statusMessage: 'Agenda not found' })
  const [localized] = await applyTranslations([row], 'agenda', resolveContentLocale(event))
  return localized
})
