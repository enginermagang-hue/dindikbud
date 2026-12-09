import { useDb } from '../../utils/db'
import { galeriFotos, galeriAlbums } from '../../db/schema'
import { eq, desc, and, or, like } from 'drizzle-orm'
import { applyAlbumTranslations, applyTranslations, resolveContentLocale } from '../../utils/i18n-content'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const session = await getUserSession(event).catch(() => null)
  const user = (session as any)?.user
  const penulis = !!user && user.role === 'penulis'
  const userBidang = (user?.bidang ?? '').toString().trim()
  const albumId = query.albumId ? Number(query.albumId) : null
  const status = query.status ? String(query.status) : null
  const keyword = query.q ? String(query.q).trim() : ''
  const limit = Math.min(Number(query.limit) || 100, 500)
  const offset = Number(query.offset) || 0
  const db = useDb()

  const conditions = []
  if (albumId) conditions.push(eq(galeriFotos.albumId, albumId))
  if (status && status !== 'Semua') conditions.push(eq(galeriFotos.status, status))
  if (penulis) {
    if (!userBidang) return []
    conditions.push(or(eq(galeriFotos.bidang, userBidang), eq(galeriFotos.createdBy, user.id)))
  } else if (!user) {
    if (!status || status === 'Semua') conditions.push(and(eq(galeriFotos.status, 'aktif'), eq(galeriFotos.showInGallery, true)))
  }
  if (keyword) {
    const pattern = `%${keyword}%`
    conditions.push(
      or(
        like(galeriFotos.title, pattern),
        like(galeriFotos.caption, pattern),
        like(galeriFotos.description, pattern),
        like(galeriFotos.tags, pattern),
        like(galeriFotos.photographer, pattern),
        like(galeriAlbums.title, pattern),
      )!,
    )
  }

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
      bidang: galeriFotos.bidang,
      createdBy: galeriFotos.createdBy,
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

  const locale = resolveContentLocale(event)
  const rows = await q
  return applyAlbumTranslations(await applyTranslations(rows, 'galeri_fotos', locale), locale)
})