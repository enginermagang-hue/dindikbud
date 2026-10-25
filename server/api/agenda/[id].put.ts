import { useDb } from '../../utils/db'
import { agenda } from '../../db/schema'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  const id = Number(getRouterParam(event, 'id'))
  if (!id) throw createError({ statusCode: 400, statusMessage: 'Invalid id' })
  const body = await readBody<any>(event)
  if (!body?.title || !body?.startAt) {
    throw createError({ statusCode: 400, statusMessage: 'Judul dan tanggal mulai wajib diisi' })
  }
  const db = useDb()
  const [row] = await db
    .update(agenda)
    .set({
      title: body.title,
      description: body.description || null,
      location: body.location || null,
      startAt: body.startAt,
      endAt: body.endAt || null,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(agenda.id, id))
    .returning()
  if (!row) throw createError({ statusCode: 404, statusMessage: 'Agenda not found' })
  return row
})
