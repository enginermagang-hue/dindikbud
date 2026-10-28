import { useDb } from '../../utils/db'
import { galeriFotos, galeriAlbums } from '../../db/schema'
import { eq, desc, and } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const albumId = query.albumId ? Number(query.albumId) : null
  const status = query.status ? String(query.status) : null
  const limit = Math.min(Number(query.limit) || 100, 500)
  const offset = Number(query.offset) || 0
  const db = useDb()

  const conditions = []
  if (albumId) conditions.push(eq(galeriFotos.albumId, albumId))
  if (status && status !== 'Semua') conditions.push(eq(galeriFotos.status, status))

  let q = db
    .select({
      id: galeriFotos.id,
      albumId: galeriFotos.albumId,
      driveFileId: galeriFotos.driveFileId,
      title: galeriFotos.title,
      caption: galeriFotos.caption,
      description: galeriFotos.description,
      altText: galeriFotos.altText,
      photographer: galeriFotos.photographer,
      photoDate: galeriFotos.photoDate,
      tags: galeriFotos.tags,
      views: galeriFotos.views,
      status: galeriFotos.status,
      showInGallery: galeriFotos.showInGallery,
      showInSlider: galeriFotos.showInSlider,
      isCover: galeriFotos.isCover,
      slug: galeriFotos.slug,
      size: galeriFotos.size,
      mimeType: galeriFotos.mimeType,
      createdAt: galeriFotos.createdAt,
      updatedAt: galeriFotos.updatedAt,
      albumTitle: galeriAlbums.title,
    })
    .from(galeriFotos)
    .leftJoin(galeriAlbums, eq(galeriFotos.albumId, galeriAlbums.id))
    .orderBy(desc(galeriFotos.createdAt))
    .limit(limit)
    .offset(offset)

  if (conditions.length) {
    q = q.where(and(...conditions)) as any
  }

  return await q
})