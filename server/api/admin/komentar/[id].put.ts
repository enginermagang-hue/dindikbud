import { useDb } from '../../../utils/db'
import { komentar } from '../../../db/schema'
import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { logActivity } from '../../../utils/activity-log'

const schema = z.object({
  status: z.enum(['pending', 'approved', 'rejected', 'spam']).optional(),
  content: z.string().min(5, 'Komentar minimal 5 karakter').optional(),
})

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })

  const id = Number(getRouterParam(event, 'id'))
  if (!id) throw createError({ statusCode: 400, statusMessage: 'Invalid id' })

  const body = await readValidatedBody(event, schema.parse)
  const db = useDb()

  const update: Record<string, unknown> = { updatedAt: new Date().toISOString() }
  if (body.status) update.status = body.status
  if (body.content !== undefined) update.content = body.content.trim()

  const [row] = await db
    .update(komentar)
    .set(update)
    .where(eq(komentar.id, id))
    .returning({
      id: komentar.id,
      status: komentar.status,
      content: komentar.content,
    })

  if (!row) throw createError({ statusCode: 404, statusMessage: 'Komentar tidak ditemukan' })

  const parts: string[] = []
  if (body.status) parts.push(`status menjadi "${body.status}"`)
  if (body.content !== undefined) parts.push('konten diedit')
  await logActivity(event, {
    userId: session.user.id,
    userName: session.user.name,
    userRole: session.user.role,
    aksi: 'update',
    modul: 'komentar',
    description: `Memoderasi komentar id ${id}${parts.length ? ` (${parts.join(', ')})` : ''}`,
    entityType: 'komentar',
    entityId: id,
  })
  return row
})