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
