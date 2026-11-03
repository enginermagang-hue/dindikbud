import { createHmac, timingSafeEqual } from 'node:crypto'

/**
 * Token akses berita ber-password.
 *
 * Berita dengan `visibility = 'password'` hanya boleh dibaca setelah pengunjung
 * mengirim password yang benar ke `/api/berita/[slug]/unlock`. Server membalas
 * dengan cookie httpOnly berisi token bertanda tangan HMAC, sehingga tidak perlu
 * menyimpan state apa pun di DB maupun memakai session login (session dipakai
 * untuk admin/penulis).
 */

export const BERITA_UNLOCK_COOKIE = 'berita_unlock'

const MAX_AGE_SECONDS = 60 * 60 * 24 * 7 // 7 hari

function secret(): string {
  const s = process.env.NUXT_SESSION_PASSWORD
  if (!s) {
    // Tanpa secret token tidak bisa diverifikasi; jangan pernah memakai nilai
    // default yang bisa ditebak di produksi.
    throw createError({ statusCode: 500, statusMessage: 'NUXT_SESSION_PASSWORD belum diset' })
  }
  return s
}

function sign(payload: string): string {
  return createHmac('sha256', secret()).update(payload).digest('base64url')
}

/** Token untuk satu berita, berlaku 7 hari. */
export function createUnlockToken(beritaId: number): string {
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE_SECONDS
  const payload = `${beritaId}.${exp}`
  return `${payload}.${sign(payload)}`
}

/** Cek token: id harus cocok dan belum kedaluwarsa. */
export function verifyUnlockToken(token: string | undefined | null, beritaId: number): boolean {
  if (!token) return false
  const parts = String(token).split('.')
  if (parts.length !== 3) return false
  const rawId = parts[0] as string
  const rawExp = parts[1] as string
  const signature = parts[2] as string
  if (Number(rawId) !== beritaId) return false
  const exp = Number(rawExp)
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) return false

  const expected = sign(`${rawId}.${rawExp}`)
  const a = Buffer.from(signature)
  const b = Buffer.from(expected)
  if (a.length !== b.length) return false
  return timingSafeEqual(a, b)
}

export function unlockCookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    path: '/',
    maxAge: MAX_AGE_SECONDS,
    secure: process.env.NODE_ENV === 'production',
  }
}
