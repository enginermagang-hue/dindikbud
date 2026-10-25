import { useDb } from '../../utils/db'
import { pengaduan } from '../../db/schema'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401 })
  const id = Number(getRouterParam(event, 'id'))
  if (!id) throw createError({ statusCode: 400, statusMessage: 'Invalid id' })
  const db = useDb()
  const [row] = await db.select().from(pengaduan).where(eq(pengaduan.id, id)).limit(1)
  if (!row) throw createError({ statusCode: 404, statusMessage: 'Pengaduan not found' })
  return row
})
