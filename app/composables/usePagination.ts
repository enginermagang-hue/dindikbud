import { pageNumbersOf, slicePage, totalPagesOf } from '~/utils/pagination'

export interface UsePaginationOptions {
  /** Jumlah baris per halaman awal. */
  pageSize?: number
  /**
   * Sumber yang perubahannya harus mereset halaman ke 1 (mis. kata kunci
   * pencarian dan filter). Tanpa ini, filter yang mempersempit daftar bisa
   * meninggalkan pengguna di halaman kosong.
   */
  resetOn?: () => unknown
}

/**
 * State pagination untuk tabel admin.
 *
 * Menggantikan blok `page` / `pageSize` / `totalPages` / `pageNumbers` /
 * `prevPage` / `nextPage` yang sebelumnya disalin di 10 halaman.
 */
export function usePagination<T>(source: MaybeRefOrGetter<T[]>, opts: UsePaginationOptions = {}) {
  const page = ref(1)
  const pageSize = ref(opts.pageSize ?? 10)

  const rows = computed(() => toValue(source) || [])
  const total = computed(() => rows.value.length)
  const totalPages = computed(() => totalPagesOf(total.value, pageSize.value))
  const pageNumbers = computed(() => pageNumbersOf(page.value, totalPages.value))
  const paged = computed(() => slicePage(rows.value, page.value, pageSize.value))

  // Halaman aktif bisa jadi tidak valid setelah filter berubah atau baris dihapus.
  watch(totalPages, (tp) => {
    if (page.value > tp) page.value = tp
  })

  if (opts.resetOn) {
    watch(opts.resetOn, () => {
      page.value = 1
    })
  }

  function prev() {
    if (page.value > 1) page.value--
  }

  function next() {
    if (page.value < totalPages.value) page.value++
  }

  return { page, pageSize, rows, total, totalPages, pageNumbers, paged, prev, next }
}
