import { useDb } from '../../../utils/db'
import { galeriAlbums, galeriFotos } from '../../../db/schema'
import { eq } from 'drizzle-orm'
import { isPenulis, requireUser, sameBidang, userBidang } from '../../../utils/auth'
import { logActivity } from '../../../utils/activity-log'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)

  const id = Number(getRouterParam(event, 'id'))
  if (!id) throw createError({ statusCode: 400, statusMessage: 'Invalid id' })

  const db = useDb()
  if (isPenulis(user)) {
    const bidang = userBidang(user)
    const [existing] = await db.select({ bidang: galeriAlbums.bidang, createdBy: galeriAlbums.createdBy, status: galeriAlbums.status }).from(galeriAlbums).where(eq(galeriAlbums.id, id)).limit(1)
    if (!existing) throw createError({ statusCode: 404, statusMessage: 'Album not found' })
    if (!bidang || (existing.bidang && !sameBidang(existing.bidang, bidang) && existing.createdBy !== user.id)) {
      throw createError({ statusCode: 403, statusMessage: 'Forbidden' })
    }
    if (existing.status === 'aktif') {
      throw createError({ statusCode: 403, statusMessage: 'Album yang sudah tampil tidak dapat dihapus penulis' })
    }
  }
  const [albumTitle] = await db.select({ title: galeriAlbums.title }).from(galeriAlbums).where(eq(galeriAlbums.id, id)).limit(1)
  await db.transaction(async (tx) => {
    await tx.delete(galeriFotos).where(eq(galeriFotos.albumId, id))
    await tx.delete(galeriAlbums).where(eq(galeriAlbums.id, id))
  })

  await logActivity(event, {
    userId: user.id,
    userName: user.name,
    userRole: user.role,
    aksi: 'delete',
    modul: 'galeri',
    description: `Menghapus album "${albumTitle?.title ?? ''}" beserta fotonya (id ${id})`,
    entityType: 'galeri_album',
    entityId: id,
  })
  return { ok: true }
})
