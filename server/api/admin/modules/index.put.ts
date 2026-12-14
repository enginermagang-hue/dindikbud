import { eq } from 'drizzle-orm'
import { useDb } from '../../../utils/db'
import { settings } from '../../../db/schema'
import { requireRoles } from '../../../utils/auth'
import { logActivity } from '../../../utils/activity-log'
import { PUBLIC_MODULES, resolveModuleStates } from '#shared/utils/public-modules'

/**
 * Mengubah status aktif/nonaktif modul publik.
 *
 * Endpoint terpisah dari `PUT /api/settings` (yang menerima semua user login)
 * supaya hanya superadmin/admin yang bisa mematikan modul. Body berupa
 * `{ modules: { agenda: false, ... } }`; key di luar daftar modul diabaikan.
 */
export default defineEventHandler(async (event) => {
  const actor = await requireRoles(event, ['superadmin', 'admin'])
  const body = await readBody<any>(event)
  const input = body?.modules

  if (!input || typeof input !== 'object') {
    throw createError({ statusCode: 400, statusMessage: 'Body harus berisi objek "modules"' })
  }

  const db = useDb()
  const changed: string[] = []
  const now = new Date().toISOString()

  for (const mod of PUBLIC_MODULES) {
    if (!(mod.key in input)) continue
    const value = input[mod.key] ? 'true' : 'false'
    const existing = await db
      .select({ id: settings.id, value: settings.value })
      .from(settings)
      .where(eq(settings.key, mod.settingKey))
      .limit(1)

    if (existing.length) {
      if (existing[0]!.value === value) continue
      await db.update(settings).set({ value, updatedAt: now }).where(eq(settings.key, mod.settingKey))
    } else {
      await db.insert(settings).values({ key: mod.settingKey, value })
    }
    changed.push(`${mod.label}: ${value === 'true' ? 'aktif' : 'nonaktif'}`)
  }

  if (changed.length) {
    await logActivity(event, {
      userId: actor.id,
      userName: actor.name,
      userRole: actor.role,
      aksi: 'update',
      modul: 'pengaturan',
      description: `Mengubah status modul publik — ${changed.join(', ')}`,
      entityType: 'settings',
    })
  }

  const rows = await db.select({ key: settings.key, value: settings.value }).from(settings)
  const map = rows.reduce<Record<string, any>>((acc, r) => {
    acc[r.key] = r.value
    return acc
  }, {})

  return { ok: true, changed: changed.length, modules: resolveModuleStates(map) }
})
