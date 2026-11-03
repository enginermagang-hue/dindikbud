import { useDb } from '../../../utils/db'
import { berita, beritaKategori, beritaLampiran, beritaGaleri } from '../../../db/schema'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  const id = Number(getRouterParam(event, 'id'))
  if (!id) throw createError({ statusCode: 400, statusMessage: 'Invalid id' })
  const db = useDb()
  const [row] = await db.select().from(berita).where(eq(berita.id, id)).limit(1)
  if (!row) throw createError({ statusCode: 404, statusMessage: 'Berita not found' })
  const detail = await db
    .select({ kategoriId: beritaKategori.kategoriId })
    .from(beritaKategori)
    .where(eq(beritaKategori.beritaId, id))
  const lampiran = await db
    .select({
      id: beritaLampiran.id,
      fileId: beritaLampiran.fileId,
      name: beritaLampiran.name,
      size: beritaLampiran.size,
      mimeType: beritaLampiran.mimeType,
    })
    .from(beritaLampiran)
    .where(eq(beritaLampiran.beritaId, id))
  const galeri = await db
    .select({
      id: beritaGaleri.id,
      fileId: beritaGaleri.fileId,
      name: beritaGaleri.name,
      size: beritaGaleri.size,
    })
    .from(beritaGaleri)
    .where(eq(beritaGaleri.beritaId, id))
  const { passwordHash, ...safe } = row
  return { ...safe, hasPassword: !!passwordHash, categoryIds: detail.map(d => d.kategoriId), attachments: lampiran, gallery: galeri }
})
