import { useDb } from '../../../utils/db'
import { ppidPermohonan } from '../../../db/schema'
import { eq } from 'drizzle-orm'
import { logActivity } from '../../../utils/activity-log'
import { requireRoles } from '../../../utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireRoles(event, ['superadmin', 'admin', 'editor'])
  const id = Number(getRouterParam(event, 'id'))
  if (!id) throw createError({ statusCode: 400, statusMessage: 'Invalid id' })
  const db = useDb()
  const [existing] = await db.select({ ticketNo: ppidPermohonan.ticketNo }).from(ppidPermohonan).where(eq(ppidPermohonan.id, id)).limit(1)
  await db.delete(ppidPermohonan).where(eq(ppidPermohonan.id, id))
  await logActivity(event, {
    userId: user.id,
    userName: user.name,
    userRole: user.role,
    aksi: 'delete',
    modul: 'ppid',
    description: `Menghapus permohonan PPID ${existing?.ticketNo ?? ''} (id ${id})`,
    entityType: 'ppid_permohonan',
    entityId: id,
  })
  return { ok: true }
})
