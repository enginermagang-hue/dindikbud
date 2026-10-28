import { useDb } from '../../utils/db'
import { slider } from '../../db/schema'

const VALID_POS = new Set(['left', 'center', 'right'])
const VALID_ANIM = new Set(['fade', 'slide', 'zoom', 'none'])
const VALID_BTN = new Set(['Lihat Selengkapnya', 'Baca Selengkapnya', 'Daftar Sekarang', 'Daftar', 'Lihat Detail', 'Ikuti Kegiatan'])

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })

  const body = await readBody<any>(event)
  if (!body?.title?.trim()) throw createError({ statusCode: 400, statusMessage: 'Judul wajib diisi' })
  if (!body?.imageId) throw createError({ statusCode: 400, statusMessage: 'Gambar wajib diupload' })

  const db = useDb()
  const now = new Date().toISOString()
  const values = {
    title: String(body.title).trim(),
    description: body.description ? String(body.description) : null,
    imageId: String(body.imageId),
    altText: body.altText ? String(body.altText) : null,
    overlay: Math.max(0, Math.min(70, Number(body.overlay ?? 40))),
    animationType: VALID_ANIM.has(body.animationType) ? body.animationType : 'fade',
    animationDuration: Math.max(100, Math.min(3000, Number(body.animationDuration ?? 600))),
    textPosition: VALID_POS.has(body.textPosition) ? body.textPosition : 'left',
    linkUrl: body.linkUrl ? String(body.linkUrl) : null,
    linkNewTab: !!body.linkNewTab,
    buttonText: VALID_BTN.has(body.buttonText) ? body.buttonText : 'Lihat Selengkapnya',
    badge: body.badge ? String(body.badge) : null,
    metaDate: body.metaDate ? String(body.metaDate) : null,
    metaLocation: body.metaLocation ? String(body.metaLocation) : null,
    secondaryText: body.secondaryText ? String(body.secondaryText) : null,
    secondaryUrl: body.secondaryUrl ? String(body.secondaryUrl) : null,
    order: Number.isFinite(Number(body.order)) ? Number(body.order) : 0,
    active: body.active !== false,
    clicks: 0,
    scheduleAlways: body.scheduleAlways !== false,
    scheduleStart: body.scheduleAlways ? null : (body.scheduleStart ? new Date(body.scheduleStart).toISOString() : null),
    scheduleEnd: body.scheduleAlways ? null : (body.scheduleEnd ? new Date(body.scheduleEnd).toISOString() : null),
    createdAt: now,
    updatedAt: now,
  }
  const [row] = await db.insert(slider).values(values).returning()
  if (!row) throw createError({ statusCode: 500, statusMessage: 'Gagal membuat slider' })
  return row
})