import { useDb } from '../../utils/db'
import { ppidPermohonan } from '../../db/schema'
import { generateTicketNo } from '../../utils/ppid'

const JENIS = ['permohonan', 'pengaduan', 'bantuan']

export default defineEventHandler(async (event) => {
  const body = await readBody<any>(event)
  if (!body?.name || !body?.email || !body?.rincian) {
    throw createError({ statusCode: 400, statusMessage: 'Nama, email, dan rincian wajib diisi' })
  }
  const jenis = JENIS.includes(body.jenis) ? body.jenis : 'permohonan'
  const db = useDb()
  const [row] = await db
    .insert(ppidPermohonan)
    .values({
      ticketNo: generateTicketNo(),
      jenis,
      name: body.name,
      email: body.email,
      phone: body.phone || null,
      identityNo: body.identityNo || null,
      alamat: body.alamat || null,
      rincian: body.rincian,
      tujuan: body.tujuan || null,
      caraPeroleh: body.caraPeroleh || null,
    })
    .returning()
  if (!row) throw createError({ statusCode: 500, statusMessage: 'Gagal membuat permohonan' })
  return { ticketNo: row.ticketNo, id: row.id }
})
