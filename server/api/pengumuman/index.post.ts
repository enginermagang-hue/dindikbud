import { useDb } from '../../utils/db'
import { pengumuman, pengumumanLampiran } from '../../db/schema'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  const body = await readBody<any>(event)
  if (!body?.title || !body?.content) {
    throw createError({ statusCode: 400, statusMessage: 'Title and content required' })
  }
  const db = useDb()
  const status = body.status || 'draft'
  const [row] = await db
    .insert(pengumuman)
    .values({
      title: body.title,
      content: body.content,
      status,
      publishedAt: status === 'published' ? (body.publishedAt || new Date().toISOString()) : null,
    })
    .returning()
  if (!row) throw createError({ statusCode: 500, statusMessage: 'Failed to create pengumuman' })

  const attachments: any[] = Array.isArray(body.attachments) ? body.attachments : []
  if (attachments.length) {
    await db.insert(pengumumanLampiran).values(
      attachments.map((a) => ({
        pengumumanId: row.id,
        fileId: a.fileId,
        name: a.name || null,
        size: a.size ? Number(a.size) : null,
        mimeType: a.mimeType || null,
      }))
    )
  }

  return row
})
