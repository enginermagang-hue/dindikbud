import { onBeforeUnmount, onMounted, watch } from 'vue'
import type { Ref } from 'vue'

/**
 * Menyambung `<textarea>` yang sudah memakai atribut Preline
 * `data-hs-textarea-auto-height` dengan dua kondisi yang tidak ditangani
 * plugin-nya.
 *
 * Preline 4.2.0 (`src/plugins/textarea-auto-height/core.ts`) hanya mendengar
 * event `input` pada elemen. Akibatnya tinggi tidak menyesuaikan saat nilai
 * diisi secara programatik — restore draft autosave, hidrasi data server di
 * halaman edit, atau pengisian otomatis — maupun saat viewport berubah
 * (font judul 28px -> 32px di breakpoint `lg` mengubah jumlah baris).
 *
 * Solusinya mengirim ulang event `input` (jalur publik plugin) supaya plugin
 * mengukur sendiri. Jangan memanggil method privat seperti `textareaSetHeight`.
 *
 * Catatan: jangan pakai untuk textarea di dalam `AdminFormPanel` — panel
 * memakai `v-show` dan `isParentHidden()` Preline tidak mengenali
 * `display: none` biasa, sehingga `scrollHeight` terbaca 0.
 */
export function useTextareaAutoHeight(
  el: Ref<HTMLTextAreaElement | null | undefined>,
  value: Ref<string> | (() => string),
  opts: { delay?: number } = {},
) {
  const delay = opts.delay ?? 120
  let timer: ReturnType<typeof setTimeout> | null = null

  /** Minta plugin mengukur ulang sekarang juga. */
  function measure() {
    el.value?.dispatchEvent(new Event('input'))
  }

  function schedule() {
    if (timer) clearTimeout(timer)
    timer = setTimeout(measure, delay)
  }

  function cancel() {
    if (timer) clearTimeout(timer)
    timer = null
  }

  // Menangkap perubahan programatik: restore draft, hidrasi `initial`,
  // dan pengisian otomatis (mis. judul SEO dari judul berita).
  watch(value, schedule)

  onMounted(() => {
    window.addEventListener('resize', schedule)
    // Satu pengukuran awal: saat elemen baru muncul lewat navigasi
    // client-side, Preline mungkin belum sempat mengukur.
    schedule()
  })

  onBeforeUnmount(() => {
    window.removeEventListener('resize', schedule)
    cancel()
  })

  return { measure, schedule }
}
