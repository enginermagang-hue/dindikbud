import { useDb } from '../../utils/db'
import { pengumuman } from '../../db/schema'
import { and, or, eq, like, desc, sql } from 'drizzle-orm'
import { excerptFromHtml } from '#shared/utils/excerpt'
import { pengumumanStatus } from '../../utils/pengumuman-status'
import { applyTranslations, resolveContentLocale } from '../../utils/i18n-content'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const status = (query.status as string) || 'all'
  const jenis = (query.jenis as string) || ''
  const prioritas = (query.prioritas as string) || ''
  const q = (query.q as string) || ''
  const pinned = (query.pinned as string) || ''
  const dari = (query.dari as string) || ''
  const sampai = (query.sampai as string) || ''
  const limit = Number(query.limit) || 20
  const offset = Number(query.offset) || 0
  const db = useDb()

  const publicOnly = status === 'Aktif'
  if (!publicOnly) {
    const session = await getUserSession(event)
    if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  }

  const conditions: any[] = []
  if (publicOnly) conditions.push(eq(pengumuman.status, 'Aktif'))
  if (jenis) conditions.push(eq(pengumuman.jenis, jenis))
  if (prioritas) conditions.push(eq(pengumuman.prioritas, prioritas))
  if (q) {
    const p = `%${q}%`
    conditions.push(or(like(pengumuman.title, p), like(pengumuman.nomor, p), like(pengumuman.content, p)) as any)
  }
  if (pinned === 'true') conditions.push(eq(pengumuman.pinned, true))

  const qb = db.select().from(pengumuman)
  const filtered = conditions.length ? qb.where(conditions.length === 1 ? conditions[0] : and(...conditions) as any) : qb
  const rows = await filtered
    .orderBy(desc(pengumuman.pinned), desc(pengumuman.publishedAt))
    .limit(limit)
    .offset(offset)

  const now = Date.now()
  const localized = await applyTranslations(rows, 'pengumuman', resolveContentLocale(event))
  return localized.map((r: any) => {
    const effStatus = pengumumanStatus(r)
    let expired = false
    if (publicOnly && effStatus === 'Kadaluarsa') expired = true
    return {
      ...r,
      excerpt: excerptFromHtml(r.content || ''),
      effStatus,
      daysLeft: r.masaSampai && !r.permanen
        ? Math.ceil((new Date(r.masaSampai).getTime() - now) / 86400000)
        : null,
      hidePublic: expired,
    }
  })
})
