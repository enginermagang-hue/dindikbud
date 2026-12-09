/**
 * useStickyToolbar — pola toolbar filter sticky yang seragam untuk halaman publik.
 *
 * Cara pakai (contoh: halaman Unduhan):
 * ```vue
 * <template>
 *   <div ref="sentinel" class="h-px w-full" aria-hidden="true"></div>
 *   <div
 *     :class="[
 *       'sticky top-[var(--header-h)] z-20',
 *       stuck
 *         ? 'w-full bg-white/95 backdrop-blur-xl border-b border-slate-200 shadow-[0_2px_20px_rgba(0,0,0,0.03)]'
 *         : 'max-w-[1160px] mx-auto px-4 md:px-6'
 *     ]"
 *   >
 *     <div
 *       :class="stuck
 *         ? 'max-w-[1160px] mx-auto px-4 md:px-6 py-2.5 flex flex-col md:flex-row md:items-center gap-2.5'
 *         : '-mt-6 bg-white rounded-2xl border border-slate-200 shadow-[0_16px_40px_-20px_rgba(15,23,42,0.35)] p-2.5 flex flex-col md:flex-row md:items-center gap-2.5'"
 *     >
 *       <!-- kontrol filter -->
 *     </div>
 *   </div>
 * </template>
 *
 * <script setup lang="ts">
 * const { stuck, sentinel } = useStickyToolbar()
 * </script>
 * ```
 */
/** Sama dengan --header-h di main.css (36px utility bar + 73px baris utama). */
const HEADER_HEIGHT = 109

export function useStickyToolbar(rootMarginTop = `-${HEADER_HEIGHT}px`) {
  const stuck = ref(false)
  const sentinel = ref<HTMLElement | null>(null)

  onMounted(() => {
    if (!sentinel.value) return
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return
        stuck.value = !entry.isIntersecting
      },
      { threshold: 0, rootMargin: `${rootMarginTop} 0px 0px 0px` },
    )
    obs.observe(sentinel.value)
    onUnmounted(() => obs.disconnect())
  })

  return { stuck, sentinel }
}
