import { useDb } from '../../utils/db'
import { profil } from '../../db/schema'
import { applyKeyValueTranslations, resolveContentLocale } from '../../utils/i18n-content'

export default defineEventHandler(async (event) => {
  const db = useDb()
  const rows = await db.select().from(profil)
  const data = rows.reduce<Record<string, string | null>>((acc, r) => {
    acc[r.key] = r.value ?? null
    return acc
  }, {})
  return applyKeyValueTranslations(data, 'profil', resolveContentLocale(event))
})
