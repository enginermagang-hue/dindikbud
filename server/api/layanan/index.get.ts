import { useDb } from '../../utils/db'
import { layanan, layananUlasan } from '../../db/schema'
import { eq, asc, sql } from 'drizzle-orm'
import { parseLayananMeta } from '../../utils/layanan'
import { applyTranslations, resolveContentLocale } from '../../utils/i18n-content'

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
      meta: layanan.meta,
      order: layanan.order,
      updatedAt: layanan.updatedAt,
      reviewCount: sql<number>`(
        select count(*) from ${layananUlasan}
        where ${layananUlasan.layananId} = ${layanan.id}
          and ${layananUlasan.status} = 'approved'
      )`,
      ratingAvg: sql<number | null>`(
        select avg(${layananUlasan.rating}) from ${layananUlasan}
        where ${layananUlasan.layananId} = ${layanan.id}
          and ${layananUlasan.status} = 'approved'
      )`,
    })
    .from(layanan)
    .orderBy(asc(layanan.order), asc(layanan.title))
    .limit(limit)
    .offset(offset)

  if (status !== 'all') {
    q = q.where(eq(layanan.status, status)) as any
  }

  const rows = await applyTranslations(await q, 'layanan', resolveContentLocale(event))

  return rows.map((row: any) => {
    const meta = parseLayananMeta(row.meta)
    const reviewCount = Number(row.reviewCount) || 0
    const average = row.ratingAvg == null ? null : Number(row.ratingAvg)
    const { reviewCount: _rc, ratingAvg: _ra, ...rest } = row
    return {
      ...rest,
      meta: {
        ...meta,
        rating: reviewCount && average ? Number(average.toFixed(1)) : meta.rating,
        reviewCount: reviewCount || meta.reviewCount,
      },
    }
  })
})
