import { useDb } from '../../../utils/db'
import { layanan, layananUlasan } from '../../../db/schema'
import { and, desc, eq, like, or } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })

  const query = getQuery(event)
  const status = String(query.status || '')
  const q = String(query.q || '').trim()
  const db = useDb()

  const conditions: any[] = []
  if (status) conditions.push(eq(layananUlasan.status, status))
  if (q) {
    const pattern = `%${q}%`
    conditions.push(
      or(like(layananUlasan.name, pattern), like(layananUlasan.comment, pattern)) as any,
    )
  }

  const base = db
    .select({
      id: layananUlasan.id,
      layananId: layananUlasan.layananId,
      name: layananUlasan.name,
      email: layananUlasan.email,
      rating: layananUlasan.rating,
      comment: layananUlasan.comment,
      status: layananUlasan.status,
      createdAt: layananUlasan.createdAt,
      layananTitle: layanan.title,
      layananSlug: layanan.slug,
    })
    .from(layananUlasan)
    .leftJoin(layanan, eq(layanan.id, layananUlasan.layananId))

  const filtered = conditions.length
    ? base.where(conditions.length === 1 ? conditions[0] : and(...(conditions as [any, ...any[]])))
    : base

  return await filtered.orderBy(desc(layananUlasan.createdAt))
})
