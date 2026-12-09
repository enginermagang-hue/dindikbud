import { useDb } from '../../utils/db'
import { slider } from '../../db/schema'
import { and, eq, like, or, asc } from 'drizzle-orm'
import { applyTranslations, resolveContentLocale } from '../../utils/i18n-content'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const publicMode = query.public === '1' || query.public === 'true'
  const q = (query.q as string) || ''
  const activeFilter = (query.active as string) || ''
  const limit = Math.min(Number(query.limit) || 50, 200)
  const offset = Number(query.offset) || 0
  const db = useDb()

  if (!publicMode) {
    const session = await getUserSession(event)
    if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  }

  const conditions: any[] = []
  if (publicMode) {
    conditions.push(eq(slider.active, true))
  } else if (activeFilter === 'true') {
    conditions.push(eq(slider.active, true))
  } else if (activeFilter === 'false') {
    conditions.push(eq(slider.active, false))
  }

  if (q) {
    const p = `%${q}%`
    conditions.push(or(like(slider.title, p), like(slider.description, p)) as any)
  }

  let qb = db.select().from(slider)
  if (conditions.length) qb = qb.where(conditions.length === 1 ? conditions[0] : and(...conditions) as any) as any

  const rows = await qb.orderBy(asc(slider.order), asc(slider.id)).limit(limit).offset(offset)
  // Slider publik mengikuti bahasa halaman; panel admin tetap bahasa asli.
  const localized = publicMode
    ? await applyTranslations(rows, 'slider', resolveContentLocale(event))
    : rows

  const normalize = (r: any) => ({
    ...r,
    animationType: (r.animationType === 'zoom' ? 'fade' : (r.animationType || 'fade')),
    animationDuration: r.animationDuration || 600,
  })
  // public schedule filtering in JS (scheduleAlways OR within range)
  if (publicMode) {
    return localized
      .filter((r: any) => {
        if (r.scheduleAlways) return true
        const s = r.scheduleStart ? new Date(r.scheduleStart).getTime() : null
        const e = r.scheduleEnd ? new Date(r.scheduleEnd).getTime() : null
        const n = Date.now()
        if (s && n < s) return false
        if (e && n > e) return false
        return true
      })
      .map(normalize)
  }
  return localized.map(normalize)
})