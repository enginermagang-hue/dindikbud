import { useDb } from '../../utils/db'
import { settings } from '../../db/schema'
import { eq } from 'drizzle-orm'
import { PUBLIC_MODULE_SETTING_KEYS } from '#shared/utils/public-modules'

const MODULE_KEY_SET = new Set(PUBLIC_MODULE_SETTING_KEYS)
const MODULE_KEY_ROLES = ['superadmin', 'admin']

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  const body = await readBody<any>(event)
  if (!body || typeof body !== 'object') throw createError({ statusCode: 400, statusMessage: 'Invalid body' })

  // Key status modul publik hanya boleh diubah superadmin/admin. Tanpa ini
  // editor bisa memakai endpoint generik untuk melewati halaman Modul Publik.
  const role = (session.user as any)?.role
  if (!MODULE_KEY_ROLES.includes(role)) {
    const forbidden = Object.keys(body).filter((key) => MODULE_KEY_SET.has(key))
    if (forbidden.length) {
      throw createError({ statusCode: 403, statusMessage: 'Hanya superadmin/admin yang dapat mengubah status modul' })
    }
  }

  const db = useDb()
  const updated: string[] = []
  for (const [key, value] of Object.entries(body)) {
    if (!key) continue
    const val = typeof value === 'string' ? value : JSON.stringify(value)
    const existing = await db.select({ id: settings.id }).from(settings).where(eq(settings.key, key)).limit(1)
    if (existing.length) {
      await db.update(settings).set({ value: val, updatedAt: new Date().toISOString() }).where(eq(settings.key, key))
    } else {
      await db.insert(settings).values({ key, value: val })
    }
    updated.push(key)
  }
  return { ok: true, updated }
})
