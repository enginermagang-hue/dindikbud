import { useDb } from '../../../utils/db'
import { pengumuman, pengumumanLampiran } from '../../../db/schema'
import { eq } from 'drizzle-orm'
import { slugify } from '../../../utils/slug'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  const id = Number(getRouterParam(event, 'id'))
  if (!id) throw createError({ statusCode: 400, statusMessage: 'Invalid id' })
  const db = useDb()
  const [src] = await db.select().from(pengumuman).where(eq(pengumuman.id, id)).limit(1)
  if (!src) throw createError({ statusCode: 404, statusMessage: 'Pengumuman not found' })

  const now = new Date().toISOString()
  const [row] = await db.insert(pengumuman).values({
    title: `${src.title} (Salinan)`,
    content: src.content,
    status: 'Draft',
    jenis: src.jenis,
    prioritas: src.prioritas,
    nomor: src.nomor,
    masaDari: src.masaDari,
    masaSampai: src.masaSampai,
    permanen: src.permanen,
    countdown: src.countdown,
    pinned: false,
    penandatangan: src.penandatangan,
    jabatan: src.jabatan,
    tampilHomepage: src.tampilHomepage,
    tampilHalaman: src.tampilHalaman,
    kirimEmail: false,
    slug: slugify(`${src.title} ${Date.now()}`),
    views: 0,
    createdAt: now,
    updatedAt: now,
  }).returning()
  if (!row) throw createError({ statusCode: 500, statusMessage: 'Gagal menduplikasi pengumuman' })

  const atts = await db.select().from(pengumumanLampiran).where(eq(pengumumanLampiran.pengumumanId, id))
  if (atts.length) {
    await db.insert(pengumumanLampiran).values(
      atts.map((a) => ({
        pengumumanId: row.id,
        fileId: a.fileId,
        name: a.name,
        size: a.size,
        mimeType: a.mimeType,
      }))
    )
  }
  return row
})
