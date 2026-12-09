import { useDb } from '../../utils/db'
import { berita, users, kategori, komentar, beritaLampiran, beritaGaleri, beritaViewLog } from '../../db/schema'
import { and, asc, desc, eq, inArray, ne, or, sql } from 'drizzle-orm'
import { BERITA_UNLOCK_COOKIE, verifyUnlockToken } from '../../utils/berita-unlock'
import { canPublish } from '../../utils/auth'
import { applyCategoryTranslations, applyTranslations, resolveContentLocale } from '../../utils/i18n-content'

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
      createdAt: berita.createdAt,
      updatedAt: berita.updatedAt,
      views: berita.views,
      tags: berita.tags,
      isHeadline: berita.isHeadline,
      allowComments: berita.allowComments,
      visibility: berita.visibility,
      template: berita.template,
      source: berita.source,
      seoTitle: berita.seoTitle,
      seoDescription: berita.seoDescription,
      focusKeyword: berita.focusKeyword,
      breakingNews: berita.breakingNews,
      authorId: berita.authorId,
      authorName: users.name,
      authorJabatan: users.jabatan,
      authorBidang: users.bidang,
      authorRole: users.role,
    })
    .from(berita)
    .leftJoin(users, eq(berita.authorId, users.id))
    .leftJoin(kategori, eq(berita.categoryId, kategori.id))
    .where(eq(berita.slug, slug))
    .limit(1)
  if (!row) throw createError({ statusCode: 404, statusMessage: 'Not found' })

  // Versi bahasa Inggris untuk field konten (judul, isi, kategori, dst).
  const locale = resolveContentLocale(event)
  const [translatedRow = row] = await applyTranslations([row], 'berita', locale)
  const [rowLocalized = translatedRow] = await applyCategoryTranslations([translatedRow], locale)

  const session = await getUserSession(event).catch(() => null)
  const user = (session as any)?.user
  const canManage = canPublish(user) || (!!user && user.id === row.authorId)

  // Berita privat: hanya bisa dibaca pengelola atau penulisnya sendiri.
  if (row.visibility === 'private' && !canManage) {
    throw createError({ statusCode: 404, statusMessage: 'Not found' })
  }

  // Berita ber-password: kirim hanya metadata, konten dibuka lewat
  // POST /api/berita/[slug]/unlock yang memasang cookie bertanda tangan.
  const unlocked = canManage || verifyUnlockToken(getCookie(event, BERITA_UNLOCK_COOKIE), row.id)
  if (row.visibility === 'password' && !unlocked) {
    return {
      id: row.id,
      slug: row.slug,
      title: rowLocalized.title,
      excerpt: rowLocalized.excerpt,
      coverImageId: row.coverImageId,
      categoryName: rowLocalized.categoryName,
      publishedAt: row.publishedAt,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
      authorName: row.authorName,
      authorJabatan: row.authorJabatan,
      authorBidang: row.authorBidang,
      authorRole: row.authorRole,
      views: row.views,
      tags: rowLocalized.tags,
      visibility: row.visibility,
      template: row.template || 'default',
      breakingNews: !!row.breakingNews,
      locked: true,
      komentarCount: 0,
      authorArticleCount: 0,
      attachments: [],
      gallery: [],
      related: [],
      popular: [],
      popularTags: [],
      prev: null,
      next: null,
    }
  }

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

  // Data sidebar: berita terkait (kategori sama) + terpopuler.
  let related = await db
    .select({
      id: berita.id,
      slug: berita.slug,
      title: berita.title,
      coverImageId: berita.coverImageId,
      categoryName: kategori.name,
      publishedAt: berita.publishedAt,
      views: berita.views,
    })
    .from(berita)
    .leftJoin(kategori, eq(berita.categoryId, kategori.id))
    .where(and(
      eq(berita.status, 'published'),
      eq(berita.visibility, 'public'),
      ne(berita.id, row.id),
      row.categoryId ? eq(berita.categoryId, row.categoryId) : undefined,
    ))
    .orderBy(desc(berita.publishedAt))
    .limit(4)

  // Fallback: bila se-kategori kurang dari 3, isi dengan berita terbaru lain.
  if (related.length < 3) {
    const exclude = [row.id, ...related.map((r) => r.id)]
    const fill = await db
      .select({
        id: berita.id,
        slug: berita.slug,
        title: berita.title,
        coverImageId: berita.coverImageId,
        categoryName: kategori.name,
        publishedAt: berita.publishedAt,
        views: berita.views,
      })
      .from(berita)
      .leftJoin(kategori, eq(berita.categoryId, kategori.id))
      .where(and(
        eq(berita.status, 'published'),
        eq(berita.visibility, 'public'),
        sql`${berita.id} NOT IN (${sql.join(exclude.map((v) => sql`${v}`), sql`, `)})`,
      ))
      .orderBy(desc(berita.publishedAt))
      .limit(4 - related.length)
    related = [...related, ...fill]
  }

  const popular = await db
    .select({
      id: berita.id,
      slug: berita.slug,
      title: berita.title,
      coverImageId: berita.coverImageId,
      publishedAt: berita.publishedAt,
      views: berita.views,
    })
    .from(berita)
    .where(and(
      eq(berita.status, 'published'),
      eq(berita.visibility, 'public'),
      ne(berita.id, row.id),
    ))
    .orderBy(desc(berita.views))
    .limit(5)

  // Tren views 7 hari vs 7 hari sebelumnya untuk label naik/turun.
  const popularWithTrend = await withTrend(db, popular)

  // Jumlah komentar approved + jumlah artikel penulis.
  const komentarRows = await db
    .select({ count: sql<number>`COUNT(*)` })
    .from(komentar)
    .where(and(eq(komentar.beritaId, row.id), eq(komentar.status, 'approved')))
  const authorRows = row.authorId
    ? await db
      .select({ count: sql<number>`COUNT(*)` })
      .from(berita)
      .where(and(
        eq(berita.authorId, row.authorId),
        eq(berita.status, 'published'),
        eq(berita.visibility, 'public'),
      ))
    : [{ count: 0 }]

  // Navigasi artikel sebelumnya / berikutnya (berdasarkan publishedAt lalu id).
  const [prev, next] = await neighborArticles(db, row)

  // Tag populer global (agregasi kolom tags, tanpa endpoint baru).
  const popularTags = await topTags(db)

  // Sidebar & navigasi juga perlu versi EN.
  const relatedLocalized = await applyCategoryTranslations(
    await applyTranslations(related, 'berita', locale),
    locale,
  )
  const popularLocalized = await applyTranslations(popularWithTrend, 'berita', locale)
  const [prevLocalized] = prev ? await applyTranslations([prev], 'berita', locale) : [null]
  const [nextLocalized] = next ? await applyTranslations([next], 'berita', locale) : [null]

  return {
    ...rowLocalized,
    template: row.template || 'default',
    breakingNews: !!row.breakingNews,
    views: (row.views || 0) + 1,
    locked: false,
    komentarCount: Number(komentarRows[0]?.count) || 0,
    authorArticleCount: Number(authorRows[0]?.count) || 0,
    attachments: lampiran,
    gallery: galeri,
    related: relatedLocalized,
    popular: popularLocalized,
    popularTags,
    prev: prevLocalized || null,
    next: nextLocalized || null,
  }
})

