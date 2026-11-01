import { useDb } from './db'
import { layanan, layananLampiran } from '../db/schema'
import { eq } from 'drizzle-orm'
import { slugify } from './slug'

export function parseProcedure(raw: unknown): { title: string; description?: string }[] {
  if (Array.isArray(raw)) {
    return raw
      .map((s: any) => ({ title: String(s?.title ?? '').trim(), description: String(s?.description ?? '').trim() }))
      .filter((s) => s.title)
  }
  if (typeof raw === 'string' && raw.trim()) {
    try {
      return parseProcedure(JSON.parse(raw))
    } catch {
      return []
    }
  }
  return []
}

export function serializeProcedure(raw: unknown): string | null {
  const steps = parseProcedure(raw)
  return steps.length ? JSON.stringify(steps) : null
}

export function readProcedure(raw: unknown): { title: string; description?: string }[] {
  return parseProcedure(raw)
}

export interface LayananLink {
  label: string
  url: string
}

export interface LayananReview {
  name: string
  rating: number
  date: string
  comment: string
}

export interface LayananOfficer {
  name: string
  role: string
  phone: string
  email: string
}

export interface LayananMeta {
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
  legalBasis: LayananLink[]
  documents: LayananLink[]
  contact: LayananOfficer
  applyUrl: string
  reviews: LayananReview[]
}

export function emptyLayananMeta(): LayananMeta {
  return {
    category: '',
    badge: '',
    featured: false,
    rating: null,
    reviewCount: 0,
    applicants: 0,
    method: '',
    hours: '',
    location: '',
    benefits: [],
    audience: [],
    legalBasis: [],
    documents: [],
    contact: { name: '', role: '', phone: '', email: '' },
    applyUrl: '',
    reviews: [],
  }
}

function toLines(raw: unknown): string[] {
  if (Array.isArray(raw)) return raw.map((v) => String(v).trim()).filter(Boolean)
  if (typeof raw !== 'string') return []
  return raw
    .split(/\r?\n/)
    .map((v) => v.trim())
    .filter(Boolean)
}

function toLinks(raw: unknown): LayananLink[] {
  if (!Array.isArray(raw)) return []
  return raw
    .map((item) => ({
      label: String(item?.label ?? item?.nama ?? '').trim(),
      url: String(item?.url ?? item?.href ?? '').trim(),
    }))
    .filter((item) => item.label || item.url)
}

function toNumber(raw: unknown, fallback = 0): number {
  const n = Number(raw)
  return Number.isFinite(n) ? n : fallback
}

export function parseLayananMeta(raw: unknown): LayananMeta {
  let source: any = raw
  if (typeof raw === 'string') {
    if (!raw.trim()) return emptyLayananMeta()
    try {
      source = JSON.parse(raw)
    } catch {
      return emptyLayananMeta()
    }
  }
  if (!source || typeof source !== 'object') return emptyLayananMeta()

  const base = emptyLayananMeta()
  const contact = source.contact && typeof source.contact === 'object' ? source.contact : {}
  const rating = Number(source.rating)

  return {
    category: String(source.category ?? '').trim(),
    badge: String(source.badge ?? '').trim(),
    featured: Boolean(source.featured),
    rating: Number.isFinite(rating) && rating > 0 ? Math.min(5, rating) : null,
    reviewCount: Math.max(0, Math.round(toNumber(source.reviewCount))),
    applicants: Math.max(0, Math.round(toNumber(source.applicants))),
    method: String(source.method ?? '').trim(),
    hours: String(source.hours ?? '').trim(),
    location: String(source.location ?? '').trim(),
    benefits: toLines(source.benefits).slice(0, 8),
    audience: toLines(source.audience).slice(0, 8),
    legalBasis: toLinks(source.legalBasis).slice(0, 8),
    documents: toLinks(source.documents).slice(0, 8),
    contact: {
      name: String(contact.name ?? '').trim(),
      role: String(contact.role ?? '').trim(),
      phone: String(contact.phone ?? '').trim(),
      email: String(contact.email ?? '').trim(),
    },
    applyUrl: String(source.applyUrl ?? '').trim(),
    reviews: Array.isArray(source.reviews)
      ? source.reviews
          .map((r: any) => ({
            name: String(r?.name ?? '').trim(),
            rating: Math.min(5, Math.max(1, Math.round(toNumber(r?.rating, 5)))),
            date: String(r?.date ?? '').trim(),
            comment: String(r?.comment ?? '').trim(),
          }))
          .filter((r: LayananReview) => r.name || r.comment)
          .slice(0, 20)
      : base.reviews,
  }
}

