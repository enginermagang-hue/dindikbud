import { useDb } from '../../../../utils/db'
import { komentar, berita } from '../../../../db/schema'
import { eq, desc, and, sql } from 'drizzle-orm'

/** Penanda balasan redaksi: disimpan di kolom userAgent agar tanpa ubah schema. */
export const ADMIN_REPLY_MARKER = 'admin:'

export function isAdminReply(userAgent: string | null | undefined) {
  return !!userAgent && userAgent.startsWith(ADMIN_REPLY_MARKER)
}

interface KomentarRow {
  id: number
  beritaId: number
  parentId: number | null
  authorName: string
  content: string
  status: string
  createdAt: string
  isAdmin?: boolean
  replies?: KomentarRow[]
}

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')
  if (!slug) throw createError({ statusCode: 400, statusMessage: 'Slug required' })

  const query = getQuery(event)
  const limit = Math.min(Number(query.limit) || 20, 100)
  const offset = Number(query.offset) || 0

  const db = useDb()

  const rows = await db
    .select({
      id: berita.id,
      allowComments: berita.allowComments,
    })
    .from(berita)
    .where(eq(berita.slug, slug))
    .limit(1)

  const row = rows[0]
  if (!row) throw createError({ statusCode: 404, statusMessage: 'Berita not found' })
  if (!row.allowComments) {
    return { beritaId: row.id, allowComments: false, total: 0, comments: [] }
  }

  const totalRows = await db
    .select({ count: sql<number>`COUNT(*)` })
    .from(komentar)
    .where(and(eq(komentar.beritaId, row.id), eq(komentar.status, 'approved')))
  const total = Number(totalRows[0]?.count) || 0

  const data = await db
    .select({
      id: komentar.id,
      beritaId: komentar.beritaId,
      parentId: komentar.parentId,
      authorName: komentar.authorName,
      content: komentar.content,
      status: komentar.status,
      userAgent: komentar.userAgent,
      createdAt: komentar.createdAt,
    })
    .from(komentar)
    .where(and(eq(komentar.beritaId, row.id), eq(komentar.status, 'approved')))
    .orderBy(desc(komentar.createdAt))
    .limit(limit)
    .offset(offset)

  // Group into threaded structure: parents with nested children.
  // Kolom email/ip/userAgent tidak diekspos ke publik; hanya flag isAdmin.
  const toPublic = (c: typeof data[number]): KomentarRow => ({
    id: c.id,
    beritaId: c.beritaId,
    parentId: c.parentId,
    authorName: c.authorName,
    content: c.content,
    status: c.status,
    createdAt: c.createdAt,
    isAdmin: isAdminReply(c.userAgent),
  })
  const parents: KomentarRow[] = []
  const children: Record<number, KomentarRow[]> = {}
  for (const c of data) {
    const pub = toPublic(c)
    if (pub.parentId) {
      const pid = pub.parentId
      if (!children[pid]) children[pid] = []
      children[pid].push(pub)
    } else {
      parents.push(pub)
    }
  }

  const threaded: KomentarRow[] = parents.map((p) => {
    const pid: number = p.id
    return {
      ...p,
      replies: children[pid] || [],
    }
  })

  return { beritaId: row.id, allowComments: row.allowComments, total, comments: threaded }
})
