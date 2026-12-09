import { useDb } from '../../utils/db'
import { faq } from '../../db/schema'
import { asc } from 'drizzle-orm'
import { applyTranslations, resolveContentLocale } from '../../utils/i18n-content'

export default defineEventHandler(async (event) => {
  const db = useDb()
  const rows = await db.select().from(faq).orderBy(asc(faq.order), asc(faq.createdAt))
  return applyTranslations(rows, 'faq', resolveContentLocale(event))
})
