import { useDb } from '../../utils/db'
import { downloads } from '../../db/schema'
import { eq } from 'drizzle-orm'
import { logActivity } from '../../utils/activity-log'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  const id = Number(getRouterParam(event, 'id'))
  if (!id) throw createError({ statusCode: 400, statusMessage: 'Invalid id' })
  const body = await readBody<any>(event)
  if (!body?.title) {
    throw createError({ statusCode: 400, statusMessage: 'Judul wajib diisi' })
  }
  const db = useDb()
  const [row] = await db
    .update(downloads)
    .set({
      title: body.title,
      description: body.description || null,
      category: body.category || null,
      tags: Array.isArray(body.tags) ? body.tags.join(',') : (body.tags ?? null),
      driveFileId: body.driveFileId || undefined,
      fileName: body.fileName || null,
      mimeType: body.mimeType || null,
      size: body.size != null ? Number(body.size) : null,
      status: body.status || 'aktif',
      updatedAt: new Date().toISOString(),
    })
    .where(eq(downloads.id, id))
    .returning()
  if (!row) throw createError({ statusCode: 404, statusMessage: 'Unduhan not found' })

  await logActivity(event, {
    userId: session.user.id,
    userName: session.user.name,
    userRole: session.user.role,
    aksi: 'update',
    modul: 'unduhan',
    description: `Memperbarui unduhan "${row.title}" (id ${id})`,
    entityType: 'downloads',
    entityId: id,
  })
  return row
})