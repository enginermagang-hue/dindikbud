import { useDb } from '../../../utils/db'
import { ppidDokumen } from '../../../db/schema'
import { and, or, eq, like, asc, desc } from 'drizzle-orm'
import { applyTranslations, resolveContentLocale } from '../../../utils/i18n-content'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const status = (query.status as string) || 'all'
  const kategori = (query.kategori as string) || ''
  const grup = (query.grup as string) || ''
  const tahun = (query.tahun as string) || ''
  const q = (query.q as string) || ''
  const limit = Number(query.limit) || 500
  const offset = Number(query.offset) || 0
  const db = useDb()

  const publicOnly = status === 'published'
  if (!publicOnly) {
    const session = await getUserSession(event)
    if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  }

  const conditions: any[] = []
  if (publicOnly) conditions.push(eq(ppidDokumen.status, 'published'))
  if (kategori) conditions.push(eq(ppidDokumen.kategori, kategori))
  if (grup) conditions.push(eq(ppidDokumen.grup, grup))
  if (tahun) conditions.push(eq(ppidDokumen.tahun, tahun))
  if (q) {
    const p = `%${q}%`
    conditions.push(or(like(ppidDokumen.title, p), like(ppidDokumen.description, p), like(ppidDokumen.grup, p)) as any)
  }

  const qb = db.select().from(ppidDokumen)
  const filtered = conditions.length ? qb.where(conditions.length === 1 ? conditions[0] : (and(...conditions) as any)) : qb
  const rows = await filtered
    .orderBy(asc(ppidDokumen.kategori), asc(ppidDokumen.order), asc(ppidDokumen.grup), desc(ppidDokumen.tahun))
    .limit(limit)
    .offset(offset)
  return applyTranslations(rows, 'ppid_dokumen', resolveContentLocale(event))
})
