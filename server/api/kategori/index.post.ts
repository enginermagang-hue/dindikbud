import { useDb } from '../../utils/db'
import { kategori } from '../../db/schema'
import { slugify } from '../../utils/slug'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  const body = await readBody<any>(event)
  if (!body?.name) throw createError({ statusCode: 400, statusMessage: 'name required' })
  const db = useDb()
  const slug = body.slug || slugify(body.name)
  const [row] = await db.insert(kategori).values({
    name: body.name,
    slug,
  }).returning()
  return row
})
