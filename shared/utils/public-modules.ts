/**
 * Modul publik yang bisa diaktifkan/dinonaktifkan dari admin.
 *
 * Sumber tunggal untuk klien (menu, section beranda, guard URL) dan server
 * (endpoint admin + plugin sitemap). Disimpan sebagai key-value di tabel
 * `settings` mengikuti konvensi yang sudah dipakai (`newsletter_enabled`,
 * `yt_enabled`, ...), jadi tidak perlu migrasi skema.
 *
 * Nilai selain `'false'` (termasuk key yang belum ada) dianggap AKTIF. Dengan
 * begitu deploy pertama tidak mengubah tampilan situs sama sekali.
 */

export type PublicModuleKey = 'pengumuman' | 'agenda' | 'unduhan' | 'layanan'

export interface PublicModuleDef {
  key: PublicModuleKey
  /** Key di tabel `settings`. */
  settingKey: string
  label: string
  description: string
  /** Prefix path publik yang ikut disembunyikan. */
  path: string
}

export const PUBLIC_MODULES: PublicModuleDef[] = [
  {
    key: 'pengumuman',
    settingKey: 'module_pengumuman_enabled',
    label: 'Pengumuman',
    description: 'Pengumuman resmi beserta halaman detail dan tautannya di beranda.',
    path: '/pengumuman',
  },
  {
    key: 'agenda',
    settingKey: 'module_agenda_enabled',
    label: 'Agenda',
    description: 'Agenda kegiatan, kalender, dan blok "Agenda Terdekat" di halaman berita.',
    path: '/agenda',
  },
  {
    key: 'unduhan',
    settingKey: 'module_unduhan_enabled',
    label: 'Unduhan',
    description: 'Pusat dokumen unduhan (formulir, juknis, regulasi).',
    path: '/unduhan',
  },
  {
    key: 'layanan',
    settingKey: 'module_layanan_enabled',
    label: 'Layanan Publik',
    description: 'Daftar layanan publik, halaman detail, ajuan, dan ulasan.',
    path: '/layanan',
  },
]

export const PUBLIC_MODULE_KEYS: PublicModuleKey[] = PUBLIC_MODULES.map((m) => m.key)

export const PUBLIC_MODULE_SETTING_KEYS: string[] = PUBLIC_MODULES.map((m) => m.settingKey)

/**
 * Prefix locale yang perlu dilewati saat membaca path.
 * `strategy: 'prefix_except_default'` hanya memprefix locale non-default (`en`).
 */
const LOCALE_PREFIXES = ['en']

function stripLocale(pathname: string, localePrefixes: string[]): string {
  const clean = (pathname || '/').split('?')[0]!.split('#')[0]!
  const segments = clean.split('/').filter(Boolean)
  if (segments.length && localePrefixes.includes(segments[0]!.toLowerCase())) segments.shift()
  return `/${segments.join('/')}`
}

export function moduleDef(key: PublicModuleKey): PublicModuleDef | undefined {
  return PUBLIC_MODULES.find((m) => m.key === key)
}

/** Default aktif: key belum ada atau nilainya bukan `'false'`. */
export function isModuleEnabled(
  settings: Record<string, any> | null | undefined,
  key: PublicModuleKey,
): boolean {
  const def = moduleDef(key)
  if (!def) return true
  const raw = settings?.[def.settingKey]
  if (raw === undefined || raw === null || raw === '') return true
  return String(raw).trim().toLowerCase() !== 'false'
}

/**
 * Modul pemilik sebuah pathname publik, sadar prefix locale.
 * `'/en/layanan/izin'` → `'layanan'`; `'/berita'` → `null`.
 */
export function moduleForPath(
  pathname: string | null | undefined,
  localePrefixes: string[] = LOCALE_PREFIXES,
): PublicModuleKey | null {
  if (!pathname) return null
  const normalized = stripLocale(pathname, localePrefixes)
  const first = normalized.split('/')[1]
  if (!first) return null
  const def = PUBLIC_MODULES.find((m) => m.path === `/${first}`)
  return def ? def.key : null
}

/** Ringkasan status untuk endpoint admin. */
export function resolveModuleStates(settings: Record<string, any> | null | undefined) {
  return PUBLIC_MODULES.map((m) => ({
    key: m.key,
    settingKey: m.settingKey,
    label: m.label,
    description: m.description,
    path: m.path,
    enabled: isModuleEnabled(settings, m.key),
  }))
}
