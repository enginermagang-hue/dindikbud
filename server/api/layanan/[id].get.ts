import { useDb } from '../../utils/db'
import { layanan, layananLampiran } from '../../db/schema'
import { eq } from 'drizzle-orm'
import { parseLayananMeta, readProcedure } from '../../utils/layanan'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  if (!id) throw createError({ statusCode: 400, statusMessage: 'Invalid id' })
  const db = useDb()

  const [row] = await db.select().from(layanan).where(eq(layanan.id, id)).limit(1)
  if (!row) throw createError({ statusCode: 404, statusMessage: 'Layanan not found' })

  if (row.status !== 'published') {
    const session = await getUserSession(event)
    if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  }

  const attachments = await db
    .select({
      id: layananLampiran.id,
      fileId: layananLampiran.fileId,
      name: layananLampiran.name,
      size: layananLampiran.size,
      mimeType: layananLampiran.mimeType,
    })
    .from(layananLampiran)
    .where(eq(layananLampiran.layananId, id))

  return { ...row, meta: parseLayananMeta(row.meta), procedure: readProcedure(row.procedure), attachments }
})
