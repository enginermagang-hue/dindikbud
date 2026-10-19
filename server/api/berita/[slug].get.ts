import { useDb } from '../../utils/db'
import { berita, users, kategori } from '../../db/schema'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')
  if (!slug) throw createError({ statusCode: 400, statusMessage: 'Slug required' })
  const db = useDb()
  const [row] = await db
    .select({
      id: berita.id,
      slug: berita.slug,
      titleId: berita.titleId,
      titleEn: berita.titleEn,
      excerptId: berita.excerptId,
      excerptEn: berita.excerptEn,
      contentId: berita.contentId,
      contentEn: berita.contentEn,
  coverImageId: berita.coverImageId,
  categoryId: berita.categoryId,
  categoryName: kategori.nameId,
  publishedAt: berita.publishedAt,
      authorName: users.name,
    })
    .from(berita)
    .leftJoin(users, eq(berita.authorId, users.id))
    .leftJoin(kategori, eq(berita.categoryId, kategori.id))
    .where(eq(berita.slug, slug))
    .limit(1)
  if (!row) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  return row
})