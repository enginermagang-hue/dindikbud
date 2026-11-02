import { useDb } from '../../utils/db'
import { galeriAlbums, galeriFotos } from '../../db/schema'
import { eq } from 'drizzle-orm'
import { isPenulis, requireUser, sameBidang, userBidang } from '../../utils/auth'
import { logActivity } from '../../utils/activity-log'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const penulis = isPenulis(user)
  const bidang = userBidang(user)

  const id = Number(getRouterParam(event, 'id'))
  if (!id) throw createError({ statusCode: 400, statusMessage: 'Invalid id' })

  const body = await readBody<any>(event)
  const db = useDb()
  const [existing] = await db
    .select({ id: galeriFotos.id, bidang: galeriFotos.bidang, createdBy: galeriFotos.createdBy })
    .from(galeriFotos)
    .where(eq(galeriFotos.id, id))
    .limit(1)
  if (!existing) throw createError({ statusCode: 404, statusMessage: 'Foto not found' })
  if (penulis) {
    if (!bidang || (existing.bidang && !sameBidang(existing.bidang, bidang) && existing.createdBy !== user.id)) {
      throw createError({ statusCode: 403, statusMessage: 'Forbidden' })
    }
    if (body?.status !== undefined && body.status !== 'pending') {
      throw createError({ statusCode: 403, statusMessage: 'Penulis tidak dapat mengubah status' })
    }
    if (body?.showInGallery || body?.showInSlider) {
      throw createError({ statusCode: 403, statusMessage: 'Penulis tidak dapat menampilkan foto' })
    }
    if (body?.bidang !== undefined) {
      throw createError({ statusCode: 403, statusMessage: 'Forbidden' })
    }
  }
  if (body?.albumId && penulis) {
    const [album] = await db.select({ id: galeriAlbums.id, bidang: galeriAlbums.bidang }).from(galeriAlbums).where(eq(galeriAlbums.id, Number(body.albumId))).limit(1)
    if (!album) throw createError({ statusCode: 404, statusMessage: 'Album not found' })
    if (album.bidang && !sameBidang(album.bidang, bidang)) {
      throw createError({ statusCode: 403, statusMessage: 'Album bukan bidang Anda' })
    }
  }

  const patch: any = {}
  if (body?.caption !== undefined) patch.caption = body.caption ? String(body.caption).trim() : null
  if (body?.albumId !== undefined) patch.albumId = body.albumId ? Number(body.albumId) : null
  if (body?.title !== undefined) patch.title = body.title ? String(body.title).trim() : null
  if (body?.description !== undefined) patch.description = body.description ? String(body.description).trim() : null
  if (body?.altText !== undefined) patch.altText = body.altText ? String(body.altText).trim() : null
  if (body?.photographer !== undefined) patch.photographer = body.photographer ? String(body.photographer).trim() : null
  if (body?.photoDate !== undefined) patch.photoDate = body.photoDate ? String(body.photoDate).trim() : null
  if (body?.tags !== undefined) patch.tags = Array.isArray(body.tags) ? body.tags.join(',') : (body.tags ? String(body.tags) : null)
  if (body?.status !== undefined) patch.status = penulis ? 'pending' : (body.status || 'aktif')
  if (body?.showInGallery !== undefined) patch.showInGallery = penulis ? false : !!body.showInGallery
  if (body?.showInSlider !== undefined) patch.showInSlider = penulis ? false : !!body.showInSlider
  if (body?.isCover !== undefined) patch.isCover = !!body.isCover
  if (body?.slug !== undefined) patch.slug = body.slug ? String(body.slug).trim() : null
  patch.updatedAt = new Date().toISOString()

  const [row] = await db.update(galeriFotos).set(patch).where(eq(galeriFotos.id, id)).returning()
  if (!row) throw createError({ statusCode: 404, statusMessage: 'Foto not found' })
  await logActivity(event, {
    userId: user.id,
    userName: user.name,
    userRole: user.role,
    aksi: 'update',
    modul: 'galeri',
    description: `Memperbarui foto "${row.title ?? ''}" (id ${id})`,
    entityType: 'galeri_foto',
    entityId: id,
  })
  return row
})