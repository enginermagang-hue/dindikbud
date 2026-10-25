import { useDb } from '../../utils/db'
import { faq } from '../../db/schema'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  const body = await readBody<any>(event)
  if (!body?.question || !body?.answer) {
    throw createError({ statusCode: 400, statusMessage: 'Pertanyaan dan jawaban wajib diisi' })
  }
  const db = useDb()
  const [row] = await db
    .insert(faq)
    .values({
      question: body.question,
      answer: body.answer,
      order: body.order != null ? Number(body.order) : 0,
    })
    .returning()
  if (!row) throw createError({ statusCode: 500, statusMessage: 'Gagal membuat FAQ' })
  return row
})
