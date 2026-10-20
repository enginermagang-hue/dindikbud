import { useDb } from '../../utils/db'
import { berita, beritaKategori } from '../../db/schema'
import { eq } from 'drizzle-orm'
import { slugify } from '../../utils/slug'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  const id = Number(getRouterParam(event, 'id'))
  if (!id) throw createError({ statusCode: 400, statusMessage: 'Invalid id' })
  const body = await readBody<any>(event)
  if (!body?.titleId || !body?.contentId) {
    throw createError({ statusCode: 400, statusMessage: 'Title and content required' })
  }
  const db = useDb()
  const slug = body.slug || slugify(body.titleId)
  const status = body.status || 'draft'
  const [row] = await db
    .update(berita)
    .set({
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
      updatedAt: new Date().toISOString(),
    })
    .where(eq(berita.id, id))
    .returning()
  if (!row) throw createError({ statusCode: 404, statusMessage: 'Berita not found' })

  // sync kategori detail
  if (Array.isArray(body.categoryIds)) {
    await db.delete(beritaKategori).where(eq(beritaKategori.beritaId, id))
    if (body.categoryIds.length) {
      await db.insert(beritaKategori).values(
        body.categoryIds.map((kategoriId: number) => ({ beritaId: id, kategoriId }))
      )
    }
  }
  return row
})
