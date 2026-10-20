import { useDb } from '../utils/db'
import {
  berita, kategori, pengumuman, pengaduan, layanan,
  galeriAlbums, galeriFotos, agenda, downloads, faq, users,
} from '../db/schema'
import { eq, desc, sql } from 'drizzle-orm'

export default defineEventHandler(async () => {
  const db = useDb()

  const countOf = async (table: any): Promise<number> => {
    const rows = await db.select({ c: sql<number>`count(*)` }).from(table)
    return Number(rows?.[0]?.c ?? 0)
  }

  const [
    beritaTotal, pengumumanTotal, pengaduanTotal, kategoriTotal,
    layananTotal, galeriAlbumTotal, galeriFotoTotal, agendaTotal,
    unduhanTotal, faqTotal, usersTotal,
  ] = await Promise.all([
    countOf(berita), countOf(pengumuman), countOf(pengaduan), countOf(kategori),
    countOf(layanan), countOf(galeriAlbums), countOf(galeriFotos), countOf(agenda),
    countOf(downloads), countOf(faq), countOf(users),
  ])

  const beritaPublished = Number((await db.select({ c: sql<number>`count(*)` }).from(berita).where(eq(berita.status, 'published')))[0]?.c ?? 0)
  const beritaDraft = beritaTotal - beritaPublished
  const pengaduanBaru = Number((await db.select({ c: sql<number>`count(*)` }).from(pengaduan).where(eq(pengaduan.status, 'baru')))[0]?.c ?? 0)

  // monthly berita (last 7 months) based on createdAt
  const beritaRows = await db.select({ createdAt: berita.createdAt }).from(berita)
  const now = new Date()
  const months: { key: string; label: string; count: number }[] = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    const label = d.toLocaleString('id-ID', { month: 'short' })
    months.push({ key, label, count: 0 })
  }
  const monthMap = new Map(months.map((m) => [m.key, m]))
  for (const r of beritaRows) {
    if (!r.createdAt) continue
    const d = new Date(r.createdAt)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    const m = monthMap.get(key)
    if (m) m.count++
  }
  const monthlyBerita = months.map((m) => ({ month: m.label, value: m.count }))
  const maxMonthly = Math.max(1, ...monthlyBerita.map((m) => m.value))

  // distribution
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

  // recent pengaduan
  const recentPengaduan = await db
    .select()
    .from(pengaduan)
    .orderBy(desc(pengaduan.createdAt))
    .limit(5)

  // top categories by berita count
  const topCategoriesRows = await db
    .select({ name: kategori.nameId, count: sql<number>`count(${berita.id})` })
    .from(berita)
    .leftJoin(kategori, eq(berita.categoryId, kategori.id))
    .groupBy(kategori.id)
    .orderBy(desc(sql`count(${berita.id})`))
    .limit(3)
  const topCategories = topCategoriesRows.map((r) => ({
    name: r.name || 'Tanpa kategori',
    count: Number(r.count ?? 0),
  }))
  const maxCat = Math.max(1, ...topCategories.map((c) => c.count))

  // recent activity
  const recentBerita = await db.select({ title: berita.titleId, createdAt: berita.createdAt }).from(berita).orderBy(desc(berita.createdAt)).limit(3)
  const recentPengumuman = await db.select({ title: pengumuman.titleId, createdAt: pengumuman.createdAt }).from(pengumuman).orderBy(desc(pengumuman.createdAt)).limit(3)
  const recentPengaduanAct = await db.select({ title: pengaduan.subject, createdAt: pengaduan.createdAt }).from(pengaduan).orderBy(desc(pengaduan.createdAt)).limit(3)

  const activity = [
    ...recentBerita.map((r) => ({ title: r.title, desc: 'Berita baru ditambahkan', time: r.createdAt, dot: 'bg-blue-600' })),
    ...recentPengumuman.map((r) => ({ title: r.title, desc: 'Pengumuman diterbitkan', time: r.createdAt, dot: 'bg-violet-500' })),
    ...recentPengaduanAct.map((r) => ({ title: r.title, desc: 'Pengaduan baru masuk', time: r.createdAt, dot: 'bg-amber-500' })),
  ]
    .sort((a, b) => new Date(b.time || 0).getTime() - new Date(a.time || 0).getTime())
    .slice(0, 4)

  return {
    counts: {
      beritaTotal, beritaPublished, beritaDraft,
      pengumumanTotal, pengaduanTotal, pengaduanBaru,
      kategoriTotal, layananTotal, galeriAlbumTotal, galeriFotoTotal,
      agendaTotal, unduhanTotal, faqTotal, usersTotal,
    },
    monthlyBerita,
    maxMonthly,
    distribution,
    distTotal,
    recentPengaduan,
    topCategories,
    maxCat,
    activity,
  }
})
