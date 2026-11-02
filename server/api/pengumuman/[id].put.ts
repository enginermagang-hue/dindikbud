import { useDb } from '../../utils/db'
import { pengumuman, pengumumanLampiran } from '../../db/schema'
import { eq } from 'drizzle-orm'
import { normalizePengumumanBody } from '../../utils/pengumuman'
import { logActivity } from '../../utils/activity-log'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  const id = Number(getRouterParam(event, 'id'))
  if (!id) throw createError({ statusCode: 400, statusMessage: 'Invalid id' })
  const body = await readBody<any>(event)
  if (!body?.title || !body?.content) {
    throw createError({ statusCode: 400, statusMessage: 'Judul dan konten wajib diisi' })
  }
  const db = useDb()
  const [existing] = await db.select().from(pengumuman).where(eq(pengumuman.id, id)).limit(1)
  if (!existing) throw createError({ statusCode: 404, statusMessage: 'Pengumuman not found' })

  const data = normalizePengumumanBody(body, existing)
  const [row] = await db
    .update(pengumuman)
    .set({ ...data, updatedAt: new Date().toISOString() })
    .where(eq(pengumuman.id, id))
    .returning()
  if (!row) throw createError({ statusCode: 404, statusMessage: 'Pengumuman not found' })

  if (Array.isArray(body.attachments)) {
    await db.delete(pengumumanLampiran).where(eq(pengumumanLampiran.pengumumanId, id))
    if (body.attachments.length) {
      await db.insert(pengumumanLampiran).values(
        body.attachments.map((a: any) => ({
          pengumumanId: id,
          fileId: a.fileId,
          name: a.name || null,
          size: a.size ? Number(a.size) : null,
          mimeType: a.mimeType || null,
        }))
      )
    }
  }

  await logActivity(event, {
    userId: session.user.id,
    userName: session.user.name,
    userRole: session.user.role,
    aksi: row.status === 'Aktif' ? 'publish' : 'update',
    modul: 'pengumuman',
    description: `Memperbarui pengumuman "${row.title}"`,
    entityType: 'pengumuman',
    entityId: id,
  })
  return row
})
