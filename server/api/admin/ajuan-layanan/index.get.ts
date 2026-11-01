import { useDb } from '../../../utils/db'
import { ajuanLayanan, ajuanLayananLampiran, layanan } from '../../../db/schema'
import { and, asc, desc, eq, like, or } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })

  const query = getQuery(event)
  const status = String(query.status || '')
  const q = String(query.q || '').trim()
  const db = useDb()

  const conditions: any[] = []
  if (status) conditions.push(eq(ajuanLayanan.status, status))
  if (q) {
    const pattern = `%${q}%`
    conditions.push(
      or(
        like(ajuanLayanan.ticketNo, pattern),
        like(ajuanLayanan.name, pattern),
        like(ajuanLayanan.email, pattern),
        like(ajuanLayanan.phone, pattern),
      ) as any,
    )
  }

  const base = db
    .select({
      id: ajuanLayanan.id,
      layananId: ajuanLayanan.layananId,
      ticketNo: ajuanLayanan.ticketNo,
      name: ajuanLayanan.name,
      email: ajuanLayanan.email,
      phone: ajuanLayanan.phone,
      identityNo: ajuanLayanan.identityNo,
      message: ajuanLayanan.message,
      status: ajuanLayanan.status,
      note: ajuanLayanan.note,
      createdAt: ajuanLayanan.createdAt,
      updatedAt: ajuanLayanan.updatedAt,
      layananTitle: layanan.title,
      layananSlug: layanan.slug,
    })
    .from(ajuanLayanan)
    .leftJoin(layanan, eq(layanan.id, ajuanLayanan.layananId))

  const filtered = conditions.length
    ? base.where(conditions.length === 1 ? conditions[0] : and(...(conditions as [any, ...any[]])))
    : base

  const rows = await filtered.orderBy(desc(ajuanLayanan.createdAt))

  const lampiran = await db
    .select({
      id: ajuanLayananLampiran.id,
      ajuanId: ajuanLayananLampiran.ajuanId,
      fileId: ajuanLayananLampiran.fileId,
      name: ajuanLayananLampiran.name,
      size: ajuanLayananLampiran.size,
      mimeType: ajuanLayananLampiran.mimeType,
    })
    .from(ajuanLayananLampiran)
    .orderBy(asc(ajuanLayananLampiran.id))

  const byAjuan = new Map<number, any[]>()
  for (const item of lampiran) {
    const list = byAjuan.get(item.ajuanId) || []
    list.push(item)
    byAjuan.set(item.ajuanId, list)
  }

  return rows.map((row) => ({ ...row, attachments: byAjuan.get(row.id) || [] }))
})
