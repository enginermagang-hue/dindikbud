import { useDb } from '../../utils/db'
import { galeriFotos, galeriAlbums } from '../../db/schema'
import { eq } from 'drizzle-orm'
import { isPenulis, requireUser, sameBidang, userBidang } from '../../utils/auth'
import { logActivity } from '../../utils/activity-log'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const penulis = isPenulis(user)
  const bidang = userBidang(user)
  if (penulis && !bidang) {
    throw createError({ statusCode: 403, statusMessage: 'Akun penulis belum memiliki bidang' })
  }

  const body = await readBody<any>(event)
  const input = Array.isArray(body) ? body : Array.isArray(body?.photos) ? body.photos : [body]
  const items = input.filter((p: any) => p?.driveFileId || p?.fileId)

  if (!items.length) {
    throw createError({ statusCode: 400, statusMessage: 'driveFileId required' })
  }
  if (items.length > 50) {
    throw createError({ statusCode: 400, statusMessage: 'Maksimal 50 foto per unggahan' })
  }

  const db = useDb()
  const values = []
  for (const item of items) {
    let albumId = item.albumId ? Number(item.albumId) : null
    if (albumId) {
      const [album] = await db
        .select({ id: galeriAlbums.id, bidang: galeriAlbums.bidang })
        .from(galeriAlbums)
        .where(eq(galeriAlbums.id, albumId))
        .limit(1)
      if (!album) albumId = null
      else if (penulis && album.bidang && !sameBidang(album.bidang, bidang)) {
        throw createError({ statusCode: 403, statusMessage: 'Album bukan bidang Anda' })
      }
    }
    values.push({
      albumId,
      driveFileId: String(item.driveFileId || item.fileId),
      title: item.title ? String(item.title).trim() : null,
      caption: item.caption ? String(item.caption).trim() : null,
      description: item.description ? String(item.description).trim() : null,
      altText: item.altText ? String(item.altText).trim() : null,
      photographer: item.photographer ? String(item.photographer).trim() : null,
      photoDate: item.photoDate ? String(item.photoDate).trim() : null,
      tags: Array.isArray(item.tags) ? item.tags.join(',') : (item.tags ? String(item.tags) : null),
      views: 0,
      status: penulis ? 'pending' : (item.status || 'aktif'),
      bidang: penulis ? bidang : (item.bidang?.trim() || null),
      createdBy: user.id,
      showInGallery: penulis ? false : (item.showInGallery != null ? !!item.showInGallery : true),
      showInSlider: penulis ? false : !!item.showInSlider,
      isCover: !!item.isCover,
      slug: item.slug ? String(item.slug).trim() : null,
      size: item.size != null ? Number(item.size) : null,
      mimeType: item.mimeType ? String(item.mimeType) : null,
      updatedAt: new Date().toISOString(),
    })
  }

  const rows = await db.insert(galeriFotos).values(values).returning()
  await logActivity(event, {
    userId: user.id,
    userName: user.name,
    userRole: user.role,
    aksi: 'create',
    modul: 'galeri',
    description: `Mengunggah ${rows.length} foto${rows[0]?.title ? ` ("${rows[0].title}")` : ''} ke galeri`,
    entityType: 'galeri_foto',
    entityId: rows[0]?.id ?? null,
  })
  return rows
})