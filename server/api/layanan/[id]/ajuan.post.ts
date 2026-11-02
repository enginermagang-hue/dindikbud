import { useDb } from '../../../utils/db'
import { ajuanLayanan, ajuanLayananLampiran, layanan } from '../../../db/schema'
import { eq } from 'drizzle-orm'
import { assertRateLimit, generatePengajuanTicket } from '../../../utils/layanan'
import { logActivity } from '../../../utils/activity-log'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  if (!id) throw createError({ statusCode: 400, statusMessage: 'ID layanan tidak valid' })

  const body = await readBody<any>(event)
  const name = String(body?.name ?? '').trim()
  const email = String(body?.email ?? '').trim()
  const phone = String(body?.phone ?? '').trim()
  const identityNo = String(body?.identityNo ?? '').trim()
  const message = String(body?.message ?? '').trim()

  if (!name) throw createError({ statusCode: 400, statusMessage: 'Nama wajib diisi' })
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw createError({ statusCode: 400, statusMessage: 'Email tidak valid' })
  if (!phone) throw createError({ statusCode: 400, statusMessage: 'Nomor WhatsApp/telepon wajib diisi' })

  const attachments = (Array.isArray(body?.attachments) ? body.attachments : [])
    .filter((a: any) => a?.fileId)
    .slice(0, 10)
    .map((a: any) => ({
      fileId: String(a.fileId),
      name: a.name ? String(a.name) : null,
      size: Number.isFinite(Number(a.size)) && Number(a.size) > 0 ? Number(a.size) : null,
      mimeType: a.mimeType ? String(a.mimeType) : null,
    }))

  const db = useDb()
  const [service] = await db.select({ id: layanan.id }).from(layanan).where(eq(layanan.id, id)).limit(1)
  if (!service) throw createError({ statusCode: 404, statusMessage: 'Layanan tidak ditemukan' })

  const ip = getRequestIP(event, { xForwardedFor: true }) || 'unknown'
  assertRateLimit(`ajuan:${ip}`, 3, 60 * 60 * 1000)

  const [row] = await db
    .insert(ajuanLayanan)
    .values({
      layananId: id,
      ticketNo: generatePengajuanTicket(),
      name,
      email,
      phone: phone || null,
      identityNo: identityNo || null,
      message: message || null,
    })
    .returning()

  if (!row) throw createError({ statusCode: 500, statusMessage: 'Gagal menyimpan permohonan' })

  if (attachments.length) {
    await db
      .insert(ajuanLayananLampiran)
      .values(attachments.map((a: any) => ({ ajuanId: row.id, ...a })))
  }

  await logActivity(event, {
    userName: name,
    aksi: 'create',
    modul: 'layanan',
    description: `Ajuan layanan "${row.ticketNo}" oleh ${name}`,
    entityType: 'ajuan_layanan',
    entityId: row.id,
  })
  return { ok: true, ticketNo: row.ticketNo, id: row.id }
})
