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
  if (!body?.name) throw createError({ statusCode: 400, statusMessage: 'name required' })
  const db = useDb()
  const slug = body.slug || slugify(body.name)
  const [row] = await db.update(kategori).set({
    name: body.name,
    slug,
    description: body.description || null,
    color: body.color || '#2563eb',
    icon: body.icon || 'tag',
    order: body.order != null ? Number(body.order) : 0,
    status: body.status || 'Aktif',
    headerImageId: body.headerImageId || null,
    updatedAt: new Date().toISOString(),
  }).where(eq(kategori.id, id)).returning()
  if (!row) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  return row
})