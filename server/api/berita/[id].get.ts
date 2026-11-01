import { useDb } from '../../utils/db'
import { berita, users, kategori, beritaLampiran, beritaGaleri, beritaViewLog } from '../../db/schema'
import { eq, sql } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  // Catatan: nama parameter rute disamakan dengan [id].put.ts / [id].delete.ts
  // (= 'id'), karena memakai nama berbeda akan bentrok di router Nitro.
  // Untuk GET, nilainya adalah slug berita.
  const slug = getRouterParam(event, 'id') || getRouterParam(event, 'slug')
  if (!slug) throw createError({ statusCode: 400, statusMessage: 'Slug required' })
  const db = useDb()
  const [row] = await db
    .select({
      id: berita.id,
      slug: berita.slug,
      title: berita.title,
      excerpt: berita.excerpt,
      content: berita.content,
      coverImageId: berita.coverImageId,
      categoryId: berita.categoryId,
      categoryName: kategori.name,
      publishedAt: berita.publishedAt,
      views: berita.views,
      tags: berita.tags,
      isHeadline: berita.isHeadline,
      authorName: users.name,
    })
    .from(berita)
    .leftJoin(users, eq(berita.authorId, users.id))
    .leftJoin(kategori, eq(berita.categoryId, kategori.id))
    .where(eq(berita.slug, slug))
    .limit(1)
  if (!row) throw createError({ statusCode: 404, statusMessage: 'Not found' })

  // Increment views + log (fire-and-forget, best-effort)
  try {
    await db.update(berita).set({ views: sql`${berita.views} + 1`, updatedAt: berita.updatedAt }).where(eq(berita.id, row.id))
    await db.insert(beritaViewLog).values({ beritaId: row.id })
  } catch {}

  const lampiran = await db
    .select({
      id: beritaLampiran.id,
      fileId: beritaLampiran.fileId,
      name: beritaLampiran.name,
      size: beritaLampiran.size,
      mimeType: beritaLampiran.mimeType,
    })
    .from(beritaLampiran)
    .where(eq(beritaLampiran.beritaId, row.id))
  const galeri = await db
    .select({
      id: beritaGaleri.id,
      fileId: beritaGaleri.fileId,
      name: beritaGaleri.name,
      size: beritaGaleri.size,
    })
    .from(beritaGaleri)
    .where(eq(beritaGaleri.beritaId, row.id))
  return { ...row, views: (row.views || 0) + 1, attachments: lampiran, gallery: galeri }
})