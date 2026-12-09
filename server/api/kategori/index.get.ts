import { useDb } from '../../utils/db'
import { kategori, berita } from '../../db/schema'
import { asc, sql, eq } from 'drizzle-orm'
import { applyTranslations, resolveContentLocale } from '../../utils/i18n-content'

export default defineEventHandler(async (event) => {
  const db = useDb()
  const rows = await db
    .select({
      id: kategori.id,
      name: kategori.name,
      slug: kategori.slug,
      description: kategori.description,
      color: kategori.color,
      icon: kategori.icon,
      order: kategori.order,
      status: kategori.status,
      headerImageId: kategori.headerImageId,
      createdAt: kategori.createdAt,
      updatedAt: kategori.updatedAt,
      count: sql<number>`(SELECT COUNT(*) FROM berita WHERE berita.category_id = kategori.id)`,
      // Jumlah yang benar-benar tampil di publik (admin tetap memakai `count`).
      publishedCount: sql<number>`(SELECT COUNT(*) FROM berita WHERE berita.category_id = kategori.id AND berita.status = 'published' AND berita.visibility <> 'private')`,
    })
    .from(kategori)
    .orderBy(asc(kategori.order), asc(kategori.id))
  return applyTranslations(rows, 'kategori', resolveContentLocale(event))
})