// Algoritme ringkasan dan SEO yang dipakai di form admin (client)
// serta fallback di server. Nuxt 4 auto-imports shared/utils di app
// dan server; tetap diimpor eksplisit via #shared agar jelas.

export function htmlToPlainText(html: string): string {
  if (!html) return ''
  let text = String(html)
    .replace(/<\s*script[\s\S]*?<\/\s*script>/gi, ' ')
    .replace(/<\s*style[\s\S]*?<\/\s*style>/gi, ' ')

  // Tag blok -> pemisah paragraf
  text = text.replace(/<(?:p|div|li|tr|blockquote|figcaption)\b[^>]*>/gi, '\n')
  text = text.replace(/<\s*br\s*\/?>/gi, '\n')
  // Buang tag sisanya
  text = text.replace(/<[^>]+>/g, ' ')

  // Decode entity dasar
  text = text
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&mdash;/gi, '—')
    .replace(/&#8217;/gi, "'")
    .replace(/&#\d+;/g, ' ')

  return text
}

/** Potong teks pada batas kata, tambahkan … bila terpotong (hasil ≤ maxLength). */
function cutAtWord(text: string, maxLength: number, ellipsis = true): string {
  const t = text.trim()
  if (t.length <= maxLength) return t
  const limit = ellipsis ? maxLength - 1 : maxLength
  let end = t.lastIndexOf(' ', limit)
  if (end < Math.floor(limit * 0.6)) end = limit
  return t.slice(0, end).trimEnd() + (ellipsis ? '…' : '')
}

/**
 * Bikin excerpt dari HTML konten: gabungkan paragraf awal, potong di
 * batas kata pada ≤ maxLength (default 160) dengan elipsis bila perlu.
 * Paragraf dipisah newline agar struktur awal terjaga sebelum digabung.
 */
export function excerptFromHtml(html: string, maxLength = 160): string {
  const plain = htmlToPlainText(html)
  if (!plain) return ''

  const paragraphs = plain
    .split(/\n+/)
    .map((p) => p.replace(/\s+/g, ' ').trim())
    .filter((p) => p.length > 0)
  if (paragraphs.length === 0) return ''

  const full = paragraphs.join(' ')
  return cutAtWord(full, maxLength)
}

/** Judul dipotong di batas kata (≤ maxLength, default 60, tanpa elipsis) */
export function seoTitleFromTitle(title: string, maxLength = 60): string {
  return cutAtWord(title || '', maxLength, false)
}

/** Ringkasan dipotong di batas kata (≤ maxLength, default 160, tanpa elipsis) */
export function seoDescriptionFromExcerpt(excerpt: string, maxLength = 160): string {
  return cutAtWord(excerpt || '', maxLength, false)
}
