import { useDb } from '../../../utils/db'
import { ajuanLayanan, layanan, layananLampiran, layananUlasan } from '../../../db/schema'
import { and, count, desc, eq } from 'drizzle-orm'
import { parseLayananMeta, readProcedure } from '../../../utils/layanan'
import { applyTranslations, resolveContentLocale } from '../../../utils/i18n-content'

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')
  if (!slug) throw createError({ statusCode: 400, statusMessage: 'Slug required' })

  const db = useDb()
  const [row] = await db.select().from(layanan).where(eq(layanan.slug, slug)).limit(1)
  if (!row) throw createError({ statusCode: 404, statusMessage: 'Layanan not found' })

  if (row.status !== 'published') {
    const session = await getUserSession(event)
    if (!session?.user) throw createError({ statusCode: 404, statusMessage: 'Layanan not found' })
  }

  const attachments = await db
    .select({
      id: layananLampiran.id,
      fileId: layananLampiran.fileId,
      name: layananLampiran.name,
      size: layananLampiran.size,
      mimeType: layananLampiran.mimeType,
    })
    .from(layananLampiran)
    .where(eq(layananLampiran.layananId, row.id))

  const reviews = await db
    .select({
      id: layananUlasan.id,
      name: layananUlasan.name,
      rating: layananUlasan.rating,
      comment: layananUlasan.comment,
      createdAt: layananUlasan.createdAt,
    })
    .from(layananUlasan)
    .where(and(eq(layananUlasan.layananId, row.id), eq(layananUlasan.status, 'approved')))
    .orderBy(desc(layananUlasan.createdAt))
    .limit(20)

  const distribution: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
  let sum = 0
  for (const review of reviews) {
    const rating = Math.min(5, Math.max(1, Math.round(Number(review.rating) || 5)))
    distribution[rating] = (distribution[rating] || 0) + 1
    sum += rating
  }

  const [ajuanCount] = await db
    .select({ total: count() })
    .from(ajuanLayanan)
    .where(eq(ajuanLayanan.layananId, row.id))

  const [localized = row] = await applyTranslations([row], 'layanan', resolveContentLocale(event))
  const meta = parseLayananMeta(localized.meta)
  const totalReviews = reviews.length

  return {
    ...localized,
    meta: {
      ...meta,
      rating: totalReviews ? Number((sum / totalReviews).toFixed(1)) : meta.rating,
      reviewCount: totalReviews || meta.reviewCount,
      applicants: Number(ajuanCount?.total || 0) || meta.applicants,
    },
    procedure: readProcedure(localized.procedure),
    attachments,
    reviews: reviews.map((review) => ({
      ...review,
      rating: Math.min(5, Math.max(1, Math.round(Number(review.rating) || 5))),
    })),
    reviewStats: {
      count: totalReviews,
      average: totalReviews ? Number((sum / totalReviews).toFixed(2)) : 0,
      distribution,
    },
  }
})
