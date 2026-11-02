import { useDb } from '../../utils/db'
import { agenda } from '../../db/schema'
import { logActivity } from '../../utils/activity-log'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  const body = await readBody<any>(event)
  if (!body?.title || !body?.startAt) {
    throw createError({ statusCode: 400, statusMessage: 'Judul dan tanggal mulai wajib diisi' })
  }
  const db = useDb()
  const [row] = await db
    .insert(agenda)
    .values({
      title: body.title,
      description: body.description || null,
      location: body.location || null,
      startAt: body.startAt,
      endAt: body.endAt || null,
      category: body.category || null,
      status: body.status || 'terjadwal',
      priority: body.priority || 'biasa',
      organizer: body.organizer || null,
      participants: body.participants != null ? Number(body.participants) : null,
      color: body.color || null,
      reminder: body.reminder || null,
      timezone: body.timezone || 'WITA',
      linkOnline: body.linkOnline || null,
      mapsLink: body.mapsLink || null,
      attachmentDriveId: body.attachmentDriveId || null,
      budget: body.budget || null,
      showInSlider: !!body.showInSlider,
      showInPublic: body.showInPublic != null ? !!body.showInPublic : true,
      checklist: Array.isArray(body.checklist) ? body.checklist.join(',') : (body.checklist || null),
    })
    .returning()
  if (!row) throw createError({ statusCode: 500, statusMessage: 'Gagal membuat agenda' })

  await logActivity(event, {
    userId: session.user.id,
    userName: session.user.name,
    userRole: session.user.role,
    aksi: 'create',
    modul: 'agenda',
    description: `Membuat agenda "${row.title}"`,
    entityType: 'agenda',
    entityId: row.id,
  })
  return row
})