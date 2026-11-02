import { useDb } from '../../../utils/db'
import { ajuanLayanan } from '../../../db/schema'
import { eq } from 'drizzle-orm'
import { logActivity } from '../../../utils/activity-log'

const ALLOWED = new Set(['baru', 'diproses', 'selesai', 'ditolak'])

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })

  const id = Number(getRouterParam(event, 'id'))
  if (!id) throw createError({ statusCode: 400, statusMessage: 'ID tidak valid' })

  const body = await readBody<any>(event)
  const patch: Record<string, any> = { updatedAt: new Date().toISOString() }

  if (body?.status !== undefined) {
    const status = String(body.status)
    if (!ALLOWED.has(status)) throw createError({ statusCode: 400, statusMessage: 'Status tidak valid' })
    patch.status = status
  }
  if (body?.note !== undefined) patch.note = body.note ? String(body.note) : null

  const db = useDb()
  const [row] = await db.update(ajuanLayanan).set(patch).where(eq(ajuanLayanan.id, id)).returning()
  if (!row) throw createError({ statusCode: 404, statusMessage: 'Permohonan tidak ditemukan' })

  if (body?.status !== undefined) {
    await logActivity(event, {
      userId: session.user.id,
      userName: session.user.name,
      userRole: session.user.role,
      aksi: 'update',
      modul: 'layanan',
      description: `Mengubah ajuan layanan "${row.ticketNo}" menjadi "${row.status}"`,
      entityType: 'ajuan_layanan',
      entityId: row.id,
    })
  }
  return row
})
