import { useDb } from '../../../utils/db'
import { galeriAlbums, galeriFotos } from '../../../db/schema'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })

  const id = Number(getRouterParam(event, 'id'))
  if (!id) throw createError({ statusCode: 400, statusMessage: 'Invalid id' })

  const db = useDb()
  await db.transaction(async (tx) => {
    await tx.delete(galeriFotos).where(eq(galeriFotos.albumId, id))
    await tx.delete(galeriAlbums).where(eq(galeriAlbums.id, id))
  })

  return { ok: true }
})
