import { useDb } from '../../utils/db'
import { downloads } from '../../db/schema'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  const body = await readBody<any>(event)
  if (!body?.title || !body?.driveFileId) {
    throw createError({ statusCode: 400, statusMessage: 'Judul dan file wajib diisi' })
  }
  const db = useDb()
  const [row] = await db
    .insert(downloads)
    .values({
      title: body.title,
      description: body.description || null,
      category: body.category || null,
      tags: Array.isArray(body.tags) ? body.tags.join(',') : (body.tags || null),
      driveFileId: body.driveFileId,
      fileName: body.fileName || null,
      mimeType: body.mimeType || null,
      size: body.size != null ? Number(body.size) : null,
      downloadsCount: 0,
      status: body.status || 'aktif',
      uploadedBy: body.uploadedBy || session?.user?.name || null,
      updatedAt: new Date().toISOString(),
    })
    .returning()
  if (!row) throw createError({ statusCode: 500, statusMessage: 'Gagal membuat unduhan' })
  return row
})