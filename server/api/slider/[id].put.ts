import { useDb } from '../../utils/db'
import { slider } from '../../db/schema'
import { eq } from 'drizzle-orm'

const VALID_POS = new Set(['left', 'center', 'right'])
const VALID_ANIM = new Set(['fade', 'slide', 'zoom', 'none'])
const VALID_BTN = new Set(['Lihat Selengkapnya', 'Baca Selengkapnya', 'Daftar Sekarang', 'Daftar', 'Lihat Detail', 'Ikuti Kegiatan'])

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  const id = Number(getRouterParam(event, 'id'))
  if (!id) throw createError({ statusCode: 400, statusMessage: 'ID tidak valid' })
  const body = await readBody<any>(event)
  if (!body?.title?.trim()) throw createError({ statusCode: 400, statusMessage: 'Judul wajib diisi' })

  const db = useDb()
  const [existing] = await db.select().from(slider).where(eq(slider.id, id)).limit(1)
  if (!existing) throw createError({ statusCode: 404, statusMessage: 'Slider tidak ditemukan' })

  const scheduleAlways = body.scheduleAlways !== undefined ? !!body.scheduleAlways : existing.scheduleAlways
  const values: any = {
    title: String(body.title).trim(),
    description: body.description !== undefined ? (body.description ? String(body.description) : null) : existing.description,
    imageId: body.imageId ? String(body.imageId) : existing.imageId,
    altText: body.altText !== undefined ? (body.altText ? String(body.altText) : null) : existing.altText,
    overlay: body.overlay !== undefined ? Math.max(0, Math.min(70, Number(body.overlay))) : existing.overlay,
    animationType: body.animationType !== undefined ? (VALID_ANIM.has(body.animationType) ? body.animationType : existing.animationType) : existing.animationType,
    animationDuration: body.animationDuration !== undefined ? Math.max(100, Math.min(3000, Number(body.animationDuration))) : existing.animationDuration,
    textPosition: body.textPosition !== undefined ? (VALID_POS.has(body.textPosition) ? body.textPosition : existing.textPosition) : existing.textPosition,
    linkUrl: body.linkUrl !== undefined ? (body.linkUrl ? String(body.linkUrl) : null) : existing.linkUrl,
    linkNewTab: body.linkNewTab !== undefined ? !!body.linkNewTab : existing.linkNewTab,
    buttonText: body.buttonText !== undefined ? (VALID_BTN.has(body.buttonText) ? body.buttonText : existing.buttonText) : existing.buttonText,
    badge: body.badge !== undefined ? (body.badge ? String(body.badge) : null) : existing.badge,
    metaDate: body.metaDate !== undefined ? (body.metaDate ? String(body.metaDate) : null) : existing.metaDate,
    metaLocation: body.metaLocation !== undefined ? (body.metaLocation ? String(body.metaLocation) : null) : existing.metaLocation,
    secondaryText: body.secondaryText !== undefined ? (body.secondaryText ? String(body.secondaryText) : null) : existing.secondaryText,
    secondaryUrl: body.secondaryUrl !== undefined ? (body.secondaryUrl ? String(body.secondaryUrl) : null) : existing.secondaryUrl,
    order: body.order !== undefined ? (Number.isFinite(Number(body.order)) ? Number(body.order) : existing.order) : existing.order,
    active: body.active !== undefined ? !!body.active : existing.active,
    scheduleAlways,
    scheduleStart: scheduleAlways ? null : (body.scheduleStart !== undefined ? (body.scheduleStart ? new Date(body.scheduleStart).toISOString() : null) : existing.scheduleStart),
    scheduleEnd: scheduleAlways ? null : (body.scheduleEnd !== undefined ? (body.scheduleEnd ? new Date(body.scheduleEnd).toISOString() : null) : existing.scheduleEnd),
    updatedAt: new Date().toISOString(),
  }
  await db.update(slider).set(values).where(eq(slider.id, id))
  const [row] = await db.select().from(slider).where(eq(slider.id, id)).limit(1)
  return row
})