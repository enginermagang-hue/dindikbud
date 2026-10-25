import { useDb } from '../../../../utils/db'
import { komentar, berita } from '../../../../db/schema'
import { eq, desc, and } from 'drizzle-orm'

interface KomentarRow {
  id: number
  beritaId: number
  parentId: number | null
  authorName: string
  authorEmail: string | null
  content: string
  status: string
  ipAddress: string | null
  userAgent: string | null
  createdAt: string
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
    return { beritaId: row.id, allowComments: false, comments: [] }
  }

  const data: KomentarRow[] = await db
    .select({
      id: komentar.id,
      beritaId: komentar.beritaId,
      parentId: komentar.parentId,
      authorName: komentar.authorName,
      authorEmail: komentar.authorEmail,
      content: komentar.content,
      status: komentar.status,
      ipAddress: komentar.ipAddress,
      userAgent: komentar.userAgent,
      createdAt: komentar.createdAt,
    })
    .from(komentar)
    .where(and(eq(komentar.beritaId, row.id), eq(komentar.status, 'approved')))
    .orderBy(desc(komentar.createdAt))
    .limit(limit)
    .offset(offset)

  // Group into threaded structure: parents with nested children
  const parents: KomentarRow[] = []
  const children: Record<number, KomentarRow[]> = {}
  for (const c of data) {
    if (c.parentId) {
      const pid = c.parentId
      if (!children[pid]) children[pid] = []
      children[pid].push(c)
    } else {
      parents.push(c)
    }
  }

  const threaded: KomentarRow[] = parents.map((p) => {
    const pid: number = p.id
    return {
      ...p,
      replies: children[pid] || [],
    }
  })

  return { beritaId: row.id, allowComments: row.allowComments, comments: threaded }
})