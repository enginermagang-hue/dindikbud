import { useDb } from '../../utils/db'
import { berita, users, kategori } from '../../db/schema'
import { eq, desc } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const status = (query.status as string) || 'published'
  const limit = Number(query.limit) || 20
  const offset = Number(query.offset) || 0
  const db = useDb()
  let q = db
    .select({
      id: berita.id,
      slug: berita.slug,
      titleId: berita.titleId,
      titleEn: berita.titleEn,
      excerptId: berita.excerptId,
      excerptEn: berita.excerptEn,
      coverImageId: berita.coverImageId,
      categoryId: berita.categoryId,
      categoryName: kategori.nameId,
      status: berita.status,
      publishedAt: berita.publishedAt,
      tags: berita.tags,
      isHeadline: berita.isHeadline,
      allowComments: berita.allowComments,
      visibility: berita.visibility,
      source: berita.source,
      createdAt: berita.createdAt,
      authorName: users.name,
    })
    .from(berita)
    .leftJoin(users, eq(berita.authorId, users.id))
    .leftJoin(kategori, eq(berita.categoryId, kategori.id))
    .orderBy(desc(berita.publishedAt))
    .limit(limit)
    .offset(offset)
  if (status !== 'all') {
    q = q.where(eq(berita.status, status)) as any
  }
  const rows = await q
  return rows
})