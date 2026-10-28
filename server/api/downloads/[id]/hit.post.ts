import { useDb } from '../../../utils/db'
import { downloads } from '../../../db/schema'
import { eq, sql } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  if (!id) throw createError({ statusCode: 400, statusMessage: 'Invalid id' })
  const db = useDb()
  await db.update(downloads).set({ downloadsCount: sql`${downloads.downloadsCount} + 1` }).where(eq(downloads.id, id))
  return { ok: true }
})