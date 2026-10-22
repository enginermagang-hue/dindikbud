import { useDb } from '../../utils/db'
import { layanan } from '../../db/schema'
import { eq, asc } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const status = (query.status as string) || 'published'
  const limit = Number(query.limit) || 100
  const offset = Number(query.offset) || 0
  const db = useDb()

  if (status !== 'published') {
    const session = await getUserSession(event)
    if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  }

  let q = db
    .select({
      id: layanan.id,
      slug: layanan.slug,
      title: layanan.title,
      description: layanan.description,
      icon: layanan.icon,
      iconImageId: layanan.iconImageId,
      status: layanan.status,
      serviceTime: layanan.serviceTime,
      cost: layanan.cost,
      order: layanan.order,
      updatedAt: layanan.updatedAt,
    })
    .from(layanan)
    .orderBy(asc(layanan.order), asc(layanan.title))
    .limit(limit)
    .offset(offset)

  if (status !== 'all') {
    q = q.where(eq(layanan.status, status)) as any
  }

  return await q
})
