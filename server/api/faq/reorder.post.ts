import { useDb } from '../../utils/db'
import { faq } from '../../db/schema'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  const body = await readBody<any>(event)
  const ids: number[] = Array.isArray(body?.ids) ? body.ids.map((x: any) => Number(x)).filter((n: number) => !!n) : []
  if (!ids.length) throw createError({ statusCode: 400, statusMessage: 'ids wajib diisi' })
  const db = useDb()
  for (let i = 0; i < ids.length; i++) {
    const id = ids[i]!
    await db.update(faq).set({ order: i + 1, updatedAt: new Date().toISOString() }).where(eq(faq.id, id))
  }
  return { ok: true }
})