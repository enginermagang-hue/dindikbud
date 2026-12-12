/**
 * Peta status terpusat untuk panel admin.
 *
 * Sebelumnya setiap halaman menulis `statusClass()` sendiri: 10 fungsi dengan
 * 5 gaya berbeda, sebagian memakai `gray-*` sementara yang lain `slate-*`, dan
 * empat halaman (agenda, ulasan, permohonan PPID, ajuan layanan) tidak punya
 * varian `dark:` sama sekali sehingga badge-nya tak terbaca di mode gelap.
 *
 * Semua class Tailwind ditulis sebagai literal agar pemindai `@source`
 * Tailwind v4 tetap menemukannya saat build.
 */

export type StatusTone = 'success' | 'info' | 'warning' | 'danger' | 'neutral' | 'accent'

/** Class badge (latar + teks + border) per tone. */
export const statusToneClass: Record<StatusTone, string> = {
  success: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20',
  info: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20',
  warning: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20',
  danger: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20',
  neutral: 'bg-[var(--surface-2)] text-[var(--text-secondary)] border-[var(--border)]',
  accent: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-500/10 dark:text-indigo-400 dark:border-indigo-500/20',
}

/** Class titik penanda di dalam badge. */
export const statusDotClass: Record<StatusTone, string> = {
  success: 'bg-emerald-500',
  info: 'bg-blue-500',
  warning: 'bg-amber-500',
  danger: 'bg-red-500',
  neutral: 'bg-[var(--text-muted)]',
  accent: 'bg-indigo-500',
}

/** Warna angka pada `AdminStatCard`. */
export const statusTextClass: Record<StatusTone, string> = {
  success: 'text-emerald-600 dark:text-emerald-400',
  info: 'text-blue-600 dark:text-blue-400',
  warning: 'text-amber-600 dark:text-amber-400',
  danger: 'text-red-600 dark:text-red-400',
  neutral: 'text-[var(--text)]',
  accent: 'text-indigo-600 dark:text-indigo-400',
}

/**
 * Status mentah -> tone. Kunci dinormalisasi ke huruf kecil.
 *
 * Mencakup domain yang ditemukan di panel admin: publikasi (berita, pengumuman,
 * galeri, PPID), pengaduan, permohonan layanan, ulasan, agenda, dan prioritas.
 */
const STATUS_TONES: Record<string, StatusTone> = {
  // publikasi
  published: 'success',
  publish: 'success',
  aktif: 'success',
  active: 'success',
  live: 'success',
  terbit: 'success',
  approved: 'success',
  disetujui: 'success',
  draft: 'neutral',
  arsip: 'neutral',
  archived: 'neutral',
  diarsipkan: 'neutral',
  nonaktif: 'neutral',
  inactive: 'neutral',
  scheduled: 'info',
  terjadwal: 'info',
  menunggu: 'warning',
  pending: 'warning',
  review: 'warning',
  kadaluarsa: 'warning',
  kedaluwarsa: 'warning',
  expired: 'warning',
  // pengaduan / permohonan / ulasan
  baru: 'warning',
  new: 'warning',
  diproses: 'info',
  proses: 'info',
  processing: 'info',
  selesai: 'success',
  done: 'success',
  completed: 'success',
  ditolak: 'danger',
  rejected: 'danger',
  dibatalkan: 'danger',
  cancelled: 'danger',
  canceled: 'danger',
  spam: 'danger',
  // agenda
  berlangsung: 'success',
  // prioritas
  mendesak: 'danger',
  tinggi: 'danger',
  high: 'danger',
  sedang: 'warning',
  normal: 'info',
  rendah: 'neutral',
  low: 'neutral',
}

/** Tone untuk sebuah status. Status tak dikenal jadi `neutral`. */
export function resolveStatusTone(status?: string | null): StatusTone {
  const key = String(status ?? '').trim().toLowerCase()
  return STATUS_TONES[key] ?? 'neutral'
}

/**
 * Label tampilan untuk sebuah status.
 *
 * Urutan pencarian: peta kustom (kunci lowercase, lalu kunci apa adanya),
 * kemudian kapitalisasi huruf pertama.
 */
export function resolveStatusLabel(
  status?: string | null,
  labels?: Record<string, string>,
): string {
  const raw = String(status ?? '')
  if (!raw) return '—'
  if (labels) {
    const lower = raw.trim().toLowerCase()
    if (labels[lower]) return labels[lower]
    if (labels[raw]) return labels[raw]
  }
  return raw.charAt(0).toUpperCase() + raw.slice(1)
}
