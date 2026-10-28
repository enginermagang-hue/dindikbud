import { useDb } from '../utils/db'
import { newsletterSubscribers } from '../db/schema'
import { eq } from 'drizzle-orm'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default defineEventHandler(async (event) => {
  const body = await readBody<any>(event)
  const email = String(body?.email || '').trim().toLowerCase()
  if (!email || email.length > 190 || !EMAIL_RE.test(email)) {
    throw createError({ statusCode: 400, statusMessage: 'Alamat email tidak valid' })
  }

  const db = useDb()
  const [existing] = await db
    .select({ id: newsletterSubscribers.id, status: newsletterSubscribers.status })
    .from(newsletterSubscribers)
    .where(eq(newsletterSubscribers.email, email))
    .limit(1)

  if (existing) {
    if (existing.status !== 'aktif') {
      await db
        .update(newsletterSubscribers)
        .set({ status: 'aktif' })
        .where(eq(newsletterSubscribers.id, existing.id))
    }
    return { ok: true, message: 'Email sudah terdaftar' }
  }

  await db.insert(newsletterSubscribers).values({
    email,
    name: body?.name ? String(body.name).trim().slice(0, 120) : null,
    source: body?.source ? String(body.source).trim().slice(0, 60) : 'website',
    status: 'aktif',
  })

  return { ok: true, message: 'Berhasil berlangganan' }
})
