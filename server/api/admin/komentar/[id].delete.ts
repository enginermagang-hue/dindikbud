import { useDb } from '../../../utils/db'
import { komentar } from '../../../db/schema'
import { eq, inArray } from 'drizzle-orm'
import { z } from 'zod'

const schema = z.object({
  ids: z.array(z.number().int()).min(1, 'Pilih minimal 1 komentar'),
})

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })

  const body = await readValidatedBody(event, schema.parse)
  const db = useDb()

  // Delete komentar + reply (cascade via schema onDelete)
  await db.delete(komentar).where(inArray(komentar.id, body.ids))
  return { ok: true, deleted: body.ids.length }
})