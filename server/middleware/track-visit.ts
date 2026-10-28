import { useDb } from '../utils/db'
import { pageViews } from '../db/schema'
import { UAParser } from 'ua-parser-js'
import geoip from 'geoip-lite'

export default defineEventHandler(async (event) => {
  const path = event.path || ''
  // Only track public page navigations (GET, HTML pages)
  if (event.method !== 'GET') return
  if (path.startsWith('/api/') || path.startsWith('/admin') || path.startsWith('/_nuxt') || path.startsWith('/__nuxt')) return
  if (/\.(js|css|png|jpg|jpeg|gif|svg|ico|webp|woff2?|ttf|map|json)$/i.test(path)) return

  const ua = (event.node.req.headers['user-agent'] as string) || ''
  const lower = ua.toLowerCase()
  if (/bot|crawler|spider|slurp|bingpreview|facebookexternalhit|whatsapp|telegrambot|curl|wget|python/i.test(lower)) return

  const ip = (event.node.req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || event.node.req.socket?.remoteAddress || ''
  const referrer = (event.node.req.headers['referer'] as string) || (event.node.req.headers['referrer'] as string) || ''

  // parse ua
  let device = 'desktop'
  let browser = 'Unknown'
  try {
    const parser = new UAParser(ua)
    const d = parser.getDevice()
    if (d.type === 'mobile') device = 'mobile'
    else if (d.type === 'tablet') device = 'tablet'
    const b = parser.getBrowser()
    browser = b.name || 'Unknown'
  } catch {}

  // geo
  let country: string | null = null
  let city: string | null = null
  try {
    if (ip && !ip.startsWith('127.') && ip !== '::1') {
      const geo = geoip.lookup(ip)
      if (geo) { country = geo.country || null; city = geo.city || null }
    }
  } catch {}

  // fire-and-forget insert
  try {
    const db = useDb()
    await db.insert(pageViews).values({
      path,
      ip: ip || null,
      userAgent: ua || null,
      referrer: referrer || null,
      device,
      browser,
      country,
      city,
    })
  } catch {}
})