// Helper tampilan modul Layanan publik. Dipakai index & detail agar
// normalisasi data konsisten dan semua section mockup selalu terisi.

export interface LayananMetaView {
  category: string
  badge: string
  featured: boolean
  rating: number | null
  reviewCount: number
  applicants: number
  method: string
  hours: string
  location: string
  benefits: string[]
  audience: string[]
  legalBasis: { label: string; url: string }[]
  documents: { label: string; url: string }[]
  contact: { name: string; role: string; phone: string; email: string }
  applyUrl: string
  reviews: { name: string; rating: number; date: string; comment: string }[]
}

const STOPWORDS = new Set([
  'dan', 'atau', 'yang', 'untuk', 'di', 'ke', 'dari', 'pada', 'dengan', 'serta',
  'layanan', 'sma', 'smk', 'slb', 'siswa', 'sekolah', 'negeri', 'swasta',
])

function splitList(raw: unknown): string[] {
  if (Array.isArray(raw)) return raw.map((v) => String(v).trim()).filter(Boolean)
  if (typeof raw !== 'string') return []
  return raw
    .split(/\r?\n/)
    .map((v) => v.trim())
    .filter(Boolean)
}

export function normalizeMeta(raw: unknown): LayananMetaView {
  let src: any = raw
  if (typeof raw === 'string') {
    if (!raw.trim()) src = {}
    else {
      try {
        src = JSON.parse(raw)
      } catch {
        src = {}
      }
    }
  }
  if (!src || typeof src !== 'object') src = {}

  const contact = src.contact && typeof src.contact === 'object' ? src.contact : {}
  const rating = Number(src.rating)

  return {
    category: String(src.category ?? '').trim(),
    badge: String(src.badge ?? '').trim(),
    featured: Boolean(src.featured),
    rating: Number.isFinite(rating) && rating > 0 ? Math.min(5, rating) : null,
    reviewCount: Math.max(0, Math.round(Number(src.reviewCount) || 0)),
    applicants: Math.max(0, Math.round(Number(src.applicants) || 0)),
    method: String(src.method ?? '').trim(),
    hours: String(src.hours ?? '').trim(),
    location: String(src.location ?? '').trim(),
    benefits: splitList(src.benefits).slice(0, 8),
    audience: splitList(src.audience).slice(0, 8),
    legalBasis: (Array.isArray(src.legalBasis) ? src.legalBasis : [])
      .map((i: any) => ({ label: String(i?.label ?? '').trim(), url: String(i?.url ?? '').trim() }))
      .filter((i: { label: string }) => i.label),
    documents: (Array.isArray(src.documents) ? src.documents : [])
      .map((i: any) => ({ label: String(i?.label ?? '').trim(), url: String(i?.url ?? '').trim() }))
      .filter((i: { label: string }) => i.label),
    contact: {
      name: String(contact.name ?? '').trim(),
      role: String(contact.role ?? '').trim(),
      phone: String(contact.phone ?? '').trim(),
      email: String(contact.email ?? '').trim(),
    },
    applyUrl: String(src.applyUrl ?? '').trim(),
    reviews: (Array.isArray(src.reviews) ? src.reviews : [])
      .map((r: any) => ({
        name: String(r?.name ?? '').trim(),
        rating: Math.min(5, Math.max(1, Math.round(Number(r?.rating) || 5))),
        date: String(r?.date ?? '').trim(),
        comment: String(r?.comment ?? '').trim(),
      }))
      .filter((r: { name: string; comment: string }) => r.name || r.comment),
  }
}

const FALLBACK_WORDS = new Set(['a', 'an', 'the', 'of', 'dan', 'di', 'untuk', 'layanan'])

export function serviceInitials(title: string): string {
  const words = String(title || '')
    .replace(/[^\p{L}\p{N}\s/-]/gu, ' ')
    .split(/[\s/-]+/)
    .filter((w) => w && !FALLBACK_WORDS.has(w.toLowerCase()))
  if (!words.length) return 'LY'
  if (words.length === 1) return words[0]!.slice(0, 2).toUpperCase()
  return (words[0]![0]! + words[1]![0]!).toUpperCase()
}

export function serviceCategoryLabel(meta: LayananMetaView): string {
  return meta.category || 'Layanan Umum'
}

const GRADIENTS = [
  'from-[#0F4C75] to-[#2563EB]',
  'from-violet-600 to-indigo-500',
  'from-fuchsia-500 to-rose-500',
  'from-red-600 to-orange-500',
  'from-emerald-600 to-teal-500',
  'from-teal-600 to-cyan-600',
  'from-amber-500 to-orange-500',
  'from-slate-600 to-slate-400',
  'from-blue-700 to-sky-500',
  'from-orange-500 to-amber-500',
  'from-emerald-600 to-lime-500',
  'from-slate-700 to-slate-500',
]

export function gradientFor(seed: string | number): string {
  const key = String(seed ?? '')
  let hash = 0
  for (let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) % 9973
  return GRADIENTS[hash % GRADIENTS.length]!
}

export function isFree(cost: unknown): boolean {
  const text = String(cost ?? '').toLowerCase()
  if (!text) return true
  return /gratis|free|rp\s*0|tanpa biaya/.test(text)
}

export function freeBadge(meta: LayananMetaView, cost: unknown): string {
  if (meta.badge) return meta.badge
  return isFree(cost) ? 'GRATIS' : String(cost)
}

export function popularTerms(titles: string[], limit = 4): string[] {
  const counts = new Map<string, number>()
  for (const title of titles) {
    for (const raw of String(title || '').toLowerCase().split(/[^\p{L}\p{N}]+/u)) {
      const word = raw.trim()
      if (word.length < 4 || STOPWORDS.has(word)) continue
      counts.set(word, (counts.get(word) || 0) + 1)
    }
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([word]) => word)
}

export function formatSize(bytes: number | null | undefined): string {
  const n = Number(bytes || 0)
  if (!n) return ''
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`
  return `${(n / (1024 * 1024)).toFixed(1)} MB`
}

export function waHref(phone: string): string {
  const digits = String(phone || '').replace(/[^\d]/g, '').replace(/^0/, '62')
  return digits ? `https://wa.me/${digits}` : ''
}

export function mapHref(location: string): string {
  const q = String(location || '').trim()
  return q ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}` : ''
}
