import { useDb } from '../../utils/db'
import { berita, users, kategori, komentar } from '../../db/schema'
import { eq, desc, inArray, sql } from 'drizzle-orm'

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
      title: berita.title,
      excerpt: berita.excerpt,
      coverImageId: berita.coverImageId,
      categoryId: berita.categoryId,
      categoryName: kategori.name,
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

  // Batch fetch komentar count per berita (efisien untuk list besar)
  if (rows.length > 0) {
    const beritaIds = rows.map((r) => r.id)
    const counts = await db
      .select({
        beritaId: komentar.beritaId,
        count: sql<number>`COUNT(*)`,
      })
      .from(komentar)
      .where(inArray(komentar.beritaId, beritaIds))
      .groupBy(komentar.beritaId)

    const countMap = new Map(counts.map((c) => [c.beritaId, Number(c.count)]))
    return rows.map((r) => ({ ...r, komentarCount: countMap.get(r.id) || 0 }))
  }

  return rows
})