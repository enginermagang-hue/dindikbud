import { useDb } from '../../utils/db'
import { settings } from '../../db/schema'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  const body = await readBody<any>(event)
  if (!body || typeof body !== 'object') throw createError({ statusCode: 400, statusMessage: 'Invalid body' })

  const db = useDb()
  const updated: string[] = []
  for (const [key, value] of Object.entries(body)) {
    if (!key) continue
    const val = typeof value === 'string' ? value : JSON.stringify(value)
    const existing = await db.select({ id: settings.id }).from(settings).where(eq(settings.key, key)).limit(1)
    if (existing.length) {
      await db.update(settings).set({ value: val, updatedAt: new Date().toISOString() }).where(eq(settings.key, key))
    } else {
      await db.insert(settings).values({ key, value: val })
    }
    updated.push(key)
  }
  return { ok: true, updated }
})
