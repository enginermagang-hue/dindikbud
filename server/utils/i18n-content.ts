import { and, eq, inArray } from 'drizzle-orm'
import { getCookie, getHeader, getQuery, type H3Event } from 'h3'
import { useDb } from './db'
import { translations } from '../db/schema'

export type ContentLocale = 'id' | 'en'

/**
 * Field yang boleh diterjemahkan per entitas.
 * Dipakai untuk validasi API admin sekaligus dokumentasi bentuk data.
 */
export const TRANSLATABLE_FIELDS: Record<string, string[]> = {
  berita: ['title', 'excerpt', 'content', 'source', 'seoTitle', 'seoDescription'],
  kategori: ['name', 'description'],
  pengumuman: ['title', 'content', 'nomor', 'penandatangan', 'jabatan'],
  layanan: ['title', 'description', 'content', 'requirements', 'procedure', 'serviceTime', 'cost', 'contact'],
  faq: ['question', 'answer', 'category'],
  galeri_albums: ['title', 'description'],
  galeri_fotos: ['title', 'caption', 'description', 'altText', 'photographer'],
  agenda: ['title', 'description', 'location', 'organizer', 'checklist'],
  downloads: ['title', 'description', 'category'],
  ppid_dokumen: ['title', 'description', 'grup', 'subGrup'],
  slider: ['title', 'description', 'altText', 'buttonText', 'badge', 'metaDate', 'metaLocation', 'secondaryText'],
  profil: ['value'],
  settings: ['value'],
}

const COOKIE_KEY = 'i18n_redirected'

/**
 * Menentukan bahasa konten untuk satu request API.
 *
 * Urutan: query `?locale=` (untuk pratinjau/override), cookie `i18n_redirected`
 * (di-set middleware locale-detect dan language switcher), lalu path `Referer`
 * sebagai cadangan, terakhir `id`.
 */
export function resolveContentLocale(event: H3Event): ContentLocale {
  const query = getQuery(event)
  const explicit = String(query.locale || '').toLowerCase()
  if (explicit === 'en' || explicit.startsWith('en-')) return 'en'
  if (explicit === 'id' || explicit.startsWith('id-')) return 'id'

  const referer = String(getHeader(event, 'referer') || '')
  const refererPath = (() => {
    if (!referer) return ''
    try {
      return new URL(referer).pathname
    } catch {
      return ''
    }
  })()

  // Panel admin selalu memakai konten asli (Indonesia) agar editor tidak
  // tanpa sengaja menyimpan teks Inggris ke tabel utama.
  if (refererPath.startsWith('/admin')) return 'id'

  const cookie = getCookie(event, COOKIE_KEY)
  if (cookie === 'en') return 'en'
  if (cookie === 'id') return 'id'

  if (refererPath === '/en' || refererPath.startsWith('/en/')) return 'en'
  return 'id'
}

interface ApplyOptions {
  /** Kolom id pada row (default `id`). */
  idKey?: string
  /** Peta field terjemahan -> nama kolom pada row (default sama). */
  targetKeys?: Record<string, string>
}

/**
 * Menimpa field pada daftar row dengan terjemahan yang tersimpan.
 * Row asli tidak diubah (dikembalikan sebagai salinan).
 */
export async function applyTranslations<T extends Record<string, any>>(
  rows: T[],
  entity: string,
  locale: ContentLocale,
  options: ApplyOptions = {},
): Promise<T[]> {
  if (!rows?.length || locale === 'id') return rows
  const idKey = options.idKey || 'id'
  const ids = rows
    .map((row) => row?.[idKey])
    .filter((id) => id !== null && id !== undefined && id !== '')
    .map(String)
  if (!ids.length) return rows

  const db = useDb()
  let records: Array<{ entityId: string; field: string; value: string | null }>
  try {
    records = await db
      .select({
        entityId: translations.entityId,
        field: translations.field,
        value: translations.value,
      })
      .from(translations)
      .where(and(
        eq(translations.entity, entity),
        eq(translations.locale, locale),
        inArray(translations.entityId, ids),
      ))
  } catch {
    // Tabel terjemahan belum di-push ke database: tampilkan konten asli.
    return rows
  }
  if (!records.length) return rows

  const byId = new Map<string, Record<string, string>>()
  for (const record of records) {
    if (record.value === null || record.value === undefined || record.value === '') continue
    const bucket = byId.get(record.entityId) || {}
    bucket[record.field] = record.value
    byId.set(record.entityId, bucket)
  }
  if (!byId.size) return rows

  const targetKeys = options.targetKeys
  return rows.map((row) => {
    const fields = byId.get(String(row?.[idKey]))
    if (!fields) return row
    const merged: Record<string, any> = { ...row }
    for (const [field, value] of Object.entries(fields)) {
      const target = targetKeys?.[field] || field
      merged[target] = value
    }
    return merged as T
  })
}

