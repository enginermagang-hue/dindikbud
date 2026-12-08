import { useDb } from '../../../utils/db'
import { ppidDokumen } from '../../../db/schema'
import { eq } from 'drizzle-orm'
import { logActivity } from '../../../utils/activity-log'
import { requireRoles } from '../../../utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireRoles(event, ['superadmin', 'admin', 'editor'])
  const id = Number(getRouterParam(event, 'id'))
  if (!id) throw createError({ statusCode: 400, statusMessage: 'Invalid id' })
  const db = useDb()
  const [existing] = await db.select({ title: ppidDokumen.title }).from(ppidDokumen).where(eq(ppidDokumen.id, id)).limit(1)
  await db.delete(ppidDokumen).where(eq(ppidDokumen.id, id))
  await logActivity(event, {
    userId: user.id,
    userName: user.name,
    userRole: user.role,
    aksi: 'delete',
    modul: 'ppid',
    description: `Menghapus dokumen PPID "${existing?.title ?? ''}" (id ${id})`,
    entityType: 'ppid_dokumen',
    entityId: id,
  })
  return { ok: true }
})
