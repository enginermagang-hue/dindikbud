import { useDb } from '../../utils/db'
import { berita, beritaLampiran, beritaGaleri, beritaKategori } from '../../db/schema'
import { eq } from 'drizzle-orm'
import { canPublish, isPenulis, requireUser, sameBidang, userBidang } from '../../utils/auth'
import { logActivity } from '../../utils/activity-log'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const id = Number(getRouterParam(event, 'id'))
  if (!id) throw createError({ statusCode: 400, statusMessage: 'Invalid id' })
  const db = useDb()
  if (isPenulis(user)) {
    const [existing] = await db.select({ authorId: berita.authorId, bidang: berita.bidang, status: berita.status }).from(berita).where(eq(berita.id, id)).limit(1)
    if (!existing) throw createError({ statusCode: 404, statusMessage: 'Berita not found' })
    const bidang = userBidang(user)
    if (!bidang || (existing.bidang && !sameBidang(existing.bidang, bidang) && existing.authorId !== user.id)) {
      throw createError({ statusCode: 403, statusMessage: 'Forbidden' })
    }
    if (existing.status === 'published' && !canPublish(user)) {
      throw createError({ statusCode: 403, statusMessage: 'Berita yang sudah publish tidak dapat dihapus penulis' })
    }
  }
  const [existingTitle] = await db.select({ title: berita.title }).from(berita).where(eq(berita.id, id)).limit(1)
  await db.delete(beritaLampiran).where(eq(beritaLampiran.beritaId, id))
  await db.delete(beritaGaleri).where(eq(beritaGaleri.beritaId, id))
  await db.delete(beritaKategori).where(eq(beritaKategori.beritaId, id))
  await db.delete(berita).where(eq(berita.id, id))
  await logActivity(event, {
    userId: user.id,
    userName: user.name,
    userRole: user.role,
    aksi: 'delete',
    modul: 'berita',
    description: `Menghapus berita "${existingTitle?.title ?? ''}" (id ${id})`,
    entityType: 'berita',
    entityId: id,
  })
  return { ok: true }
})