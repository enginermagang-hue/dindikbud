import { useDb } from '../../../utils/db'
import { pageViews } from '../../../db/schema'
import { sql } from 'drizzle-orm'
import geoip from 'geoip-lite'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })

  const query = getQuery(event)
  const fromQ = query.from ? String(query.from) : ''
  const toQ = query.to ? String(query.to) : ''
  const now = new Date()
  const start = fromQ ? new Date(fromQ + 'T00:00:00') : new Date(now.getTime() - 7 * 86400000)
  const end = toQ ? new Date(toQ + 'T23:59:59') : now

  const db = useDb()
  const rows = await db
    .select({ ip: pageViews.ip, city: pageViews.city, country: pageViews.country })
    .from(pageViews)
    .where(sql`${pageViews.createdAt} >= ${start.toISOString()} AND ${pageViews.createdAt} <= ${end.toISOString()}`)

  // NTT bounding box
  const latMin = -11.5, latMax = -7.5, lngMin = 118.0, lngMax = 127.5

  const points: { lat: number; lng: number; weight: number; city: string }[] = []
  const cityMap = new Map<string, number>()

  for (const r of rows) {
    const ip = r.ip || ''
    if (!ip || ip.startsWith('127.') || ip === '::1') continue
    const geo = geoip.lookup(ip)
    if (!geo || !geo.ll) continue
    const [lat, lng] = geo.ll
    if (lat < latMin || lat > latMax || lng < lngMin || lng > lngMax) continue
    const city = r.city || geo.city || 'Unknown'
    cityMap.set(city, (cityMap.get(city) || 0) + 1)
  }

  for (const [city, count] of cityMap.entries()) {
    // approximate lat/lng by averaging? We only have city counts; use geo lookup of a sample ip is not available here.
    // Fallback: place at city centroid if known, else skip.
    const centroid = CITY_CENTROIDS[city]
    if (centroid) {
      points.push({ lat: centroid[0], lng: centroid[1], weight: count, city })
    }
  }

  // If no city centroids matched, fall back to country-level point (Kupang)
  if (points.length === 0) {
    // aggregate all NTT visits into Kupang
    const total = Array.from(cityMap.values()).reduce((a, b) => a + b, 0)
    if (total > 0) points.push({ lat: -10.1772, lng: 123.607, weight: total, city: 'NTT' })
  }

  return points
})

// Approximate centroids for NTT regions/cities (lat, lng)
const CITY_CENTROIDS: Record<string, [number, number]> = {
  'Kupang': [-10.1772, 123.607],
  'Kota Kupang': [-10.1772, 123.607],
  'Ende': [-8.843, 121.662],
  'Maumere': [-8.619, 122.212],
  'Larantuka': [-8.34, 122.976],
  'Ruteng': [-8.61, 120.467],
  'Waingapu': [-9.655, 120.264],
  'Waikabubak': [-9.646, 119.419],
  'Atambua': [-9.106, 124.89],
  'Soe': [-9.86, 124.284],
  'Kefamenanu': [-9.449, 124.478],
  'Alor': [-8.283, 124.567],
  'Lembata': [-8.4, 123.5],
  'Sikka': [-8.6, 122.1],
  'Manggarai': [-8.6, 120.4],
  'Sumba Timur': [-9.6, 120.3],
  'Sumba Barat': [-9.5, 119.4],
  'TTS': [-9.86, 124.28],
  'Belu': [-9.1, 124.9],
  'Flores Timur': [-8.3, 122.9],
}