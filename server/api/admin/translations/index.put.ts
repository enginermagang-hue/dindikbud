import { z } from 'zod'
import { and, eq } from 'drizzle-orm'
import { useDb } from '../../../utils/db'
import { translations } from '../../../db/schema'
import { TRANSLATABLE_FIELDS } from '../../../utils/i18n-content'
import { logActivity } from '../../../utils/activity-log'

const schema = z.object({
  entity: z.string().min(1),
  entityId: z.union([z.string(), z.number()]),
  field: z.string().min(1),
  value: z.string().nullable().optional(),
})

// Entity -> modul pada log aktivitas admin.
const ACTIVITY_MODUL: Record<string, string> = {
  berita: 'berita',
  kategori: 'berita',
  layanan: 'layanan',
  faq: 'layanan',
  pengumuman: 'pengumuman',
  agenda: 'agenda',
  galeri_albums: 'galeri',
  galeri_fotos: 'galeri',
  downloads: 'unduhan',
  ppid_dokumen: 'pengaturan',
  slider: 'pengaturan',
  settings: 'pengaturan',
  profil: 'pengaturan',
}

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })

  const body = await readValidatedBody(event, schema.parse)
  const entity = body.entity.trim()
  const field = body.field.trim()
  const entityId = String(body.entityId).trim()
  const fields = TRANSLATABLE_FIELDS[entity]
  if (!fields) throw createError({ statusCode: 400, statusMessage: 'Entity tidak dikenal' })
  if (!fields.includes(field)) {
    throw createError({ statusCode: 400, statusMessage: `Field ${field} tidak bisa diterjemahkan` })
  }
  if (!entityId) throw createError({ statusCode: 400, statusMessage: 'id wajib diisi' })

  const value = (body.value ?? '').trim()
  const db = useDb()

  if (!value) {
    // Nilai kosong = hapus terjemahan, konten Indonesia kembali dipakai.
    await db.delete(translations).where(and(
      eq(translations.entity, entity),
      eq(translations.entityId, entityId),
      eq(translations.field, field),
      eq(translations.locale, 'en'),
    ))
  } else {
    await db
      .insert(translations)
      .values({ entity, entityId, field, locale: 'en', value })
      .onConflictDoUpdate({
        target: [translations.entity, translations.entityId, translations.field, translations.locale],
        set: { value, updatedAt: new Date().toISOString() },
      })
  }

  await logActivity(event, {
    userId: session.user.id,
    userName: session.user.name,
    userRole: session.user.role,
    aksi: 'update',
    modul: ACTIVITY_MODUL[entity] || 'sistem',
    description: `${value ? 'Menyimpan' : 'Menghapus'} terjemahan EN ${entity}#${entityId} (${field})`,
    entityType: entity,
    entityId,
  })

  return { ok: true, entity, entityId, field, value: value || null }
})