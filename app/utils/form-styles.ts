/**
 * Token styling untuk elemen form admin.
 *
 * Semua class Tailwind ditulis sebagai literal di file ini supaya pemindai
 * `@source` Tailwind v4 tetap menemukannya saat build. Komponen form admin
 * (`app/components/admin/form/*`) membaca dari sini dan tidak boleh menulis
 * class kontrol sendiri — itulah satu-satunya cara agar tampilan konsisten.
 *
 * Warna wajib memakai variabel tema (`--surface`, `--border`, `--text`, ...)
 * agar mode gelap ikut bekerja. Jangan memakai `bg-white` atau `slate-*`.
 */

export type ControlSize = 'sm' | 'md' | 'lg'
export type ControlTone = 'neutral' | 'invalid'
export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'warning' | 'link'

/** Satu opsi pada `AdminFormSelect`. */
export interface SelectOption {
  value: string | number
  label: string
}

/** Satu kartu pilihan pada `AdminFormOptionCards`. */
export interface OptionCard {
  value: string | number
  title: string
  description?: string
  /** Emoji atau karakter ikon singkat. */
  icon?: string
}

/** Satu berkas hasil unggah, dipakai `AdminFormUpload`. */
export interface UploadedFile {
  /** `id` media dari endpoint unggah. */
  id: string | number
  name: string
  size?: number
  mimeType?: string
  /** URL publik untuk pratinjau (gambar). */
  previewUrl?: string
  /** URL unduh/lihat dari endpoint unggah (mis. Google Drive). */
  url?: string
}

/** Bentuk dasar semua kontrol: input, textarea, select. */
export const controlBase
  = 'w-full rounded-xl border bg-[var(--surface-2)] text-[var(--text)] outline-none transition-colors '
  + 'placeholder:text-[var(--text-muted)] '
  + 'disabled:cursor-not-allowed disabled:bg-[var(--surface)] disabled:text-[var(--text-muted)]'

const controlSizes: Record<ControlSize, string> = {
  sm: 'h-9 px-3 text-[13px]',
  md: 'h-11 px-3.5 text-[13.5px]',
  lg: 'h-12 px-4 text-[15px]',
}

const controlTones: Record<ControlTone, string> = {
  neutral: 'border-[var(--border)] focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10',
  invalid: 'border-red-400 focus:border-red-500 focus:ring-4 focus:ring-red-500/10',
}

/**
 * Class lengkap untuk satu kontrol.
 *
 * @param size  `sm` untuk baris filter/tabel, `md` untuk form modal (default),
 *              `lg` untuk field utama.
 * @param tone  `invalid` menyalakan cincin fokus merah.
 */
export function controlClass(
  size: ControlSize = 'md',
  tone: ControlTone = 'neutral',
  extra = '',
): string {
  return [controlBase, controlSizes[size], controlTones[tone], extra]
    .filter(Boolean)
    .join(' ')
}

/** Textarea memakai padding vertikal, bukan tinggi tetap. */
export function textareaClass(
  tone: ControlTone = 'neutral',
  extra = '',
): string {
  return [
    'w-full rounded-xl border bg-[var(--surface-2)] text-[var(--text)] outline-none transition-colors',
    'px-3.5 py-2.5 text-[13.5px] leading-relaxed placeholder:text-[var(--text-muted)]',
    'disabled:cursor-not-allowed disabled:bg-[var(--surface)] disabled:text-[var(--text-muted)]',
    controlTones[tone],
    extra,
  ]
    .filter(Boolean)
    .join(' ')
}

/**
 * Class checkbox native.
 *
 * Dipakai `AdminFormCheckbox`, dan juga checkbox tanpa label di dalam tabel
 * (pilih baris / pilih semua) yang tidak mungkin memakai komponen berlabel.
 */
export const checkboxClass
  = 'h-4 w-4 shrink-0 cursor-pointer rounded border-[var(--border)] text-blue-600 '
  + 'focus:ring-2 focus:ring-blue-500/20'

/** Label standar di atas kontrol. */
export const labelClass
  = 'block text-[12px] font-semibold tracking-wide uppercase text-[var(--text-secondary)]'

/** Keterangan bantu di bawah kontrol. */
export const hintClass = 'text-[11.5px] text-[var(--text-muted)]'

/** Pesan kesalahan di bawah kontrol. */
export const errorClass = 'text-[11.5px] text-red-500'

/** Penghitung karakter di sisi kanan label. */
export const counterClass = 'text-[11px] tabular-nums text-[var(--text-muted)]'

/** Penanda wajib isi pada label. */
export const requiredMarkClass = 'text-red-500'

/** Kartu section form. */
export const sectionCardClass
  = 'bg-[var(--surface)] rounded-xl border border-[var(--border)] shadow-sm'

/** Baris aksi (simpan/batal) di footer modal atau bawah form. */
export const actionBarClass = 'flex flex-wrap items-center justify-end gap-2'

const buttonBase
  = 'inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-colors '
  + 'outline-none focus-visible:ring-4 focus-visible:ring-blue-500/20 '
  + 'disabled:cursor-not-allowed disabled:opacity-50'

const buttonVariants: Record<ButtonVariant, string> = {
  primary: 'bg-blue-600 text-white hover:bg-blue-700 shadow-sm shadow-blue-200',
  secondary: 'border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:bg-[var(--surface-2)]',
  ghost: 'text-[var(--text-secondary)] hover:bg-[var(--surface-2)]',
  danger: 'bg-red-600 text-white hover:bg-red-700',
  /** Aksen peringatan (mis. "Ajukan Review" untuk penulis). */
  warning: 'bg-amber-500 text-white hover:bg-amber-600 shadow-sm shadow-amber-200',
  /** Tautan bergaya teks, tanpa kotak dan tanpa tinggi tetap. */
  link: 'text-blue-600 hover:underline underline-offset-2',
}

const buttonSizes: Record<ControlSize, string> = {
  sm: 'h-9 px-3.5 text-[13px]',
  md: 'h-10 px-4 text-[13px]',
  lg: 'h-11 px-5 text-[14px]',
}

/**
 * Class lengkap untuk satu tombol.
 *
 * @param sizeClass Menggantikan class ukuran. Dipakai tombol mikro non-form
 *                  (mis. tombol panah daftar langkah berukuran 7×7).
 */
export function buttonClass(
  variant: ButtonVariant = 'primary',
  size: ControlSize = 'md',
  block = false,
  sizeClass = '',
): string {
  const sizing = sizeClass || (variant === 'link' ? 'h-auto px-0' : buttonSizes[size])
  return [buttonBase, buttonVariants[variant], sizing, block ? 'w-full' : '']
    .filter(Boolean)
    .join(' ')
}
