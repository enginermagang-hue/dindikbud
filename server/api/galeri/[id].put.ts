import { useDb } from '../../utils/db'
import { galeriFotos } from '../../db/schema'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })

  const id = Number(getRouterParam(event, 'id'))
  if (!id) throw createError({ statusCode: 400, statusMessage: 'Invalid id' })

  const body = await readBody<any>(event)
  const db = useDb()
  const [existing] = await db
    .select({ id: galeriFotos.id })
    .from(galeriFotos)
    .where(eq(galeriFotos.id, id))
    .limit(1)
  if (!existing) throw createError({ statusCode: 404, statusMessage: 'Foto not found' })

  const patch: any = {}
  if (body?.caption !== undefined) patch.caption = body.caption ? String(body.caption).trim() : null
  if (body?.albumId !== undefined) patch.albumId = body.albumId ? Number(body.albumId) : null

  if (!Object.keys(patch).length) {
    throw createError({ statusCode: 400, statusMessage: 'No fields to update' })
  }

  const [row] = await db.update(galeriFotos).set(patch).where(eq(galeriFotos.id, id)).returning()
  return row
})
