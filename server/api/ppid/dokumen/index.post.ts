import { useDb } from '../../../utils/db'
import { ppidDokumen, ppidLampiran } from '../../../db/schema'
import { isPpidKategori, normalizeDokumenBody } from '../../../utils/ppid'
import { logActivity } from '../../../utils/activity-log'
import { requireRoles } from '../../../utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireRoles(event, ['superadmin', 'admin', 'editor'])
  const body = await readBody<any>(event)
  if (!body?.title) throw createError({ statusCode: 400, statusMessage: 'Judul wajib diisi' })
  if (!isPpidKategori(body.kategori)) throw createError({ statusCode: 400, statusMessage: 'Kategori tidak valid' })

  const db = useDb()
  const data = normalizeDokumenBody(body)
  const [row] = await db.insert(ppidDokumen).values(data).returning()
  if (!row) throw createError({ statusCode: 500, statusMessage: 'Gagal membuat dokumen PPID' })

  const lampiran: any[] = Array.isArray(body.lampiran) ? body.lampiran : []
  if (lampiran.length) {
    await db.insert(ppidLampiran).values(
      lampiran.map((a) => ({
        ppidDokumenId: row.id,
        fileId: a.fileId,
        name: a.name || null,
        size: a.size ? Number(a.size) : null,
        mimeType: a.mimeType || null,
      }))
    )
  }

  await logActivity(event, {
    userId: user.id,
    userName: user.name,
    userRole: user.role,
    aksi: 'create',
    modul: 'ppid',
    description: `Menambah dokumen PPID "${row.title}"`,
    entityType: 'ppid_dokumen',
    entityId: row.id,
  })
  return row
})
