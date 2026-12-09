import { useDb } from '../../utils/db'
import { settings } from '../../db/schema'
import { applyKeyValueTranslations, resolveContentLocale } from '../../utils/i18n-content'

// Keys that must never leak through the public /api/settings endpoint.
const SENSITIVE_KEYS = new Set([
  'google_drive_refresh_token',
  'ig_app_secret',
  'ig_access_token',
  'ig_webhook_verify_token',
  'fb_app_secret',
  'fb_page_access_token',
  'fb_webhook_verify_token',
  'yt_oauth_client_secret',
])

export default defineEventHandler(async (event) => {
  const db = useDb()
  const rows = await db.select().from(settings)
  const data = rows.reduce<Record<string, string | null>>((acc, r) => {
    if (SENSITIVE_KEYS.has(r.key)) return acc
    acc[r.key] = r.value ?? null
    return acc
  }, {})
  return applyKeyValueTranslations(data, 'settings', resolveContentLocale(event))
})
