import { useDb } from '../../utils/db'
import { berita, beritaLampiran } from '../../db/schema'
import { eq, isNotNull, and } from 'drizzle-orm'
import { getDriveClient } from '../../utils/drive'

// Migrasi satu kali: pindahkan lampiran lama (berita.attachment_id)
// ke tabel berita_lampiran. Idempoten — baris yang sudah ada dilewati.
export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })

  const db = useDb()

  const rows = await db
    .select({ id: berita.id, attachmentId: berita.attachmentId })
    .from(berita)
    .where(and(isNotNull(berita.attachmentId)))

  const existing = await db.select({ beritaId: beritaLampiran.beritaId }).from(beritaLampiran)
  const already = new Set(existing.map((r) => r.beritaId))

  const pending = rows.filter((r) => r.attachmentId && !already.has(r.id))

  // Ambil metadata (nama & ukuran) dari Google Drive bila tersedia
  let drive: any = null
  try { drive = await getDriveClient() } catch { drive = null }

  const toInsert = []
  for (const r of pending) {
    let name: string | null = null
    let size: number | null = null
    let mimeType: string | null = 'application/pdf'
    if (drive) {
      try {
        const meta = await drive.files.get({
          fileId: r.attachmentId!,
          fields: 'name, size, mimeType',
        })
        name = meta.data.name || null
        size = meta.data.size ? Number(meta.data.size) : null
        mimeType = meta.data.mimeType || mimeType
      } catch {
        // ignore — tetap migrasi id-nya saja
      }
    }
    toInsert.push({
      beritaId: r.id,
      fileId: r.attachmentId!,
      name,
      size,
      mimeType,
    })
  }

  if (toInsert.length) {
    await db.insert(beritaLampiran).values(toInsert)
  }

  return {
    ok: true,
    totalWithAttachment: rows.length,
    migrated: toInsert.length,
    skipped: rows.length - toInsert.length,
  }
})

