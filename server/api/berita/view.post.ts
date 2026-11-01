import { useDb } from '../../utils/db'
import { berita, beritaViewLog } from '../../db/schema'
import { eq, sql } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const body = await readBody<any>(event)
  const id = Number(body?.id)
  if (!id) return { ok: false }

  const db = useDb()
  const [row] = await db.select({ views: berita.views }).from(berita).where(eq(berita.id, id)).limit(1)
  if (!row) return { ok: false }

  const next = (row.views || 0) + 1
  await db.update(berita).set({ views: sql`${berita.views} + 1` }).where(eq(berita.id, id))
  try {
    await db.insert(beritaViewLog).values({ beritaId: id })
  } catch {}
  return { ok: true, views: next }
})
