import { useDb } from '../../utils/db'
import { pengumuman } from '../../db/schema'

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
      publishedAt: status === 'published' ? new Date().toISOString() : null,
    })
    .returning()
  return row
})
