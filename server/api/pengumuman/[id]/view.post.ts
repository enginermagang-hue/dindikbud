import { useDb } from '../../../utils/db'
import { pengumuman } from '../../../db/schema'
import { eq, sql } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  if (!id) throw createError({ statusCode: 400, statusMessage: 'Invalid id' })
  const db = useDb()
  await db.update(pengumuman).set({ views: sql`${pengumuman.views} + 1` }).where(eq(pengumuman.id, id))
  return { ok: true }
})