/**
 * Versi key-value (tabel `settings` dan `profil`): hanya key yang sudah ada
 * yang ditimpa, sehingga terjemahan tidak menambah key baru ke response.
 */
export async function applyKeyValueTranslations<T extends Record<string, any>>(
  data: T,
  entity: string,
  locale: ContentLocale,
): Promise<T> {
  if (!data || locale === 'id') return data
  const db = useDb()
  let records: Array<{ entityId: string; value: string | null }>
  try {
    records = await db
      .select({
        entityId: translations.entityId,
        value: translations.value,
      })
      .from(translations)
      .where(and(eq(translations.entity, entity), eq(translations.locale, locale)))
  } catch {
    // Tabel terjemahan belum tersedia: pakai konten asli.
    return data
  }
  if (!records.length) return data

  const merged: Record<string, any> = { ...data }
  for (const record of records) {
    if (record.value === null || record.value === undefined || record.value === '') continue
    if (record.entityId in merged) merged[record.entityId] = record.value
  }
  return merged as T
}

/**
 * Menerjemahkan kolom hasil join: row membawa kunci referensi (`idKey`)
 * dan kolom tampilan (`targetKey`) yang harus diganti versi terjemahannya.
 */
async function applyJoinedTranslations<T extends Record<string, any>>(
  rows: T[],
  entity: string,
  locale: ContentLocale,
  options: { idKey: string; field: string; targetKey: string },
): Promise<T[]> {
  if (locale === 'id' || !rows?.length) return rows
  const referenced = rows.filter((row) => row && row[options.idKey] !== null && row[options.idKey] !== undefined)
  if (!referenced.length) return rows
  const translated = await applyTranslations(referenced, entity, locale, {
    idKey: options.idKey,
    targetKeys: { [options.field]: options.targetKey },
  })
  const byId = new Map<string, T>()
  for (const row of translated) byId.set(String(row[options.idKey]), row)
  return rows.map((row) => {
    if (!row || row[options.idKey] == null) return row
    return byId.get(String(row[options.idKey])) || row
  })
}

/** Nama kategori pada baris hasil join berita + kategori. */
export function applyCategoryTranslations<T extends Record<string, any>>(rows: T[], locale: ContentLocale) {
  return applyJoinedTranslations(rows, 'kategori', locale, {
    idKey: 'categoryId',
    field: 'name',
    targetKey: 'categoryName',
  })
}

/** Judul album pada baris hasil join galeri_fotos + galeri_albums. */
export function applyAlbumTranslations<T extends Record<string, any>>(rows: T[], locale: ContentLocale) {
  return applyJoinedTranslations(rows, 'galeri_albums', locale, {
    idKey: 'albumId',
    field: 'title',
    targetKey: 'albumTitle',
  })
}

/** Ambil seluruh terjemahan satu entitas dalam satu locale (dipakai API admin). */
export async function getTranslationMap(
  entity: string,
  entityId: string | number,
  locale: ContentLocale = 'en',
) {
  const db = useDb()
  const records = await db
    .select({
      field: translations.field,
      value: translations.value,
    })
    .from(translations)
    .where(and(
      eq(translations.entity, entity),
      eq(translations.entityId, String(entityId)),
      eq(translations.locale, locale),
    ))
  const map: Record<string, string> = {}
  for (const record of records) {
    if (record.value !== null && record.value !== undefined) map[record.field] = record.value
  }
  return map
}