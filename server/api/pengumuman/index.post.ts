import { useDb } from '../../utils/db'
import { pengumuman, pengumumanLampiran } from '../../db/schema'
import { normalizePengumumanBody } from '../../utils/pengumuman'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  const body = await readBody<any>(event)
  if (!body?.title || !body?.content) {
    throw createError({ statusCode: 400, statusMessage: 'Judul dan konten wajib diisi' })
  }
  const db = useDb()
  const data = normalizePengumumanBody(body)
  const [row] = await db.insert(pengumuman).values(data).returning()
  if (!row) throw createError({ statusCode: 500, statusMessage: 'Gagal membuat pengumuman' })

  const attachments: any[] = Array.isArray(body.attachments) ? body.attachments : []
  if (attachments.length) {
    await db.insert(pengumumanLampiran).values(
      attachments.map((a) => ({
        pengumumanId: row.id,
        fileId: a.fileId,
        name: a.name || null,
        size: a.size ? Number(a.size) : null,
        mimeType: a.mimeType || null,
      }))
    )
  }

  return row
})
