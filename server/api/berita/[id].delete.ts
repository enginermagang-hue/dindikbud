import { useDb } from '../../utils/db'
import { berita, beritaLampiran, beritaGaleri } from '../../db/schema'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  if (!id) throw createError({ statusCode: 400, statusMessage: 'Invalid id' })
  const db = useDb()
  await db.delete(beritaLampiran).where(eq(beritaLampiran.beritaId, id))
  await db.delete(beritaGaleri).where(eq(beritaGaleri.beritaId, id))
  await db.delete(berita).where(eq(berita.id, id))
  return { ok: true }
})