import { useDb } from '../../../utils/db'
import { newsletterSubscribers } from '../../../db/schema'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })

  const id = Number(getRouterParam(event, 'id'))
  if (!id) throw createError({ statusCode: 400, statusMessage: 'ID tidak valid' })

  const db = useDb()
  await db.delete(newsletterSubscribers).where(eq(newsletterSubscribers.id, id))
  return { ok: true }
})
