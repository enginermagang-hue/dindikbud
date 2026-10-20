import { useDb } from '../../utils/db'
import { kategori } from '../../db/schema'
import { eq } from 'drizzle-orm'
import { slugify } from '../../utils/slug'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  const id = Number(getRouterParam(event, 'id'))
  if (!id) throw createError({ statusCode: 400, statusMessage: 'invalid id' })
  const body = await readBody<any>(event)
  if (!body?.nameId) throw createError({ statusCode: 400, statusMessage: 'nameId required' })
  const db = useDb()
  const slug = body.slug || slugify(body.nameId)
  const [row] = await db.update(kategori).set({
    nameId: body.nameId,
    nameEn: body.nameEn,
    slug,
    updatedAt: new Date().toISOString(),
  }).where(eq(kategori.id, id)).returning()
  if (!row) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  return row
})