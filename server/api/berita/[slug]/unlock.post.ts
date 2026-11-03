import bcrypt from 'bcryptjs'
import { useDb } from '../../../utils/db'
import { berita } from '../../../db/schema'
import { eq } from 'drizzle-orm'
import { BERITA_UNLOCK_COOKIE, createUnlockToken, unlockCookieOptions } from '../../../utils/berita-unlock'

/**
 * Buka berita yang dilindungi password.
 * Body: { password: string }
 * Sukses: cookie httpOnly bertanda tangan + { ok: true }
 */
export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')
  if (!slug) throw createError({ statusCode: 400, statusMessage: 'Slug required' })

  const body = await readBody<{ password?: string }>(event)
  const password = String(body?.password || '')
  if (!password) throw createError({ statusCode: 400, statusMessage: 'Password wajib diisi' })

  const db = useDb()
  const [row] = await db
    .select({ id: berita.id, visibility: berita.visibility, passwordHash: berita.passwordHash })
    .from(berita)
    .where(eq(berita.slug, slug))
    .limit(1)

  if (!row || row.visibility !== 'password' || !row.passwordHash) {
    throw createError({ statusCode: 404, statusMessage: 'Not found' })
  }

  const ok = await bcrypt.compare(password, row.passwordHash)
  if (!ok) {
    // Jangan beri petunjuk apakah password salah atau berita tidak ada.
    throw createError({ statusCode: 401, statusMessage: 'Password salah' })
  }

  setCookie(event, BERITA_UNLOCK_COOKIE, createUnlockToken(row.id), unlockCookieOptions())
  return { ok: true }
})
