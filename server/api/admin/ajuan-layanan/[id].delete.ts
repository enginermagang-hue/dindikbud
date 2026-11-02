import { useDb } from '../../../utils/db'
import { ajuanLayanan } from '../../../db/schema'
import { eq } from 'drizzle-orm'
import { logActivity } from '../../../utils/activity-log'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })

  const id = Number(getRouterParam(event, 'id'))
  if (!id) throw createError({ statusCode: 400, statusMessage: 'ID tidak valid' })

  const db = useDb()
  const [existing] = await db.select({ ticketNo: ajuanLayanan.ticketNo }).from(ajuanLayanan).where(eq(ajuanLayanan.id, id)).limit(1)
  await db.delete(ajuanLayanan).where(eq(ajuanLayanan.id, id))
  await logActivity(event, {
    userId: session.user.id,
    userName: session.user.name,
    userRole: session.user.role,
    aksi: 'delete',
    modul: 'layanan',
    description: `Menghapus ajuan layanan "${existing?.ticketNo ?? ''}" (id ${id})`,
    entityType: 'ajuan_layanan',
    entityId: id,
  })
  return { ok: true }
})
