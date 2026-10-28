import { useDb } from '../../utils/db'
import { galeriFotos, galeriAlbums } from '../../db/schema'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })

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
        .select({ id: galeriAlbums.id })
        .from(galeriAlbums)
        .where(eq(galeriAlbums.id, albumId))
        .limit(1)
      if (!album) albumId = null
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
      status: item.status || 'aktif',
      showInGallery: item.showInGallery != null ? !!item.showInGallery : true,
      showInSlider: !!item.showInSlider,
      isCover: !!item.isCover,
      slug: item.slug ? String(item.slug).trim() : null,
      size: item.size != null ? Number(item.size) : null,
      mimeType: item.mimeType ? String(item.mimeType) : null,
      updatedAt: new Date().toISOString(),
    })
  }

  const rows = await db.insert(galeriFotos).values(values).returning()
  return rows
})