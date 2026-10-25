import { useDb } from '../../utils/db'
import { faq } from '../../db/schema'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  if (!id) throw createError({ statusCode: 400, statusMessage: 'Invalid id' })
  const db = useDb()
  const [row] = await db.select().from(faq).where(eq(faq.id, id)).limit(1)
  if (!row) throw createError({ statusCode: 404, statusMessage: 'FAQ not found' })
  return row
})
