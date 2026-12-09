/**
 * Sanitasi embed peta dari pengaturan admin.
 *
 * Nilai `maps_embed_url` diisi manual oleh admin (URL Google Maps atau potongan
 * <iframe>), jadi tidak boleh disuntikkan mentah lewat v-html. Fungsi ini hanya
 * menerima URL https Google Maps, lalu membangun ulang iframe-nya sendiri.
 */
const ALLOWED_HOSTS = new Set([
  'www.google.com',
  'google.com',
  'maps.google.com',
  'www.google.co.id',
  'maps.google.co.id',
])

export function safeMapsEmbed(raw?: string | null): string {
  if (!raw) return ''

  const srcMatch = raw.match(/src\s*=\s*["']([^"']+)["']/i)
  const candidate = (srcMatch ? srcMatch[1] : raw).trim()

  let url: URL
  try {
    url = new URL(candidate)
  } catch {
    return ''
  }

  if (url.protocol !== 'https:') return ''
  if (!ALLOWED_HOSTS.has(url.hostname)) return ''
  if (!url.pathname.startsWith('/maps') && !url.hostname.startsWith('maps.')) return ''

  const src = url.toString().replace(/"/g, '%22')
  return `<iframe src="${src}" title="Peta lokasi kantor" width="100%" height="100%" style="border:0" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>`
}
