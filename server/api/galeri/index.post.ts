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
      caption: item.caption ? String(item.caption).trim() : null,
    })
  }

  const rows = await db.insert(galeriFotos).values(values).returning()
  return rows
})
