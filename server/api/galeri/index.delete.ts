import { useDb } from '../../utils/db'
import { galeriFotos } from '../../db/schema'
import { inArray } from 'drizzle-orm'
import { isPenulis, requireUser, userBidang } from '../../utils/auth'
import { logActivity } from '../../utils/activity-log'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)

  const query = getQuery(event)
  const ids = String(query.ids || '')
    .split(',')
    .map((v) => Number(v))
    .filter((v) => Number.isInteger(v) && v > 0)

  if (!ids.length) throw createError({ statusCode: 400, statusMessage: 'ids required' })

  const db = useDb()
  if (isPenulis(user)) {
    const bidang = userBidang(user)
    if (!bidang) throw createError({ statusCode: 403, statusMessage: 'Forbidden' })
    const rows = await db.select({ id: galeriFotos.id, bidang: galeriFotos.bidang, createdBy: galeriFotos.createdBy, status: galeriFotos.status }).from(galeriFotos).where(inArray(galeriFotos.id, ids))
    for (const r of rows) {
      const own = r.createdBy === user.id
      const same = (r.bidang ?? '').toString().trim().toLowerCase() === bidang.toLowerCase()
      if ((!r.bidang && !own) || (r.bidang && !same && !own)) {
        throw createError({ statusCode: 403, statusMessage: 'Forbidden' })
      }
      if (r.status === 'aktif') {
        throw createError({ statusCode: 403, statusMessage: 'Foto yang sudah tampil tidak dapat dihapus penulis' })
      }
    }
  }
  await db.delete(galeriFotos).where(inArray(galeriFotos.id, ids))
  await logActivity(event, {
    userId: user.id,
    userName: user.name,
    userRole: user.role,
    aksi: 'delete',
    modul: 'galeri',
    description: `Menghapus ${ids.length} foto dari galeri (id: ${ids.slice(0, 10).join(', ')}${ids.length > 10 ? ', ...' : ''})`,
    entityType: 'galeri_foto',
  })
  return { ok: true, deleted: ids.length }
})
