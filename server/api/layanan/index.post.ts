import { useDb } from '../../utils/db'
import { layanan } from '../../db/schema'
import { layananValues, syncLampiran, uniqueSlug } from '../../utils/layanan'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })

  const body = await readBody<any>(event)
  if (!body?.title) throw createError({ statusCode: 400, statusMessage: 'Judul wajib diisi' })

  const db = useDb()
  const slug = await uniqueSlug(body.slug || body.title)
  const values = layananValues(body, slug)

  const [row] = await db.insert(layanan).values(values).returning()
  if (!row) throw createError({ statusCode: 500, statusMessage: 'Gagal membuat layanan' })

  if (Array.isArray(body.attachments) && body.attachments.length) {
    await syncLampiran(row.id, body.attachments)
  }

  return row
})
