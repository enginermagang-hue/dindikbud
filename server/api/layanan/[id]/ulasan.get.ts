import { useDb } from '../../../utils/db'
import { layananUlasan } from '../../../db/schema'
import { and, desc, eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  if (!id) throw createError({ statusCode: 400, statusMessage: 'ID layanan tidak valid' })

  const db = useDb()
  const rows = await db
    .select({
      id: layananUlasan.id,
      name: layananUlasan.name,
      rating: layananUlasan.rating,
      comment: layananUlasan.comment,
      createdAt: layananUlasan.createdAt,
    })
    .from(layananUlasan)
    .where(and(eq(layananUlasan.layananId, id), eq(layananUlasan.status, 'approved')))
    .orderBy(desc(layananUlasan.createdAt))
    .limit(50)

  const distribution: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
  let sum = 0
  for (const row of rows) {
    const rating = Math.min(5, Math.max(1, Math.round(Number(row.rating) || 5)))
    distribution[rating] = (distribution[rating] || 0) + 1
    sum += rating
  }

  return {
    reviews: rows.map((r) => ({
      id: r.id,
      name: r.name,
      rating: Math.min(5, Math.max(1, Math.round(Number(r.rating) || 5))),
      comment: r.comment || '',
      createdAt: r.createdAt,
    })),
    stats: {
      count: rows.length,
      average: rows.length ? Number((sum / rows.length).toFixed(2)) : 0,
      distribution,
    },
  }
})
