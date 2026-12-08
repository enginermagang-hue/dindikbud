import { useDb } from '../../../utils/db'
import { ppidDokumen, ppidLampiran } from '../../../db/schema'
import { eq } from 'drizzle-orm'
import { isPpidKategori, normalizeDokumenBody } from '../../../utils/ppid'
import { logActivity } from '../../../utils/activity-log'
import { requireRoles } from '../../../utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireRoles(event, ['superadmin', 'admin', 'editor'])
  const id = Number(getRouterParam(event, 'id'))
  if (!id) throw createError({ statusCode: 400, statusMessage: 'Invalid id' })
  const body = await readBody<any>(event)
  if (!body?.title) throw createError({ statusCode: 400, statusMessage: 'Judul wajib diisi' })
  if (body.kategori && !isPpidKategori(body.kategori)) throw createError({ statusCode: 400, statusMessage: 'Kategori tidak valid' })

  const db = useDb()
  const [existing] = await db.select().from(ppidDokumen).where(eq(ppidDokumen.id, id)).limit(1)
  if (!existing) throw createError({ statusCode: 404, statusMessage: 'Dokumen tidak ditemukan' })

  const data = normalizeDokumenBody(body, existing)
  const [row] = await db
    .update(ppidDokumen)
    .set({ ...data, updatedAt: new Date().toISOString() })
    .where(eq(ppidDokumen.id, id))
    .returning()

  if (Array.isArray(body.lampiran)) {
    await db.delete(ppidLampiran).where(eq(ppidLampiran.ppidDokumenId, id))
    if (body.lampiran.length) {
      await db.insert(ppidLampiran).values(
        body.lampiran.map((a: any) => ({
          ppidDokumenId: id,
          fileId: a.fileId,
          name: a.name || null,
          size: a.size ? Number(a.size) : null,
          mimeType: a.mimeType || null,
        }))
      )
    }
  }

  await logActivity(event, {
    userId: user.id,
    userName: user.name,
    userRole: user.role,
    aksi: 'update',
    modul: 'ppid',
    description: `Memperbarui dokumen PPID "${row?.title ?? ''}"`,
    entityType: 'ppid_dokumen',
    entityId: id,
  })
  return row
})
