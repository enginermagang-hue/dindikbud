import { useDb } from '../../utils/db'
import { pengumuman } from '../../db/schema'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  const id = Number(getRouterParam(event, 'id'))
  if (!id) throw createError({ statusCode: 400, statusMessage: 'Invalid id' })
  const body = await readBody<any>(event)
  if (!body?.title || !body?.content) {
    throw createError({ statusCode: 400, statusMessage: 'Title and content required' })
  }
  const db = useDb()
  const status = body.status || 'draft'
  const [row] = await db
    .update(pengumuman)
    .set({
      title: body.title,
      content: body.content,
      status,
      publishedAt: status === 'published' ? (body.publishedAt || new Date().toISOString()) : null,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(pengumuman.id, id))
    .returning()
  if (!row) throw createError({ statusCode: 404, statusMessage: 'Pengumuman not found' })
  return row
})
