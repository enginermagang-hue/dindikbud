import { useDb } from '../../../utils/db'
import { slider } from '../../../db/schema'
import { eq, sql } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  if (!id) throw createError({ statusCode: 400, statusMessage: 'ID tidak valid' })
  const db = useDb()
  await db.update(slider).set({ clicks: sql`${slider.clicks} + 1`, updatedAt: new Date().toISOString() }).where(eq(slider.id, id))
  return { ok: true }
})