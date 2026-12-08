import { useDb } from '../../utils/db'
import { profil } from '../../db/schema'
import { eq, sql } from 'drizzle-orm'

const KEYS = ['visi', 'misi', 'sejarah', 'struktur', 'tugas_fungsi', 'ppid_tentang', 'ppid_kontak']

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  const body = await readBody<any>(event)
  if (!body || typeof body !== 'object') throw createError({ statusCode: 400, statusMessage: 'Invalid body' })

  const entries = Object.entries(body).filter(([key]) => KEYS.includes(key))
  if (!entries.length) throw createError({ statusCode: 400, statusMessage: 'No valid keys' })

  const db = useDb()
  const updated: string[] = []
  for (const [key, value] of entries) {
    const val = typeof value === 'string' ? value : JSON.stringify(value)
    const existing = await db.select({ id: profil.id }).from(profil).where(eq(profil.key, key)).limit(1)
    if (existing.length) {
      await db.update(profil).set({ value: val, updatedAt: new Date().toISOString() }).where(eq(profil.key, key))
    } else {
      await db.insert(profil).values({ key, value: val })
    }
    updated.push(key)
  }
  return { ok: true, updated }
})
