import { useDb } from '../../utils/db'
import { kategori } from '../../db/schema'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  const id = Number(getRouterParam(event, 'id'))
  if (!id) throw createError({ statusCode: 400, statusMessage: 'id required' })
  const db = useDb()
  await db.delete(kategori).where(eq(kategori.id, id))
  return { ok: true }
})
