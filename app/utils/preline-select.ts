/**
 * Jembatan antara `AdminFormSelect` dan Preline advanced select.
 *
 * Preline menyembunyikan `<select>` native lalu membangun sendiri wrapper,
 * toggle, dropdown, dan input pencarian dari konfigurasi `ISelectOptions`.
 * Semua keputusan yang bisa diuji tanpa DOM (ambang search, pemetaan class,
 * konversi nilai) dikumpulkan di sini supaya `Select.vue` tinggal memanggil.
 */

import type { ControlSize, ControlTone, SelectOption } from './form-styles'
import {
  selectChevronMarkup,
  selectDropdownClass,
  selectEmptyClass,
  selectOptionClass,
  selectSearchClass,
  selectSearchWrapperClass,
  selectToggleClass,
} from './form-styles'

/** Jumlah opsi yang otomatis memunculkan kolom pencarian. */
export const DEFAULT_SEARCH_THRESHOLD = 10

/** Placeholder input pencarian di dalam dropdown. */
export const DEFAULT_SEARCH_PLACEHOLDER = 'Cari…'

/** Teks saat pencarian tidak menemukan opsi apa pun. */
export const DEFAULT_SEARCH_EMPTY_TEXT = 'Tidak ada hasil'

/** Bentuk minimal `<option>` yang dibutuhkan perhitungan ambang. */
export interface SelectOptionLike {
  value: string
  disabled?: boolean
}

/**
 * Hitung opsi nyata, yaitu selain `<option value="">` (placeholder atau
 * "Semua …"). Opsi kosong sengaja tidak dihitung supaya filter dengan 4
 * pilihan tidak tiba-tiba mendapat kotak pencarian.
 */
export function countSearchableOptions(options: readonly SelectOptionLike[]): number {
  return options.filter(option => option.value !== '').length
}

/** `threshold` 0 atau negatif berarti pencarian tidak pernah diaktifkan. */
export function shouldEnableSearch(
  optionCount: number,
  threshold: number = DEFAULT_SEARCH_THRESHOLD,
): boolean {
  return threshold > 0 && optionCount > threshold
}

/** Input `buildSelectConfig`; semua opsional supaya mudah diuji. */
export interface SelectConfigInput {
  size?: ControlSize
  tone?: ControlTone
  placeholder?: string
  /** Jumlah opsi nyata, lihat `countSearchableOptions`. */
  optionCount: number
  searchThreshold?: number
  searchPlaceholder?: string
  searchNoResultText?: string
  /** Class dari pemanggil (`w-auto`, `max-w-[180px]`, `mb-4`, ...). */
  wrapperClasses?: string
}

/**
 * Bentuk konfigurasi yang dikirim ke `new HSSelect(el, config)`.
 *
 * Hanya kunci yang dipakai aplikasi ini; sisanya memakai default Preline.
 */
export interface SelectConfig {
  placeholder: string
  hasSearch: boolean
  searchPlaceholder: string
  searchNoResultText: string
  searchNoResultClasses: string
  searchMatchMode: 'substring'
  minSearchLength: number
  optionAllowEmptyOption: true
  toggleTag: string
  toggleClasses: string
  dropdownClasses: string
  optionClasses: string
  searchWrapperClasses: string
  searchClasses: string
  extraMarkup: string
  wrapperClasses?: string
  dropdownScope: 'parent'
}

/**
 * Susun konfigurasi Preline dari props komponen.
 *
 * Catatan penting:
 * - `toggleTag` memakai `<button type="button">` karena toggle bawaan Preline
 *   adalah `<div>` tanpa `tabindex`/`role`. Dengan `<button>` kontrol bisa
 *   difokuskan keyboard dan `<label for>` dari `AdminFormField` bekerja.
 * - `optionAllowEmptyOption: true` wajib: banyak pemanggil memakai
 *   `<option value="">Semua …</option>` untuk mereset filter. Tanpa ini Preline
 *   membuang opsi tersebut sehingga filter tidak bisa dikosongkan lagi.
 * - `searchMatchMode: 'substring'` menggantikan default `chars-sequence`
 *   (fuzzy) yang terasa acak untuk pencarian nama.
 */
export function buildSelectConfig(input: SelectConfigInput): SelectConfig {
  const {
    size = 'md',
    tone = 'neutral',
    placeholder = '',
    optionCount,
    searchThreshold = DEFAULT_SEARCH_THRESHOLD,
    searchPlaceholder = DEFAULT_SEARCH_PLACEHOLDER,
    searchNoResultText = DEFAULT_SEARCH_EMPTY_TEXT,
    wrapperClasses,
  } = input

  return {
    placeholder,
    hasSearch: shouldEnableSearch(optionCount, searchThreshold),
    searchPlaceholder,
    searchNoResultText,
    searchNoResultClasses: selectEmptyClass,
    searchMatchMode: 'substring',
    minSearchLength: 0,
    optionAllowEmptyOption: true,
    toggleTag: '<button type="button"></button>',
    toggleClasses: selectToggleClass(size, tone),
    dropdownClasses: selectDropdownClass,
    optionClasses: selectOptionClass,
    searchWrapperClasses: selectSearchWrapperClass,
    searchClasses: selectSearchClass,
    extraMarkup: selectChevronMarkup,
    wrapperClasses,
    dropdownScope: 'parent',
  }
}

/** Modifier `v-model.number` yang diteruskan Vue ke komponen. */
export interface SelectModelModifiers {
  number?: boolean
}

/**
 * Ubah nilai `string` dari `<select>` menjadi nilai model yang benar.
 *
 * Urutan prioritas meniru `v-model` Vue pada `<select>`:
 * 1. opsi terstruktur (`:options`) — kembalikan tipe aslinya (`number` tetap
 *    `number`), supaya `v-model="form.status"` tidak berubah jadi string;
 * 2. nilai asli opsi DOM (`option._value`, dipakai Vue untuk `:value` non-string);
 * 3. `v-model.number` — `parseFloat` seperti `looseToNumber` milik Vue;
 * 4. string apa adanya.
 */
export function resolveModelValue(
  rawValue: string,
  options?: readonly SelectOption[],
  modifiers: SelectModelModifiers = {},
  domValue?: { value: unknown } | null,
): string | number {
  const matched = options?.find(option => String(option.value) === rawValue)
  if (matched) return matched.value

  if (domValue) return domValue.value as string | number

  if (modifiers.number) {
    const parsed = Number.parseFloat(rawValue)
    return Number.isNaN(parsed) ? rawValue : parsed
  }

  return rawValue
}
