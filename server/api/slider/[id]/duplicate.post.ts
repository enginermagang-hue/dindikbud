import { useDb } from '../../../utils/db'
import { slider } from '../../../db/schema'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  const id = Number(getRouterParam(event, 'id'))
  if (!id) throw createError({ statusCode: 400, statusMessage: 'ID tidak valid' })
  const db = useDb()
  const [src] = await db.select().from(slider).where(eq(slider.id, id)).limit(1)
  if (!src) throw createError({ statusCode: 404, statusMessage: 'Slider tidak ditemukan' })
  const now = new Date().toISOString()
  const [row] = await db.insert(slider).values({
    title: src.title + ' (Copy)',
    description: src.description,
    imageId: src.imageId,
    altText: src.altText,
    overlay: src.overlay,
    animationType: src.animationType,
    animationDuration: src.animationDuration,
    textPosition: src.textPosition,
    linkUrl: src.linkUrl,
    linkNewTab: src.linkNewTab,
    buttonText: src.buttonText,
    order: src.order + 1,
    active: false,
    clicks: 0,
    scheduleAlways: src.scheduleAlways,
    scheduleStart: src.scheduleStart,
    scheduleEnd: src.scheduleEnd,
    createdAt: now,
    updatedAt: now,
  }).returning()
  return row
})