export function serializeLayananMeta(raw: unknown): string | null {
  const meta = parseLayananMeta(raw)
  const meaningful =
    meta.category || meta.badge || meta.featured || meta.rating || meta.reviewCount ||
    meta.applicants || meta.method || meta.hours || meta.location || meta.benefits.length ||
    meta.audience.length || meta.legalBasis.length || meta.documents.length ||
    meta.contact.name || meta.contact.role || meta.contact.phone || meta.contact.email ||
    meta.applyUrl || meta.reviews.length
  return meaningful ? JSON.stringify(meta) : null
}

export async function uniqueSlug(input: string, excludeId?: number): Promise<string> {
  const db = useDb()
  const base = slugify(input) || 'layanan'
  let candidate = base
  let n = 2
  for (;;) {
    const [existing] = await db.select({ id: layanan.id }).from(layanan).where(eq(layanan.slug, candidate)).limit(1)
    if (!existing || existing.id === excludeId) return candidate
    candidate = `${base}-${n++}`
  }
}

export function layananValues(body: any, slug: string) {
  const status = body?.status === 'published' ? 'published' : 'draft'
  return {
    slug,
    title: String(body?.title ?? '').trim(),
    description: body?.description ? String(body.description) : null,
    content: body?.content ? String(body.content) : null,
    icon: body?.icon ? String(body.icon) : null,
    iconImageId: body?.iconImageId ? String(body.iconImageId) : null,
    status,
    requirements: body?.requirements ? String(body.requirements) : null,
    procedure: serializeProcedure(body?.procedure),
    serviceTime: body?.serviceTime ? String(body.serviceTime) : null,
    cost: body?.cost ? String(body.cost) : null,
    contact: body?.contact ? String(body.contact) : null,
    meta: serializeLayananMeta(body?.meta),
    order: Number.isFinite(Number(body?.order)) ? Number(body.order) : 0,
  }
}

export async function syncLampiran(layananId: number, attachments: any[]) {
  const db = useDb()
  await db.delete(layananLampiran).where(eq(layananLampiran.layananId, layananId))
  const rows = (Array.isArray(attachments) ? attachments : [])
    .filter((a) => a?.fileId)
    .map((a) => ({
      layananId,
      fileId: String(a.fileId),
      name: a.name ? String(a.name) : null,
      size: a.size ? Number(a.size) : null,
      mimeType: a.mimeType ? String(a.mimeType) : null,
    }))
  if (rows.length) await db.insert(layananLampiran).values(rows)
}

export function generatePengajuanTicket(): string {
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase()
  return `AJL-${Date.now().toString(36).toUpperCase()}-${rand}`
}

// Rate limit sederhana per proses. Cukup untuk mencegah spam dasar
// tanpa menambah dependency atau penyimpanan eksternal.
const rateBuckets = new Map<string, number[]>()

export function assertRateLimit(key: string, max: number, windowMs: number) {
  const now = Date.now()
  const hits = (rateBuckets.get(key) || []).filter((t) => now - t < windowMs)
  if (hits.length >= max) {
    throw createError({ statusCode: 429, statusMessage: 'Terlalu banyak permintaan. Coba lagi nanti.' })
  }
  hits.push(now)
  rateBuckets.set(key, hits)
}
