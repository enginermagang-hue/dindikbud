import { useDb } from '../../utils/db'
import { pengumuman, pengumumanLampiran } from '../../db/schema'
import { eq } from 'drizzle-orm'
import { pengumumanStatus } from '../../utils/pengumuman-status'
import { applyTranslations, resolveContentLocale } from '../../utils/i18n-content'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  if (!id) throw createError({ statusCode: 400, statusMessage: 'Invalid id' })
  const db = useDb()
  const [row] = await db.select().from(pengumuman).where(eq(pengumuman.id, id)).limit(1)
  if (!row) throw createError({ statusCode: 404, statusMessage: 'Pengumuman not found' })

  const effStatus = pengumumanStatus(row)
  const publicOnly = effStatus === 'Aktif'
  if (!publicOnly) {
    const session = await getUserSession(event)
    if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  }

  const attachments = await db
    .select({
      id: pengumumanLampiran.id,
      fileId: pengumumanLampiran.fileId,
      name: pengumumanLampiran.name,
      size: pengumumanLampiran.size,
      mimeType: pengumumanLampiran.mimeType,
    })
    .from(pengumumanLampiran)
    .where(eq(pengumumanLampiran.pengumumanId, id))
  const [localized] = await applyTranslations([row], 'pengumuman', resolveContentLocale(event))
  return { ...localized, effStatus, attachments }
})
