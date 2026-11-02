import { useDb } from '../../utils/db'
import { downloads } from '../../db/schema'
import { eq } from 'drizzle-orm'
import { logActivity } from '../../utils/activity-log'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  const id = Number(getRouterParam(event, 'id'))
  if (!id) throw createError({ statusCode: 400, statusMessage: 'Invalid id' })
  const db = useDb()
  const [existing] = await db.select({ title: downloads.title }).from(downloads).where(eq(downloads.id, id)).limit(1)
  await db.delete(downloads).where(eq(downloads.id, id))
  await logActivity(event, {
    userId: session.user.id,
    userName: session.user.name,
    userRole: session.user.role,
    aksi: 'delete',
    modul: 'unduhan',
    description: `Menghapus unduhan "${existing?.title ?? ''}" (id ${id})`,
    entityType: 'downloads',
    entityId: id,
  })
  return { ok: true }
})