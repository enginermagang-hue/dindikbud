import { useDb } from '../../../utils/db'
import { galeriAlbums } from '../../../db/schema'
import { isPenulis, requireUser, userBidang } from '../../../utils/auth'
import { logActivity } from '../../../utils/activity-log'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const penulis = isPenulis(user)
  const bidang = userBidang(user)
  if (penulis && !bidang) {
    throw createError({ statusCode: 403, statusMessage: 'Akun penulis belum memiliki bidang' })
  }

  const body = await readBody<any>(event)
  const title = body?.title ? String(body.title).trim() : ''
  if (!title) throw createError({ statusCode: 400, statusMessage: 'title required' })

  const db = useDb()
  const [row] = await db
    .insert(galeriAlbums)
    .values({
      title,
      description: body.description ? String(body.description).trim() : null,
      coverImageId: body.coverImageId ? String(body.coverImageId) : null,
      status: penulis ? 'pending' : (body.status || 'aktif'),
      bidang: penulis ? bidang : (body.bidang?.trim() || null),
      createdBy: user.id,
      updatedAt: new Date().toISOString(),
    })
    .returning()
  if (!row) throw createError({ statusCode: 500, statusMessage: 'Gagal membuat album' })

  await logActivity(event, {
    userId: user.id,
    userName: user.name,
    userRole: user.role,
    aksi: 'create',
    modul: 'galeri',
    description: `Membuat album "${row.title}"`,
    entityType: 'galeri_album',
    entityId: row.id,
  })
  return row
})
