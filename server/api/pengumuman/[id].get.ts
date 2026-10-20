import { useDb } from '../../utils/db'
import { pengumuman } from '../../db/schema'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  if (!id) throw createError({ statusCode: 400, statusMessage: 'Invalid id' })
  const db = useDb()
  const [row] = await db.select().from(pengumuman).where(eq(pengumuman.id, id)).limit(1)
  if (!row) throw createError({ statusCode: 404, statusMessage: 'Pengumuman not found' })
  if (row.status !== 'published') {
    const session = await getUserSession(event)
    if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  }
  return row
})
