import { useDb } from '../../../utils/db'
import { ppidPermohonan } from '../../../db/schema'
import { eq } from 'drizzle-orm'
import { logActivity } from '../../../utils/activity-log'
import { requireRoles } from '../../../utils/auth'

const STATUS = ['baru', 'diproses', 'selesai', 'ditolak']

export default defineEventHandler(async (event) => {
  const user = await requireRoles(event, ['superadmin', 'admin', 'editor'])
  const id = Number(getRouterParam(event, 'id'))
  if (!id) throw createError({ statusCode: 400, statusMessage: 'Invalid id' })
  const body = await readBody<any>(event)
  const status = body?.status
  if (!STATUS.includes(status)) throw createError({ statusCode: 400, statusMessage: 'Status tidak valid' })

  const db = useDb()
  const [row] = await db
    .update(ppidPermohonan)
    .set({ status, note: body?.note ?? null, updatedAt: new Date().toISOString() })
    .where(eq(ppidPermohonan.id, id))
    .returning()
  if (!row) throw createError({ statusCode: 404, statusMessage: 'Permohonan tidak ditemukan' })

  await logActivity(event, {
    userId: user.id,
    userName: user.name,
    userRole: user.role,
    aksi: 'update',
    modul: 'ppid',
    description: `Memperbarui permohonan PPID ${row.ticketNo} → ${status}`,
    entityType: 'ppid_permohonan',
    entityId: id,
  })
  return row
})
