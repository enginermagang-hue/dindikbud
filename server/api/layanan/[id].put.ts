import { useDb } from '../../utils/db'
import { layanan } from '../../db/schema'
import { eq } from 'drizzle-orm'
import { layananValues, syncLampiran, uniqueSlug } from '../../utils/layanan'
import { logActivity } from '../../utils/activity-log'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })

  const id = Number(getRouterParam(event, 'id'))
  if (!id) throw createError({ statusCode: 400, statusMessage: 'Invalid id' })

  const body = await readBody<any>(event)
  if (!body?.title) throw createError({ statusCode: 400, statusMessage: 'Judul wajib diisi' })

  const db = useDb()
  const [current] = await db.select({ slug: layanan.slug }).from(layanan).where(eq(layanan.id, id)).limit(1)
  if (!current) throw createError({ statusCode: 404, statusMessage: 'Layanan not found' })

  const desiredSlug = body.slug ? String(body.slug) : current.slug
  const slug = desiredSlug === current.slug ? current.slug : await uniqueSlug(desiredSlug, id)
  const values = layananValues(body, slug)

  const [row] = await db
    .update(layanan)
    .set({ ...values, updatedAt: new Date().toISOString() })
    .where(eq(layanan.id, id))
    .returning()
  if (!row) throw createError({ statusCode: 404, statusMessage: 'Layanan not found' })

  if (Array.isArray(body.attachments)) {
    await syncLampiran(id, body.attachments)
  }

  await logActivity(event, {
    userId: session.user.id,
    userName: session.user.name,
    userRole: session.user.role,
    aksi: 'update',
    modul: 'layanan',
    description: `Memperbarui layanan "${row.title}" (id ${id})`,
    entityType: 'layanan',
    entityId: id,
  })
  return row
})
