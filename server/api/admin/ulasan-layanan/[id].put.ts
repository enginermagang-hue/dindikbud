import { useDb } from '../../../utils/db'
import { layananUlasan } from '../../../db/schema'
import { eq } from 'drizzle-orm'

const ALLOWED = new Set(['pending', 'approved', 'rejected'])

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })

  const id = Number(getRouterParam(event, 'id'))
  if (!id) throw createError({ statusCode: 400, statusMessage: 'ID tidak valid' })

  const body = await readBody<any>(event)
  const status = String(body?.status ?? '')
  if (!ALLOWED.has(status)) throw createError({ statusCode: 400, statusMessage: 'Status tidak valid' })

  const db = useDb()
  const [row] = await db.update(layananUlasan).set({ status }).where(eq(layananUlasan.id, id)).returning()
  if (!row) throw createError({ statusCode: 404, statusMessage: 'Ulasan tidak ditemukan' })
  return row
})
