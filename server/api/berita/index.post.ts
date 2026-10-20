import { useDb } from '../../utils/db'
import { berita, beritaKategori } from '../../db/schema'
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
  const status = body.status || 'draft'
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
      status,
      authorId: session.user.id,
      publishedAt: status === 'published' ? (body.scheduledAt || new Date().toISOString()) : null,
      tags: body.tags || null,
      isHeadline: !!body.isHeadline,
      allowComments: body.allowComments === undefined ? true : !!body.allowComments,
      visibility: body.visibility || 'public',
      template: body.template || 'default',
      attachmentId: body.attachmentId || null,
      source: body.source || null,
      seoTitle: body.seoTitle || null,
      seoDescription: body.seoDescription || null,
      focusKeyword: body.focusKeyword || null,
      scheduledAt: body.scheduledAt || null,
      breakingNews: !!body.breakingNews,
    })
    .returning()

  // kategori detail (many-to-many)
  const detailIds: number[] = Array.isArray(body.categoryIds) ? body.categoryIds : []
  if (detailIds.length && row) {
    await db.insert(beritaKategori).values(
      detailIds.map((kategoriId) => ({ beritaId: row.id, kategoriId }))
    )
  }
  return row
})
