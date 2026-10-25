import { useDb } from '../../../utils/db'
import { pengumuman } from '../../../db/schema'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  const id = Number(getRouterParam(event, 'id'))
  if (!id) throw createError({ statusCode: 400, statusMessage: 'Invalid id' })
  const body = await readBody<any>(event)
  const days = Number(body?.days) || 7
  const db = useDb()
  const [existing] = await db.select().from(pengumuman).where(eq(pengumuman.id, id)).limit(1)
  if (!existing) throw createError({ statusCode: 404, statusMessage: 'Pengumuman not found' })

  const base = existing.masaSampai ? new Date(existing.masaSampai) : new Date()
  base.setDate(base.getDate() + days)
  const [row] = await db.update(pengumuman).set({
    masaSampai: base.toISOString(),
    permanen: false,
    updatedAt: new Date().toISOString(),
  }).where(eq(pengumuman.id, id)).returning()
  return row
})
