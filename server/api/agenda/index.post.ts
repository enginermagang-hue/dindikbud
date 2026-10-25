import { useDb } from '../../utils/db'
import { agenda } from '../../db/schema'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  const body = await readBody<any>(event)
  if (!body?.title || !body?.startAt) {
    throw createError({ statusCode: 400, statusMessage: 'Judul dan tanggal mulai wajib diisi' })
  }
  const db = useDb()
  const [row] = await db
    .insert(agenda)
    .values({
      title: body.title,
      description: body.description || null,
      location: body.location || null,
      startAt: body.startAt,
      endAt: body.endAt || null,
    })
    .returning()
  if (!row) throw createError({ statusCode: 500, statusMessage: 'Gagal membuat agenda' })
  return row
})
