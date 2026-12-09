import { useDb } from '../../utils/db'
import { berita, users, kategori, komentar, beritaViewLog, translations } from '../../db/schema'
import { eq, desc, inArray, sql, like, ne, or, and } from 'drizzle-orm'
import { applyCategoryTranslations, applyTranslations, resolveContentLocale } from '../../utils/i18n-content'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const status = (query.status as string) || 'published'
  const session = await getUserSession(event).catch(() => null)
  const user = (session as any)?.user
  const penulis = !!user && user.role === 'penulis'
  const userBidang = (user?.bidang ?? '').toString().trim()
  const kategoriSlug = query.kategori ? String(query.kategori).trim() : ''
  const search = query.search ? String(query.search).trim() : ''
  const limit = Number(query.limit) || 20
  const offset = Number(query.offset) || 0
  const db = useDb()
  const locale = resolveContentLocale(event)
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
      bidang: berita.bidang,
      authorId: berita.authorId,
      publishedAt: berita.publishedAt,
      scheduledAt: berita.scheduledAt,
      tags: berita.tags,
      isHeadline: berita.isHeadline,
      allowComments: berita.allowComments,
      visibility: berita.visibility,
      template: berita.template,
      breakingNews: berita.breakingNews,
      source: berita.source,
      createdAt: berita.createdAt,
      updatedAt: berita.updatedAt,
      authorName: users.name,
      views: berita.views,
    })
    .from(berita)
    .leftJoin(users, eq(berita.authorId, users.id))
    .leftJoin(kategori, eq(berita.categoryId, kategori.id))
    .orderBy(desc(berita.publishedAt))
    .limit(limit)
    .offset(offset)
  const conditions: any[] = []
  if (penulis) {
    if (!userBidang) {
      return []
    }
    conditions.push(or(eq(berita.bidang, userBidang), eq(berita.authorId, user.id)))
  } else if (status !== 'all') conditions.push(eq(berita.status, status))
  if (!penulis && status === 'all' && !user) conditions.push(eq(berita.status, 'published'))
  // Pengunjung anonim tidak boleh melihat berita privat di daftar.
  // Berita ber-password tetap tampil (dengan ikon gembok) agar bisa dibuka.
  if (!user) conditions.push(ne(berita.visibility, 'private'))
  if (kategoriSlug) conditions.push(eq(kategori.slug, kategoriSlug))
  if (search) {
    const p = `%${search}%`
    const matches: any[] = [like(berita.title, p), like(berita.excerpt, p)]
    // Pencarian di halaman EN juga menjangkau judul/ringkasan terjemahan.
    if (locale === 'en') {
      const translated = await db
        .select({ entityId: translations.entityId })
        .from(translations)
        .where(and(
          eq(translations.entity, 'berita'),
          eq(translations.locale, 'en'),
          inArray(translations.field, ['title', 'excerpt']),
          like(translations.value, p),
        ))
      const ids = translated.map((t) => Number(t.entityId)).filter((id) => Number.isFinite(id))
      if (ids.length) matches.push(inArray(berita.id, ids))
    }
    conditions.push(or(...matches))
  }
  if (conditions.length) {
    q = q.where(conditions.length === 1 ? conditions[0] : and(...conditions)) as any
  }
  const rows = await q

  // Batch fetch komentar count per berita
  let countMap = new Map<number, number>()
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
    countMap = new Map(counts.map((c) => [c.beritaId, Number(c.count)]))
  }

  // Batch fetch trend per berita dari berita_view_log (last7 vs prev7)
  const trendMap = new Map<number, number>()
  if (rows.length > 0) {
    const beritaIds = rows.map((r) => r.id)
    const now = new Date()
    const d7 = new Date(now.getTime() - 7 * 86400000).toISOString()
    const d14 = new Date(now.getTime() - 14 * 86400000).toISOString()
    const agg = await db
      .select({
        beritaId: beritaViewLog.beritaId,
        last7: sql<number>`SUM(CASE WHEN ${beritaViewLog.viewedAt} >= ${d7} THEN 1 ELSE 0 END)`,
        prev7: sql<number>`SUM(CASE WHEN ${beritaViewLog.viewedAt} >= ${d14} AND ${beritaViewLog.viewedAt} < ${d7} THEN 1 ELSE 0 END)`,
      })
      .from(beritaViewLog)
      .where(inArray(beritaViewLog.beritaId, beritaIds))
      .groupBy(beritaViewLog.beritaId)
    for (const a of agg) {
      const last = Number(a.last7) || 0
      const prev = Number(a.prev7) || 0
      const t = prev > 0 ? Math.round(((last - prev) / prev) * 100) : (last > 0 ? 100 : 0)
      trendMap.set(a.beritaId, t)
    }
  }

  const localized = await applyCategoryTranslations(
    await applyTranslations(rows, 'berita', locale),
    locale,
  )
  return localized.map((r) => ({
    ...r,
    komentarCount: countMap.get(r.id) || 0,
    trend: trendMap.get(r.id) || 0,
  }))
})