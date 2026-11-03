import { useDb } from '../../../utils/db'
import { settings } from '../../../db/schema'
import { eq } from 'drizzle-orm'
import { DRIVE_CONNECTED_AT_KEY, DRIVE_REFRESH_TOKEN_KEY } from '../../../utils/drive'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  const role = (session.user as any)?.role
  if (!['superadmin', 'admin'].includes(role)) throw createError({ statusCode: 403, statusMessage: 'Forbidden' })

  const db = useDb()
  await db.delete(settings).where(eq(settings.key, DRIVE_REFRESH_TOKEN_KEY))
  await db.delete(settings).where(eq(settings.key, DRIVE_CONNECTED_AT_KEY))
  return { ok: true }
})
