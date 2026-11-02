import { useDb } from '../../../utils/db'
import { galeriAlbums } from '../../../db/schema'
import { eq } from 'drizzle-orm'
import { isPenulis, requireUser, sameBidang, userBidang } from '../../../utils/auth'
import { logActivity } from '../../../utils/activity-log'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const penulis = isPenulis(user)
  const bidang = userBidang(user)

  const id = Number(getRouterParam(event, 'id'))
  if (!id) throw createError({ statusCode: 400, statusMessage: 'Invalid id' })

  const body = await readBody<any>(event)
  const title = body?.title ? String(body.title).trim() : ''
  if (!title) throw createError({ statusCode: 400, statusMessage: 'title required' })

  const db = useDb()
  if (penulis) {
    const [existing] = await db.select({ bidang: galeriAlbums.bidang, createdBy: galeriAlbums.createdBy }).from(galeriAlbums).where(eq(galeriAlbums.id, id)).limit(1)
    if (!existing) throw createError({ statusCode: 404, statusMessage: 'Album not found' })
    if (!bidang || (existing.bidang && !sameBidang(existing.bidang, bidang) && existing.createdBy !== user.id)) {
      throw createError({ statusCode: 403, statusMessage: 'Forbidden' })
    }
    if (body?.status !== undefined && body.status !== 'pending') {
      throw createError({ statusCode: 403, statusMessage: 'Penulis tidak dapat mengubah status' })
    }
    if (body?.bidang !== undefined) throw createError({ statusCode: 403, statusMessage: 'Forbidden' })
  }
  const [row] = await db
    .update(galeriAlbums)
    .set({
      title,
      description: body.description ? String(body.description).trim() : null,
      coverImageId: body.coverImageId ? String(body.coverImageId) : null,
      status: penulis ? 'pending' : (body.status || 'aktif'),
      updatedAt: new Date().toISOString(),
    })
    .where(eq(galeriAlbums.id, id))
    .returning()

  if (!row) throw createError({ statusCode: 404, statusMessage: 'Album not found' })

  await logActivity(event, {
    userId: user.id,
    userName: user.name,
    userRole: user.role,
    aksi: 'update',
    modul: 'galeri',
    description: `Memperbarui album "${row.title}" (id ${id})`,
    entityType: 'galeri_album',
    entityId: id,
  })
  return row
})
