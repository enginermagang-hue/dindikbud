import { useDb } from '../../utils/db'
import { layanan } from '../../db/schema'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })

  const body = await readBody<{ items?: { id: number; order: number }[] }>(event)
  const items = Array.isArray(body?.items) ? body.items : []
  if (!items.length) throw createError({ statusCode: 400, statusMessage: 'Items required' })

  const db = useDb()
  for (const item of items) {
    const id = Number(item?.id)
    if (!id) continue
    await db
      .update(layanan)
      .set({ order: Number(item.order) || 0, updatedAt: new Date().toISOString() })
      .where(eq(layanan.id, id))
  }
  return { ok: true }
})
