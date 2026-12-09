import { useDb } from '../../utils/db'
import { downloads } from '../../db/schema'
import { desc } from 'drizzle-orm'
import { applyTranslations, resolveContentLocale } from '../../utils/i18n-content'

export default defineEventHandler(async (event) => {
  const db = useDb()
  const rows = await db.select().from(downloads).orderBy(desc(downloads.createdAt))
  return applyTranslations(rows, 'downloads', resolveContentLocale(event))
})