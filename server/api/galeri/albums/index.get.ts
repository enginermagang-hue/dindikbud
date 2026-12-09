import { useDb } from '../../../utils/db'
import { galeriAlbums, galeriFotos } from '../../../db/schema'
import { desc, eq, sql, asc } from 'drizzle-orm'
import { applyTranslations, resolveContentLocale } from '../../../utils/i18n-content'

export default defineEventHandler(async (event) => {
  const db = useDb()
  const session = await getUserSession(event).catch(() => null)
  const user = (session as any)?.user
  const penulis = !!user && user.role === 'penulis'
  const userBidang = (user?.bidang ?? '').toString().trim()

  const albums = await db.select().from(galeriAlbums).orderBy(desc(galeriAlbums.createdAt))
  const visibleAlbums = penulis
    ? (!userBidang ? [] : albums.filter((a: any) => !a.bidang || a.bidang === userBidang || a.createdBy === user.id))
    : albums

  const counts = await db
    .select({
      albumId: galeriFotos.albumId,
      total: sql<number>`count(*)`,
    })
    .from(galeriFotos)
    .groupBy(galeriFotos.albumId)

  const countMap = new Map<number, number>()
  for (const c of counts) {
    if (c.albumId != null) countMap.set(c.albumId, Number(c.total))
  }

  const firstPhotos = await db
    .select({
      albumId: galeriFotos.albumId,
      driveFileId: galeriFotos.driveFileId,
      createdAt: galeriFotos.createdAt,
    })
    .from(galeriFotos)
    .where(sql`${galeriFotos.albumId} is not null`)
    .orderBy(asc(galeriFotos.createdAt))

  const firstMap = new Map<number, string>()
  for (const p of firstPhotos) {
    if (p.albumId != null && !firstMap.has(p.albumId)) firstMap.set(p.albumId, p.driveFileId)
  }

  const localized = await applyTranslations(visibleAlbums, 'galeri_albums', resolveContentLocale(event))
  return localized.map((a) => ({
    ...a,
    photoCount: countMap.get(a.id) || 0,
    coverImageId: a.coverImageId || firstMap.get(a.id) || null,
  }))
})
