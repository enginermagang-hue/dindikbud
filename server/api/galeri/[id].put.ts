import { useDb } from '../../utils/db'
import { galeriFotos } from '../../db/schema'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })

  const id = Number(getRouterParam(event, 'id'))
  if (!id) throw createError({ statusCode: 400, statusMessage: 'Invalid id' })

  const body = await readBody<any>(event)
  const db = useDb()
  const [existing] = await db
    .select({ id: galeriFotos.id })
    .from(galeriFotos)
    .where(eq(galeriFotos.id, id))
    .limit(1)
  if (!existing) throw createError({ statusCode: 404, statusMessage: 'Foto not found' })

  const patch: any = {}
  if (body?.caption !== undefined) patch.caption = body.caption ? String(body.caption).trim() : null
  if (body?.albumId !== undefined) patch.albumId = body.albumId ? Number(body.albumId) : null
  if (body?.title !== undefined) patch.title = body.title ? String(body.title).trim() : null
  if (body?.description !== undefined) patch.description = body.description ? String(body.description).trim() : null
  if (body?.altText !== undefined) patch.altText = body.altText ? String(body.altText).trim() : null
  if (body?.photographer !== undefined) patch.photographer = body.photographer ? String(body.photographer).trim() : null
  if (body?.photoDate !== undefined) patch.photoDate = body.photoDate ? String(body.photoDate).trim() : null
  if (body?.tags !== undefined) patch.tags = Array.isArray(body.tags) ? body.tags.join(',') : (body.tags ? String(body.tags) : null)
  if (body?.status !== undefined) patch.status = body.status || 'aktif'
  if (body?.showInGallery !== undefined) patch.showInGallery = !!body.showInGallery
  if (body?.showInSlider !== undefined) patch.showInSlider = !!body.showInSlider
  if (body?.isCover !== undefined) patch.isCover = !!body.isCover
  if (body?.slug !== undefined) patch.slug = body.slug ? String(body.slug).trim() : null
  patch.updatedAt = new Date().toISOString()

  const [row] = await db.update(galeriFotos).set(patch).where(eq(galeriFotos.id, id)).returning()
  return row
})