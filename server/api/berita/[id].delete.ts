import { useDb } from '../../utils/db'
import { berita } from '../../db/schema'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  if (!id) throw createError({ statusCode: 400, statusMessage: 'Invalid id' })
  const db = useDb()
  await db.delete(berita).where(eq(berita.id, id))
  return { ok: true }
})