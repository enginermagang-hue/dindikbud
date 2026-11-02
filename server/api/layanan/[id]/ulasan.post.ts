import { useDb } from '../../../utils/db'
import { layanan, layananUlasan } from '../../../db/schema'
import { eq } from 'drizzle-orm'
import { assertRateLimit } from '../../../utils/layanan'
import { logActivity } from '../../../utils/activity-log'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  if (!id) throw createError({ statusCode: 400, statusMessage: 'ID layanan tidak valid' })

  const body = await readBody<any>(event)
  const name = String(body?.name ?? '').trim()
  const email = String(body?.email ?? '').trim()
  const comment = String(body?.comment ?? '').trim()
  const rating = Math.round(Number(body?.rating) || 5)

  if (!name) throw createError({ statusCode: 400, statusMessage: 'Nama wajib diisi' })
  if (rating < 1 || rating > 5) throw createError({ statusCode: 400, statusMessage: 'Rating harus 1 sampai 5' })
  if (!comment) throw createError({ statusCode: 400, statusMessage: 'Komentar wajib diisi' })

  const db = useDb()
  const [service] = await db.select({ id: layanan.id }).from(layanan).where(eq(layanan.id, id)).limit(1)
  if (!service) throw createError({ statusCode: 404, statusMessage: 'Layanan tidak ditemukan' })

  const ip = getRequestIP(event, { xForwardedFor: true }) || 'unknown'
  assertRateLimit(`ulasan:${ip}:${id}`, 1, 60 * 60 * 1000)

  const [row] = await db
    .insert(layananUlasan)
    .values({
      layananId: id,
      name,
      email: email || null,
      rating,
      comment,
      status: 'pending',
      ip,
    })
    .returning()

  if (!row) throw createError({ statusCode: 500, statusMessage: 'Gagal menyimpan ulasan' })

  await logActivity(event, {
    userName: name,
    aksi: 'create',
    modul: 'layanan',
    description: `Ulasan layanan (rating ${rating}) oleh ${name}`,
    entityType: 'layanan_ulasan',
    entityId: row.id,
  })
  return { ok: true, id: row.id, status: row.status }
})
