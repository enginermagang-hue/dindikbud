import { useDb } from '../../../utils/db'
import { ppidPermohonan } from '../../../db/schema'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const ticket = ((getQuery(event).ticket as string) || '').trim()
  if (!ticket) throw createError({ statusCode: 400, statusMessage: 'Nomor tiket wajib diisi' })
  const db = useDb()
  const [row] = await db
    .select({
      ticketNo: ppidPermohonan.ticketNo,
      jenis: ppidPermohonan.jenis,
      name: ppidPermohonan.name,
      rincian: ppidPermohonan.rincian,
      status: ppidPermohonan.status,
      note: ppidPermohonan.note,
      createdAt: ppidPermohonan.createdAt,
      updatedAt: ppidPermohonan.updatedAt,
    })
    .from(ppidPermohonan)
    .where(eq(ppidPermohonan.ticketNo, ticket))
    .limit(1)
  if (!row) throw createError({ statusCode: 404, statusMessage: 'Tiket tidak ditemukan' })
  return row
})
