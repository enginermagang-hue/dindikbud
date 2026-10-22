import { useDb } from '../../utils/db'
import { galeriFotos } from '../../db/schema'
import { inArray } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })

  const query = getQuery(event)
  const ids = String(query.ids || '')
    .split(',')
    .map((v) => Number(v))
    .filter((v) => Number.isInteger(v) && v > 0)

  if (!ids.length) throw createError({ statusCode: 400, statusMessage: 'ids required' })

  const db = useDb()
  await db.delete(galeriFotos).where(inArray(galeriFotos.id, ids))
  return { ok: true, deleted: ids.length }
})
