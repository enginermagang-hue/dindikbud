import { useDb } from '../../../utils/db'
import { galeriAlbums } from '../../../db/schema'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })

  const body = await readBody<any>(event)
  const title = body?.title ? String(body.title).trim() : ''
  if (!title) throw createError({ statusCode: 400, statusMessage: 'title required' })

  const db = useDb()
  const [row] = await db
    .insert(galeriAlbums)
    .values({
      title,
      description: body.description ? String(body.description).trim() : null,
      coverImageId: body.coverImageId ? String(body.coverImageId) : null,
      status: body.status || 'aktif',
      updatedAt: new Date().toISOString(),
    })
    .returning()

  return row
})
