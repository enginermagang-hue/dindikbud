import { useDb } from '../../../../utils/db'
import { komentar, berita } from '../../../../db/schema'
import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { logActivity } from '../../../../utils/activity-log'

const schema = z.object({
  authorName: z.string().min(3, 'Nama minimal 3 karakter'),
  authorEmail: z.string().email('Email tidak valid').optional().or(z.literal('')),
  content: z.string().min(5, 'Komentar minimal 5 karakter'),
  parentId: z.number().int().positive().optional(),
})

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')
  if (!slug) throw createError({ statusCode: 400, statusMessage: 'Slug required' })

  const body = await readValidatedBody(event, schema.parse)
  const db = useDb()

  const [row] = await db
    .select({ id: berita.id, allowComments: berita.allowComments, title: berita.title })
    .from(berita)
    .where(eq(berita.slug, slug))
    .limit(1)

  if (!row) throw createError({ statusCode: 404, statusMessage: 'Berita not found' })
  if (!row.allowComments) throw createError({ statusCode: 403, statusMessage: 'Komentar tidak diizinkan' })

  let parentId: number | null = null
  if (body.parentId) {
    const [parent] = await db
      .select({ id: komentar.id })
      .from(komentar)
      .where(eq(komentar.id, body.parentId))
      .limit(1)
    if (!parent) throw createError({ statusCode: 400, statusMessage: 'Parent not found' })
    parentId = parent.id
  }

  const ipAddress = event.node.req.socket.remoteAddress || event.node.req.headers['x-forwarded-for'] || null
  const userAgent = (event.node.req.headers['user-agent'] as string) || null

  const [newComment] = await db
    .insert(komentar)
    .values({
      beritaId: row.id,
      parentId,
      authorName: body.authorName.trim(),
      authorEmail: body.authorEmail ? body.authorEmail.trim() : null,
      content: body.content.trim(),
      status: 'approved' as const,
      ipAddress: typeof ipAddress === 'string' ? ipAddress : null,
      userAgent,
    })
    .returning({
      id: komentar.id,
      beritaId: komentar.beritaId,
      parentId: komentar.parentId,
      authorName: komentar.authorName,
      content: komentar.content,
      status: komentar.status,
      createdAt: komentar.createdAt,
    })
  if (!newComment) throw createError({ statusCode: 500, statusMessage: 'Gagal menyimpan komentar' })

  await logActivity(event, {
    userName: newComment.authorName,
    aksi: 'create',
    modul: 'komentar',
    description: `Komentar baru di berita "${row.title}" oleh ${newComment.authorName}`,
    entityType: 'komentar',
    entityId: newComment.id,
  })
  return newComment
})