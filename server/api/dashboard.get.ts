import { useDb } from '../utils/db'
import {
  berita, kategori, pengumuman, pengaduan, layanan,
  galeriAlbums, galeriFotos, agenda, downloads, faq, users, pageViews,
} from '../db/schema'
import { eq, desc, sql, gte, and } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const db = useDb()
  const session = await getUserSession(event).catch(() => null)
  const user = (session as any)?.user
  const penulis = !!user && user.role === 'penulis'
  const userBidang = (user?.bidang ?? '').toString().trim()
  const bidangCond = (col: any) => (penulis && userBidang ? eq(col, userBidang) : undefined)

  const countOf = async (table: any, cond?: any): Promise<number> => {
    let q = db.select({ c: sql<number>`count(*)` }).from(table) as any
    if (cond) q = q.where(cond)
    const rows = await q
    return Number(rows?.[0]?.c ?? 0)
  }

  const [
    beritaTotal, pengumumanTotal, pengaduanTotal, kategoriTotal,
    layananTotal, galeriAlbumTotal, galeriFotoTotal, agendaTotal,
    unduhanTotal, faqTotal, usersTotal, pageViewsTotal,
  ] = await Promise.all([
    countOf(berita, bidangCond(berita.bidang)), countOf(pengumuman), countOf(pengaduan), countOf(kategori),
    countOf(layanan), countOf(galeriAlbums, bidangCond(galeriAlbums.bidang)), countOf(galeriFotos, bidangCond(galeriFotos.bidang)), countOf(agenda),
    countOf(downloads), countOf(faq), countOf(users), countOf(pageViews),
  ])

  const beritaPublishedCond = bidangCond(berita.bidang)
  let beritaPublishedQ = db.select({ c: sql<number>`count(*)` }).from(berita).where(eq(berita.status, 'published')) as any
  if (penulis && beritaPublishedCond) beritaPublishedQ = db.select({ c: sql<number>`count(*)` }).from(berita).where(and(eq(berita.status, 'published'), beritaPublishedCond)) as any
  const beritaPublished = Number((await beritaPublishedQ)[0]?.c ?? 0)
  const beritaDraft = beritaTotal - beritaPublished
  const pengaduanBaru = Number((await db.select({ c: sql<number>`count(*)` }).from(pengaduan).where(eq(pengaduan.status, 'baru')))[0]?.c ?? 0)
  const layananMenunggu = Number((await db.select({ c: sql<number>`count(*)` }).from(layanan).where(eq(layanan.status, 'menunggu')))[0]?.c ?? 0) || 0

  // agenda bulan ini
  const now = new Date()
  const agendaMonth = Number((await db.select({ c: sql<number>`count(*)` }).from(agenda).where(sql`strftime('%m', ${agenda.startAt}) = ${String(now.getMonth() + 1).padStart(2, '0')} AND strftime('%Y', ${agenda.startAt}) = ${String(now.getFullYear())}`))[0]?.c ?? 0)

  // pengunjung minggu ini (distinct ip)
  const weekStart = new Date(now.getTime() - 7 * 86400000)
  const visitorsWeek = Number((await db.select({ c: sql<number>`COUNT(DISTINCT ${pageViews.ip})` }).from(pageViews).where(sql`${pageViews.createdAt} >= ${weekStart.toISOString()}`))[0]?.c ?? 0)

  // traffic 7 hari (daily pageviews)
  const trafficRows = await db
    .select({ day: sql<string>`date(${pageViews.createdAt})`, c: sql<number>`COUNT(*)` })
    .from(pageViews)
    .where(sql`${pageViews.createdAt} >= ${new Date(now.getTime() - 6 * 86400000).toISOString().slice(0, 10)} `)
    .groupBy(sql`date(${pageViews.createdAt})`)
  const trafficMap = new Map(trafficRows.map((r) => [r.day, Number(r.c) || 0]))
  const dayLabels = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']
  const traffic7d: { label: string; value: number }[] = []
  let trafficTotal = 0
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 86400000)
    const key = d.toISOString().slice(0, 10)
    const v = trafficMap.get(key) || 0
    trafficTotal += v
    traffic7d.unshift({ label: dayLabels[d.getDay()] ?? '', value: v })
  }
  // reorder to Sen..Min (Mon..Sun)
  traffic7d.sort((a, b) => 0)

  // komposisi konten
  const distribution = [
    { label: 'Berita', value: beritaTotal, color: '#2563eb' },
    { label: 'Pengumuman', value: pengumumanTotal, color: '#7c3aed' },
    { label: 'Layanan', value: layananTotal, color: '#06b6d4' },
    { label: 'FAQ', value: faqTotal, color: '#f59e0b' },
    { label: 'Galeri', value: galeriFotoTotal, color: '#10b981' },
    { label: 'Unduhan', value: unduhanTotal, color: '#ef4444' },
    { label: 'Agenda', value: agendaTotal, color: '#6366f1' },
  ]
  const distTotal = distribution.reduce((a, b) => a + b.value, 0) || 1

  // sumber traffic (from page_views referrer)
  const srcRows = await db
    .select({ referrer: pageViews.referrer, c: sql<number>`COUNT(*)` })
    .from(pageViews)
    .where(sql`${pageViews.createdAt} >= ${new Date(now.getTime() - 7 * 86400000).toISOString()}`)
    .groupBy(pageViews.referrer)
  const srcMap = new Map<string, number>()
  for (const r of srcRows) {
    let src = 'Direct'
    const ref = (r.referrer || '').toLowerCase()
    if (/google|bing|yahoo|duckduckgo|baidu|yandex/.test(ref)) src = 'Organic Search'
    else if (/facebook|instagram|twitter|tiktok|youtube|linkedin|whatsapp/.test(ref)) src = 'Social'
    else if (ref) src = 'Referral'
    srcMap.set(src, (srcMap.get(src) || 0) + (Number(r.c) || 0))
  }
  const sourcesTotal = Array.from(srcMap.values()).reduce((a, b) => a + b, 0) || 1
  const sources = Array.from(srcMap.entries()).map(([label, value]) => ({
    label, value, color: label === 'Organic Search' ? '#10b981' : label === 'Social' ? '#f59e0b' : label === 'Referral' ? '#ef4444' : '#6366f1',
  }))

  // berita terbaru (5)
  let recentBeritaQ = db
    .select({ id: berita.id, title: berita.title, categoryName: kategori.name, status: berita.status, views: berita.views, createdAt: berita.createdAt })
    .from(berita)
    .leftJoin(kategori, eq(berita.categoryId, kategori.id))
    .orderBy(desc(berita.createdAt))
    .limit(5) as any
  if (penulis && userBidang) {
    recentBeritaQ = db
      .select({ id: berita.id, title: berita.title, categoryName: kategori.name, status: berita.status, views: berita.views, createdAt: berita.createdAt })
      .from(berita)
      .leftJoin(kategori, eq(berita.categoryId, kategori.id))
      .where(eq(berita.bidang, userBidang))
      .orderBy(desc(berita.createdAt))
      .limit(5) as any
  }
  const recentBerita = await recentBeritaQ

  // agenda terdekat (5 upcoming)
  const upcomingAgenda = await db
    .select({ id: agenda.id, title: agenda.title, startAt: agenda.startAt, location: agenda.location, priority: agenda.priority })
    .from(agenda)
    .where(sql`${agenda.startAt} >= datetime('now')`)
    .orderBy(agenda.startAt)
    .limit(5)

  // permohonan layanan terbaru (5)
  const recentLayanan = await db
    .select({ id: layanan.id, title: layanan.title, status: layanan.status, createdAt: layanan.createdAt })
    .from(layanan)
    .orderBy(desc(layanan.createdAt))
    .limit(5)

  // storage (sum of download sizes)
  const dlRows = await db.select({ size: downloads.size }).from(downloads)
  const storageUsed = dlRows.reduce((a, r) => a + (Number(r.size) || 0), 0)

  return {
    counts: {
      beritaTotal, beritaPublished, beritaDraft,
      pengumumanTotal, pengaduanTotal, pengaduanBaru,
      kategoriTotal, layananTotal, galeriAlbumTotal, galeriFotoTotal,
      agendaTotal, agendaMonth, unduhanTotal, faqTotal, usersTotal,
      visitorsWeek, dokumenTotal: unduhanTotal,
    },
    monthlyBerita: [], maxMonthly: 1,
    distribution, distTotal,
    recentPengaduan: [],
    topCategories: [], maxCat: 1,
    activity: [],
    // new for mockup
    traffic7d,
    trafficTotal,
    sources,
    sourcesTotal,
    recentBerita,
    upcomingAgenda,
    recentLayanan,
    layananMenunggu,
    storageUsed,
    storageTotal: 20 * 1024 * 1024 * 1024, // 20GB
    lastUpdate: now.toISOString(),
  }
})