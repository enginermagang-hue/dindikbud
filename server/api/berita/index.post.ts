import { useDb } from '../../utils/db'
import { berita } from '../../db/schema'
import { slugify } from '../../utils/slug'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  const body = await readBody<any>(event)
  if (!body?.titleId || !body?.contentId) {
    throw createError({ statusCode: 400, statusMessage: 'Title and content required' })
  }
  const slug = body.slug || slugify(body.titleId)
  const db = useDb()
  const [row] = await db
    .insert(berita)
    .values({
      slug,
      titleId: body.titleId,
      titleEn: body.titleEn,
      excerptId: body.excerptId,
      excerptEn: body.excerptEn,
      contentId: body.contentId,
      contentEn: body.contentEn,
  coverImageId: body.coverImageId,
  categoryId: body.categoryId || null,
  status: body.status || 'draft',
      authorId: session.user.id,
      publishedAt: body.status === 'published' ? new Date().toISOString() : null,
    })
    .returning()
  return row
})