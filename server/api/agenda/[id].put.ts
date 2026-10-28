import { useDb } from '../../utils/db'
import { agenda } from '../../db/schema'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  const id = Number(getRouterParam(event, 'id'))
  if (!id) throw createError({ statusCode: 400, statusMessage: 'Invalid id' })
  const body = await readBody<any>(event)
  if (!body?.title || !body?.startAt) {
    throw createError({ statusCode: 400, statusMessage: 'Judul dan tanggal mulai wajib diisi' })
  }
  const db = useDb()
  const [row] = await db
    .update(agenda)
    .set({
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
      updatedAt: new Date().toISOString(),
    })
    .where(eq(agenda.id, id))
    .returning()
  if (!row) throw createError({ statusCode: 404, statusMessage: 'Agenda not found' })
  return row
})