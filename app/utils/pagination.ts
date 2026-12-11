/**
 * Logika pagination murni (tanpa Vue).
 *
 * Dipisahkan dari `usePagination` supaya bisa diuji tanpa mount komponen.
 * Sebelumnya potongan kode ini disalin identik di 10 halaman admin.
 */

/** Jumlah halaman minimum 1 agar UI tidak menampilkan "0 dari 0". */
export function totalPagesOf(total: number, pageSize: number): number {
  return Math.max(1, Math.ceil(total / Math.max(1, pageSize)))
}

/**
 * Nomor halaman yang ditampilkan: selalu halaman 1 & terakhir, plus tetangga
 * halaman aktif. Bila total <= 7 semua nomor ditampilkan tanpa celah.
 */
export function pageNumbersOf(page: number, totalPages: number): number[] {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1)
  const set = new Set<number>([1, totalPages])
  for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) set.add(i)
  return Array.from(set).sort((a, b) => a - b)
}

/** Potong array untuk halaman aktif. */
export function slicePage<T>(rows: readonly T[], page: number, pageSize: number): T[] {
  const start = (page - 1) * Math.max(1, pageSize)
  return rows.slice(start, start + Math.max(1, pageSize))
}
