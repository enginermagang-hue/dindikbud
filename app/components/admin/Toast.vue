<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="translate-y-2 opacity-0"
      enter-to-class="translate-y-0 opacity-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="translate-y-0 opacity-100"
      leave-to-class="translate-y-2 opacity-0"
    >
      <div
        v-if="open"
        :class="['fixed bottom-6 right-6 z-[120] flex max-w-[calc(100vw-3rem)] items-center gap-2 rounded-xl border px-4 py-3 text-sm shadow-lg', toneClass[tone]]"
        role="status"
        aria-live="polite"
      >
        <svg
          class="h-4 w-4 shrink-0"
          xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"
        >
          <path v-if="tone === 'error'" d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
          <path v-else d="M20 6 9 17l-5-5" />
        </svg>
        <span class="min-w-0">{{ message }}</span>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { onUnmounted, watch } from 'vue'

/**
 * Toast admin bersama.
 *
 * Menggantikan tiga salinan markup identik (`berita/baru.vue`,
 * `berita/[id]/edit.vue`, `profil/index.vue`) yang masing-masing mengelola
 * `showToast` + `setTimeout` sendiri — timer itu tidak pernah dibersihkan
 * sehingga bisa menembak setelah komponen dilepas.
 *
 * Warna memakai token mode gelap; `bottom-6 right-6` konsisten dengan toast
 * halaman admin lain (`PengumumanModal`, `PpidDokumenModal`).
 */
const props = withDefaults(defineProps<{
  /** Menampilkan toast. Dua arah lewat `v-model:open`. */
  open?: boolean
  message?: string
  tone?: 'success' | 'error'
  /** Lama tampil dalam milidetik; `0` = menetap sampai ditutup manual. */
  timeout?: number
}>(), {
  open: false,
  message: '',
  tone: 'success',
  timeout: 3000,
})

const emit = defineEmits<{ (e: 'update:open', value: boolean): void }>()

const toneClass = {
  success: 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300',
  error: 'border-red-200 bg-red-50 text-red-800 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300',
}

let timer: ReturnType<typeof setTimeout> | null = null

function clearTimer() {
  if (timer) {
    clearTimeout(timer)
    timer = null
  }
}

watch(
  () => [props.open, props.message, props.timeout] as const,
  ([open]) => {
    clearTimer()
    if (!open || !props.timeout) return
    timer = setTimeout(() => emit('update:open', false), props.timeout)
  },
  { immediate: true },
)

onUnmounted(clearTimer)
</script>
