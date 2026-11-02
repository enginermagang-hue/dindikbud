import { useDb } from '../../utils/db'
import { galeriFotos } from '../../db/schema'
import { eq } from 'drizzle-orm'
import { isPenulis, requireUser, sameBidang, userBidang } from '../../utils/auth'
import { logActivity } from '../../utils/activity-log'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)

  const id = Number(getRouterParam(event, 'id'))
  if (!id) throw createError({ statusCode: 400, statusMessage: 'Invalid id' })

  const db = useDb()
  if (isPenulis(user)) {
    const bidang = userBidang(user)
    const [existing] = await db.select({ bidang: galeriFotos.bidang, createdBy: galeriFotos.createdBy, status: galeriFotos.status }).from(galeriFotos).where(eq(galeriFotos.id, id)).limit(1)
    if (!existing) throw createError({ statusCode: 404, statusMessage: 'Foto not found' })
    if (!bidang || (existing.bidang && !sameBidang(existing.bidang, bidang) && existing.createdBy !== user.id)) {
      throw createError({ statusCode: 403, statusMessage: 'Forbidden' })
    }
    if (existing.status === 'aktif') {
      throw createError({ statusCode: 403, statusMessage: 'Foto yang sudah tampil tidak dapat dihapus penulis' })
    }
  }
  await db.delete(galeriFotos).where(eq(galeriFotos.id, id))
  await logActivity(event, {
    userId: user.id,
    userName: user.name,
    userRole: user.role,
    aksi: 'delete',
    modul: 'galeri',
    description: `Menghapus foto (id ${id})`,
    entityType: 'galeri_foto',
    entityId: id,
  })
  return { ok: true }
})
