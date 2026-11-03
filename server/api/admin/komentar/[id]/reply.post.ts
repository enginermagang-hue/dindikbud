import { useDb } from '../../../../utils/db'
import { komentar } from '../../../../db/schema'
import { eq } from 'drizzle-orm'
import { z } from 'zod'

const schema = z.object({
  content: z.string().min(1, 'Balasan tidak boleh kosong'),
  authorName: z.string().optional(),
})

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })

  const parentId = Number(getRouterParam(event, 'id'))
  if (!parentId) throw createError({ statusCode: 400, statusMessage: 'Invalid id' })

  const body = await readValidatedBody(event, schema.parse)
  const db = useDb()

  const [parent] = await db
    .select({ id: komentar.id, beritaId: komentar.beritaId })
    .from(komentar)
    .where(eq(komentar.id, parentId))
    .limit(1)
  if (!parent) throw createError({ statusCode: 404, statusMessage: 'Komentar tidak ditemukan' })

  const [row] = await db
    .insert(komentar)
    .values({
      beritaId: parent.beritaId,
      parentId: parent.id,
      authorName: (body.authorName || (session as any)?.user?.name || 'Admin').trim(),
      authorEmail: null,
      content: body.content.trim(),
      status: 'approved',
      ipAddress: null,
      // Penanda balasan redaksi agar halaman publik bisa menampilkan badge ADMIN.
      userAgent: `admin:${(session as any)?.user?.id ?? 'admin'}`,
    })
    .returning()
  if (!row) throw createError({ statusCode: 500, statusMessage: 'Gagal menyimpan balasan' })
  return row
})