import { useDb } from '../../utils/db'
import { galeriFotos, galeriAlbums } from '../../db/schema'
import { eq, desc, and } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const albumId = query.albumId ? Number(query.albumId) : null
  const limit = Math.min(Number(query.limit) || 60, 200)
  const offset = Number(query.offset) || 0
  const db = useDb()

  const conditions = []
  if (albumId) conditions.push(eq(galeriFotos.albumId, albumId))

  let q = db
    .select({
      id: galeriFotos.id,
      albumId: galeriFotos.albumId,
      driveFileId: galeriFotos.driveFileId,
      caption: galeriFotos.caption,
      createdAt: galeriFotos.createdAt,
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
