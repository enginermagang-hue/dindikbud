import { useDb } from '../../utils/db'
import { faq } from '../../db/schema'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  const id = Number(getRouterParam(event, 'id'))
  if (!id) throw createError({ statusCode: 400, statusMessage: 'Invalid id' })
  const body = await readBody<any>(event)
  if (!body?.question || !body?.answer) {
    throw createError({ statusCode: 400, statusMessage: 'Pertanyaan dan jawaban wajib diisi' })
  }
  const db = useDb()
  const [row] = await db
    .update(faq)
    .set({
      question: body.question,
      answer: body.answer,
      category: body.category || 'Umum',
      tags: Array.isArray(body.tags) ? body.tags.join(',') : (body.tags ?? ''),
      active: body.active != null ? !!body.active : true,
      views: body.views != null ? Number(body.views) : 0,
      showHomepage: !!body.showHomepage,
      link: body.link || null,
      author: body.author || undefined,
      order: body.order != null ? Number(body.order) : 0,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(faq.id, id))
    .returning()
  if (!row) throw createError({ statusCode: 404, statusMessage: 'FAQ not found' })
  return row
})