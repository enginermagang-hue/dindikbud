import { useDb } from '../../utils/db'
import { agenda } from '../../db/schema'
import { eq } from 'drizzle-orm'
import { logActivity } from '../../utils/activity-log'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  const id = Number(getRouterParam(event, 'id'))
  if (!id) throw createError({ statusCode: 400, statusMessage: 'Invalid id' })
  const db = useDb()
  const [existing] = await db.select({ title: agenda.title }).from(agenda).where(eq(agenda.id, id)).limit(1)
  await db.delete(agenda).where(eq(agenda.id, id))
  await logActivity(event, {
    userId: session.user.id,
    userName: session.user.name,
    userRole: session.user.role,
    aksi: 'delete',
    modul: 'agenda',
    description: `Menghapus agenda "${existing?.title ?? ''}" (id ${id})`,
    entityType: 'agenda',
    entityId: id,
  })
  return { ok: true }
})
