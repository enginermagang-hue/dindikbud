import { useDb } from '../../../utils/db'
import { layanan, layananLampiran } from '../../../db/schema'
import { eq } from 'drizzle-orm'
import { readProcedure } from '../../../utils/layanan'

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')
  if (!slug) throw createError({ statusCode: 400, statusMessage: 'Slug required' })

  const db = useDb()
  const [row] = await db.select().from(layanan).where(eq(layanan.slug, slug)).limit(1)
  if (!row) throw createError({ statusCode: 404, statusMessage: 'Layanan not found' })

  if (row.status !== 'published') {
    const session = await getUserSession(event)
    if (!session?.user) throw createError({ statusCode: 404, statusMessage: 'Layanan not found' })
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
    .where(eq(layananLampiran.layananId, row.id))

  return { ...row, procedure: readProcedure(row.procedure), attachments }
})
