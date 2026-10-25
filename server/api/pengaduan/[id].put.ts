import { useDb } from '../../utils/db'
import { pengaduan } from '../../db/schema'
import { eq } from 'drizzle-orm'

const STATUSES = ['baru', 'diproses', 'selesai', 'ditolak']

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401 })
  const id = Number(getRouterParam(event, 'id'))
  if (!id) throw createError({ statusCode: 400, statusMessage: 'Invalid id' })
  const body = await readBody<any>(event)
  if (!body?.status || !STATUSES.includes(body.status)) {
    throw createError({ statusCode: 400, statusMessage: 'Status invalid' })
  }
  const db = useDb()
  const [row] = await db
    .update(pengaduan)
    .set({
      status: body.status,
      response: body.response || null,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(pengaduan.id, id))
    .returning()
  if (!row) throw createError({ statusCode: 404, statusMessage: 'Pengaduan not found' })
  return row
})
