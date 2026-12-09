import { getCookie, getRequestURL, sendRedirect, setCookie } from 'h3'
import geoip from 'geoip-lite'

/**
 * Deteksi bahasa otomatis berbasis lokasi pengguna.
 *
 * Alur:
 *  1. Negara pengguna diambil dari header CDN (Cloudflare/Vercel) bila ada,
 *     jika tidak ada dari database offline geoip-lite berdasarkan IP.
 *  2. Indonesia -> `id` (default, tanpa prefix). Negara lain -> `en` (/en).
 *  3. Bila negara tidak diketahui, fallback ke header Accept-Language.
 *  4. Pilihan disimpan di cookie `i18n_redirected` agar stabil antar kunjungan
 *     (dan agar pilihan manual dari language switcher tidak ditimpa).
 *
 * Redirect hanya dilakukan pada halaman root `/` supaya URL yang dibagikan
 * (mis. tautan /berita atau /en/berita) tidak pernah dibelokkan paksa.
 */
const COOKIE_KEY = 'i18n_redirected'
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365 // 1 tahun

const BOT_RE = /bot|crawler|spider|slurp|bingpreview|facebookexternalhit|whatsapp|telegrambot|curl|wget|python|headless|preview|lighthouse/i

// Header negara dari CDN/proxy yang umum dipakai.
const COUNTRY_HEADERS = ['cf-ipcountry', 'x-vercel-ip-country', 'x-country-code', 'x-geo-country']

type AppLocale = 'id' | 'en'

function countryFromHeaders(headers: Record<string, any>): string | null {
  for (const name of COUNTRY_HEADERS) {
    const raw = headers[name]
    const value = Array.isArray(raw) ? raw[0] : raw
    if (typeof value === 'string' && /^[a-z]{2}$/i.test(value.trim())) {
      return value.trim().toUpperCase()
    }
  }
  return null
}

function countryFromIp(ip: string): string | null {
  if (!ip || ip.startsWith('127.') || ip === '::1' || ip.startsWith('::ffff:127.')) return null
  try {
    const geo = geoip.lookup(ip)
    return geo?.country ? String(geo.country).toUpperCase() : null
  } catch {
    return null
  }
}

function localeFromAcceptLanguage(header: string | string[] | undefined): AppLocale | null {
  const raw = Array.isArray(header) ? header.join(',') : header
  if (!raw) return null
  const candidates = raw
    .split(',')
    .map((part) => {
      const [tag, ...params] = part.trim().split(';')
      const qParam = params.find((p) => p.trim().startsWith('q='))
      const q = qParam ? Number(qParam.split('=')[1]) : 1
      return { tag: (tag || '').trim().toLowerCase(), q: Number.isFinite(q) ? q : 1 }
    })
    .filter((c) => c.tag)
    .sort((a, b) => b.q - a.q)
  for (const { tag } of candidates) {
    if (tag === 'id' || tag.startsWith('id-')) return 'id'
    if (tag === 'en' || tag.startsWith('en-')) return 'en'
  }
  return null
}

function detectLocale(event: any): AppLocale {
  const headers = event.node.req.headers as Record<string, any>
  const forwarded = headers['x-forwarded-for']
  const ip = (Array.isArray(forwarded) ? forwarded[0] : String(forwarded || '').split(',')[0] || '').trim()
    || event.node.req.socket?.remoteAddress
    || ''
  const country = countryFromHeaders(headers) || countryFromIp(ip)
  if (country) return country === 'ID' ? 'id' : 'en'
  return localeFromAcceptLanguage(headers['accept-language']) || 'id'
}

export default defineEventHandler((event) => {
  if (event.method !== 'GET') return

  const url = getRequestURL(event)
  const pathname = url.pathname

  // Hanya halaman publik (HTML). API, aset, admin, dan file statis dilewati.
  if (pathname.startsWith('/api/') || pathname.startsWith('/_nuxt') || pathname.startsWith('/__nuxt')) return
  if (pathname.startsWith('/admin')) return
  if (/\.[a-z0-9]{2,5}$/i.test(pathname)) return

  const headers = event.node.req.headers as Record<string, any>
  const ua = String(headers['user-agent'] || '')
  if (!ua || BOT_RE.test(ua)) return

  // Jangan ganggu prefetch/prerender dan permintaan non-dokumen.
  if (headers['sec-purpose'] || headers['purpose'] || headers['x-purpose']) return
  const accept = String(headers['accept'] || '')
  if (!accept.includes('text/html')) return

  const rawCookie = getCookie(event, COOKIE_KEY)
  const stored: AppLocale | null = rawCookie === 'id' || rawCookie === 'en' ? rawCookie : null

  const remember = (locale: AppLocale) => setCookie(event, COOKIE_KEY, locale, {
    path: '/',
    maxAge: COOKIE_MAX_AGE,
    sameSite: 'lax',
  })

  /**
   * Samakan cookie pada request (bukan hanya response) supaya panggilan
   * `useFetch`/API internal saat SSR ikut membaca bahasa yang benar.
   * Tanpa ini, render pertama /en/* masih mengambil konten Indonesia.
   */
  const syncRequestCookie = (locale: AppLocale) => {
    const req = event.node.req
    const parts = String(req.headers.cookie || '')
      .split(';')
      .map((part) => part.trim())
      .filter((part) => part && !part.startsWith(`${COOKIE_KEY}=`))
    parts.push(`${COOKIE_KEY}=${locale}`)
    req.headers.cookie = parts.join('; ')
  }

  // Pengguna membuka halaman EN secara eksplisit: ingat pilihannya.
  if (pathname === '/en' || pathname.startsWith('/en/')) {
    if (stored !== 'en') remember('en')
    syncRequestCookie('en')
    return
  }

  // Halaman berbahasa Indonesia: selaraskan cookie agar konten API ikut ID.
  if (pathname !== '/') {
    if (stored !== 'id') remember('id')
    syncRequestCookie('id')
    return
  }

  // Redirect otomatis hanya di halaman root.
  const preferred = stored || detectLocale(event)
  if (stored !== preferred) remember(preferred)
  syncRequestCookie(preferred)

  if (preferred === 'en') {
    return sendRedirect(event, `/en${url.search}`, 302)
  }
})
