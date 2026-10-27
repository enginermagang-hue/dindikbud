import { useDb } from '../../utils/db'
import { slider } from '../../db/schema'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  const id = Number(getRouterParam(event, 'id'))
  if (!id) throw createError({ statusCode: 400, statusMessage: 'ID tidak valid' })
  const db = useDb()
  const [row] = await db.select().from(slider).where(eq(slider.id, id)).limit(1)
  if (!row) throw createError({ statusCode: 404, statusMessage: 'Slider tidak ditemukan' })
  return { ...row, animationType: row.animationType || 'fade', animationDuration: row.animationDuration || 600 }
})