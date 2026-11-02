import { useDb } from '../../utils/db'
import { pengumuman, pengumumanLampiran } from '../../db/schema'
import { normalizePengumumanBody } from '../../utils/pengumuman'
import { logActivity } from '../../utils/activity-log'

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

  await logActivity(event, {
    userId: session.user.id,
    userName: session.user.name,
    userRole: session.user.role,
    aksi: row.status === 'Aktif' ? 'publish' : 'create',
    modul: 'pengumuman',
    description: `${row.status === 'Aktif' ? 'Menerbitkan' : 'Membuat'} pengumuman "${row.title}"`,
    entityType: 'pengumuman',
    entityId: row.id,
  })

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
