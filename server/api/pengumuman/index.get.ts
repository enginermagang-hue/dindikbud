import { useDb } from '../../utils/db'
import { pengumuman } from '../../db/schema'
import { eq, desc } from 'drizzle-orm'
import { excerptFromHtml } from '#shared/utils/excerpt'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const status = (query.status as string) || 'published'
  const limit = Number(query.limit) || 20
  const offset = Number(query.offset) || 0
  const db = useDb()

  if (status !== 'published') {
    const session = await getUserSession(event)
    if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  }

  let q = db
    .select({
      id: pengumuman.id,
      title: pengumuman.title,
      content: pengumuman.content,
      status: pengumuman.status,
      publishedAt: pengumuman.publishedAt,
      createdAt: pengumuman.createdAt,
    })
    .from(pengumuman)
    .orderBy(desc(pengumuman.publishedAt))
    .limit(limit)
    .offset(offset)

  if (status !== 'all') {
    q = q.where(eq(pengumuman.status, status)) as any
  }
  const rows = await q
  return rows.map((r: any) => ({
    ...r,
    excerpt: excerptFromHtml(r.content || ''),
  }))
})