async function withTrend(db: ReturnType<typeof useDb>, rows: any[]) {
  if (!rows.length) return []
  const ids = rows.map((r) => r.id)
  const now = new Date()
  const d7 = new Date(now.getTime() - 7 * 86400000).toISOString()
  const d14 = new Date(now.getTime() - 14 * 86400000).toISOString()
  try {
    const agg = await db
      .select({
        beritaId: beritaViewLog.beritaId,
        last7: sql<number>`SUM(CASE WHEN ${beritaViewLog.viewedAt} >= ${d7} THEN 1 ELSE 0 END)`,
        prev7: sql<number>`SUM(CASE WHEN ${beritaViewLog.viewedAt} >= ${d14} AND ${beritaViewLog.viewedAt} < ${d7} THEN 1 ELSE 0 END)`,
      })
      .from(beritaViewLog)
      .where(inArray(beritaViewLog.beritaId, ids))
      .groupBy(beritaViewLog.beritaId)
    const map = new Map(agg.map((a) => {
      const last = Number(a.last7) || 0
      const prev = Number(a.prev7) || 0
      const trend = prev > 0 ? Math.round(((last - prev) / prev) * 100) : (last > 0 ? 100 : 0)
      return [a.beritaId, trend] as const
    }))
    return rows.map((r) => ({ ...r, trend: map.get(r.id) || 0 }))
  } catch {
    return rows.map((r) => ({ ...r, trend: 0 }))
  }
}

async function neighborArticles(db: ReturnType<typeof useDb>, row: { id: number, publishedAt: string | null }) {
  const base = and(eq(berita.status, 'published'), eq(berita.visibility, 'public'), ne(berita.id, row.id))
  const pick = {
    id: berita.id,
    slug: berita.slug,
    title: berita.title,
    coverImageId: berita.coverImageId,
    publishedAt: berita.publishedAt,
  }
  if (!row.publishedAt) {
    const [older] = await db.select(pick).from(berita)
      .where(and(base, sql`${berita.id} < ${row.id}`))
      .orderBy(desc(berita.id)).limit(1)
    const [newer] = await db.select(pick).from(berita)
      .where(and(base, sql`${berita.id} > ${row.id}`))
      .orderBy(asc(berita.id)).limit(1)
    return [older || null, newer || null] as const
  }
  const [older] = await db.select(pick).from(berita)
    .where(and(
      base,
      or(
        sql`${berita.publishedAt} < ${row.publishedAt}`,
        and(sql`${berita.publishedAt} = ${row.publishedAt}`, sql`${berita.id} < ${row.id}`),
      ),
    ))
    .orderBy(desc(berita.publishedAt), desc(berita.id)).limit(1)
  const [newer] = await db.select(pick).from(berita)
    .where(and(
      base,
      or(
        sql`${berita.publishedAt} > ${row.publishedAt}`,
        and(sql`${berita.publishedAt} = ${row.publishedAt}`, sql`${berita.id} > ${row.id}`),
      ),
    ))
    .orderBy(asc(berita.publishedAt), asc(berita.id)).limit(1)
  return [older || null, newer || null] as const
}

async function topTags(db: ReturnType<typeof useDb>): Promise<string[]> {
  try {
    const rows = await db
      .select({ tags: berita.tags })
      .from(berita)
      .where(and(eq(berita.status, 'published'), eq(berita.visibility, 'public')))
      .limit(200)
    const map = new Map<string, number>()
    for (const r of rows) {
      for (const t of String(r.tags || '').split(',')) {
        const tag = t.trim().toLowerCase().replace(/^#/, '')
        if (tag) map.set(tag, (map.get(tag) || 0) + 1)
      }
    }
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([t]) => t)
  } catch {
    return []
  }
}
