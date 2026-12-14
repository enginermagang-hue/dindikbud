import { useDb } from '../../../utils/db'
import { settings } from '../../../db/schema'
import { requireRoles } from '../../../utils/auth'
import { PUBLIC_MODULE_SETTING_KEYS, resolveModuleStates } from '#shared/utils/public-modules'

/**
 * Status modul publik untuk halaman admin.
 *
 * Dipisah dari `/api/settings` agar bisa dibatasi ke superadmin/admin dan
 * hanya mengembalikan key yang relevan.
 */
export default defineEventHandler(async (event) => {
  await requireRoles(event, ['superadmin', 'admin'])

  const db = useDb()
  const rows = await db.select({ key: settings.key, value: settings.value }).from(settings)
  const map = rows.reduce<Record<string, any>>((acc, r) => {
    acc[r.key] = r.value
    return acc
  }, {})

  return {
    modules: resolveModuleStates(map),
    settingKeys: PUBLIC_MODULE_SETTING_KEYS,
  }
})
