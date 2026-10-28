import { useDb } from '../../../utils/db'
import { komentar, berita } from '../../../db/schema'
import { eq, desc, and, ne } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })

  const query = getQuery(event)
  const limit = Math.min(Number(query.limit) || 20, 100)
  const offset = Number(query.offset) || 0
  const status = (query.status as string) || 'all'
  const beritaId = Number(query.beritaId) || null

  const db = useDb()
  let whereClause = and()

  if (status !== 'all') {
    whereClause = and(
      whereClause,
      eq(komentar.status, status as 'pending' | 'approved' | 'rejected' | 'spam')
    )
  }
  if (beritaId) {
    whereClause = and(whereClause, eq(komentar.beritaId, beritaId))
  }

  const rows = await db
    .select({
      id: komentar.id,
      beritaId: komentar.beritaId,
      beritaTitle: berita.title,
      parentId: komentar.parentId,
      authorName: komentar.authorName,
      authorEmail: komentar.authorEmail,
      content: komentar.content,
      status: komentar.status,
      ipAddress: komentar.ipAddress,
      createdAt: komentar.createdAt,
    })
    .from(komentar)
    .leftJoin(berita, eq(komentar.beritaId, berita.id))
    .where(whereClause)
    .orderBy(desc(komentar.createdAt))
    .limit(limit)
    .offset(offset)

  return rows
})