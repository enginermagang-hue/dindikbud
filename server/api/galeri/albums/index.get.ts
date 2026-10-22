import { useDb } from '../../../utils/db'
import { galeriAlbums, galeriFotos } from '../../../db/schema'
import { desc, eq, sql, asc } from 'drizzle-orm'

export default defineEventHandler(async () => {
  const db = useDb()

  const albums = await db.select().from(galeriAlbums).orderBy(desc(galeriAlbums.createdAt))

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

  return albums.map((a) => ({
    ...a,
    photoCount: countMap.get(a.id) || 0,
    coverImageId: a.coverImageId || firstMap.get(a.id) || null,
  }))
})
