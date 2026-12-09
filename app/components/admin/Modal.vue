<template>
  <button ref="triggerBtn" type="button" class="hidden" :data-hs-overlay="`#${overlayId}`">open</button>

  <div
    :id="overlayId"
    class="hs-overlay hidden size-full fixed top-0 start-0 z-[90] overflow-x-hidden overflow-y-auto pointer-events-none hs-overlay-backdrop-open:bg-black/50"
  >
    <div
      class="hs-overlay-open:mt-7 hs-overlay-open:opacity-100 hs-overlay-open:duration-500 mt-0 opacity-0 ease-out transition-all sm:w-full m-3 sm:mx-auto min-h-[calc(100%-3.5rem)] flex items-center"
      :class="widthClass"
    >
      <div
        class="w-full flex flex-col bg-[var(--surface)] border border-[var(--border)] shadow-[0_24px_60px_-20px_rgba(15,23,42,0.5)] rounded-2xl pointer-events-auto overflow-hidden max-h-[92vh]"
        role="dialog"
        aria-modal="true"
        :aria-label="title || undefined"
        tabindex="-1"
      >
        <div v-if="title || $slots.title || $slots.header" class="px-6 py-5 border-b border-[var(--border)] flex items-start justify-between gap-3 shrink-0">
          <div class="min-w-0">
            <slot name="header">
              <h3 class="text-[16px] font-bold text-[var(--text)]">
                <slot name="title">{{ title }}</slot>
              </h3>
              <p v-if="subtitle" class="text-[12px] text-[var(--text-secondary)] mt-0.5">{{ subtitle }}</p>
            </slot>
          </div>
          <button
            ref="closeBtn"
            type="button"
            class="w-8 h-8 shrink-0 rounded-full bg-[var(--surface-2)] flex items-center justify-center hover:bg-[var(--border)] text-[var(--text-muted)]"
            :data-hs-overlay="`#${overlayId}`"
            aria-label="Tutup"
            @click="close"
          >
            <svg class="shrink-0 w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        </div>

        <div class="flex-1 overflow-y-auto px-6 py-5" :class="bodyClass">
          <slot />
        </div>

        <div v-if="$slots.footer" class="px-6 py-4 border-t border-[var(--border)] bg-[var(--surface-2)] flex items-center justify-end gap-2 shrink-0">
          <slot name="footer" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = withDefaults(defineProps<{
  title?: string
  subtitle?: string
  /** Lebar maksimum kartu modal. */
  size?: 'sm' | 'md' | 'lg' | 'xl'
  /** Class tambahan untuk body (mis. `space-y-5`). */
  bodyClass?: string
}>(), {
  title: '',
  subtitle: '',
  size: 'md',
  bodyClass: 'space-y-5',
})

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'open'): void
}>()

const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
const overlayId = `admin-modal-${uid}`
const triggerBtn = ref<HTMLButtonElement | null>(null)
const closeBtn = ref<HTMLButtonElement | null>(null)
const isOpen = ref(false)

/**
 * Kunci gulir, jebakan fokus, Escape, dan pemulihan fokus ditangani Preline
 * (`overlay.js`: `document.body.style.overflow`, `HSAccessibilityObserver`).
 * Menambahkan `useScrollLock`/`useFocusTrap` di sini akan bertabrakan dengan
 * Preline saat modal ditutup, jadi shell sengaja tidak memakainya.
 */

const widthClass = computed(() => {
  if (props.size === 'sm') return 'sm:max-w-md'
  if (props.size === 'lg') return 'sm:max-w-[720px]'
  if (props.size === 'xl') return 'sm:max-w-[900px]'
  return 'sm:max-w-[640px]'
})

function autoInit() {
  ;(window as any).HSStaticMethods?.autoInit?.()
}

/** Membuka modal. Argumen diabaikan; dipakai agar `open(row)` dari halaman tetap valid. */
function open(_data?: unknown) {
  autoInit()
  isOpen.value = true
  triggerBtn.value?.click()
  emit('open')
}

function close() {
  if (!isOpen.value) return
  isOpen.value = false
  closeBtn.value?.click()
  emit('close')
}

function onKeydown(event: KeyboardEvent) {
  // Preline sudah menutup overlay saat Escape; ini hanya jaring pengaman bila
  // overlay belum ter-init (mis. autoInit gagal).
  if (event.key !== 'Escape' || !isOpen.value) return
  const el = document.getElementById(overlayId)
  if (el?.classList.contains('open')) return
  isOpen.value = false
  emit('close')
}

/** Preline menutup overlay lewat tombol `data-hs-overlay`; sinkronkan state kita. */
function onOverlayClose() {
  if (!isOpen.value) return
  isOpen.value = false
  emit('close')
}

onMounted(() => {
  autoInit()
  document.addEventListener('keydown', onKeydown)
  const el = document.getElementById(overlayId)
  el?.addEventListener('close.hs.overlay', onOverlayClose)
})

onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKeydown)
  const el = document.getElementById(overlayId)
  el?.removeEventListener('close.hs.overlay', onOverlayClose)
})

watch(() => props.title, () => autoInit())

defineExpose({ open, close, overlayId })
</script>
