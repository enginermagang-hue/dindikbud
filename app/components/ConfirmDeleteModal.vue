<template>
  <button type="button" ref="triggerBtn" class="hidden" :data-hs-overlay="`#${overlayId}`">open</button>
  <div :id="overlayId" class="hs-overlay hidden size-full fixed top-0 start-0 z-[90] overflow-x-hidden overflow-y-auto pointer-events-none hs-overlay-backdrop-open:bg-black/50">
    <div class="hs-overlay-open:mt-7 hs-overlay-open:opacity-100 hs-overlay-open:duration-500 mt-0 opacity-0 ease-out transition-all sm:max-w-md sm:w-full m-3 sm:mx-auto min-h-[calc(100%-3.5rem)] flex items-center">
      <div class="w-full flex flex-col bg-[var(--surface)] border border-[var(--border)] shadow-[0_16px_40px_-12px_rgba(0,0,0,0.25)] rounded-2xl pointer-events-auto">
        <div class="flex justify-between items-center py-3 px-5 border-b border-[var(--border)]">
          <h3 class="text-[15px] font-semibold text-[var(--text)]">{{ title }}</h3>
          <button type="button" class="text-[var(--text-muted)] hover:text-[var(--text)]" :data-hs-overlay="`#${overlayId}`" aria-label="Close" @click="emit('update:open', false)">
            <svg class="shrink-0 w-4 h-4" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        </div>
        <div class="p-5">
          <p class="text-[13.5px] text-[var(--text-secondary)]">{{ message }}</p>
        </div>
        <div class="flex justify-end items-center gap-x-2 py-3 px-5 border-t border-[var(--border)]">
          <button type="button" class="px-4 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] hover:bg-[var(--border)] text-[13px] font-medium transition-colors" :data-hs-overlay="`#${overlayId}`" @click="emit('update:open', false)" :disabled="loading">
            Batal
          </button>
          <button type="button" @click="emit('confirm')" :disabled="loading" class="px-4 py-2 rounded-xl bg-red-600 text-white text-[13px] font-semibold hover:bg-red-700 disabled:opacity-50 transition-colors inline-flex items-center gap-2">
            <svg v-if="loading" class="w-4 h-4 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4z"></path>
            </svg>
            {{ confirmText }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onBeforeUnmount, watch, ref } from 'vue'

const props = withDefaults(defineProps<{
  open: boolean
  title?: string
  message?: string
  confirmText?: string
  loading?: boolean
  overlayId?: string
}>(), {
  title: 'Hapus data?',
  message: 'Tindakan ini tidak dapat dibatalkan.',
  confirmText: 'Hapus',
  loading: false,
  overlayId: 'hs-confirm-delete-modal',
})

const emit = defineEmits<{
  (e: 'update:open', value: boolean): void
  (e: 'confirm'): void
  (e: 'cancel'): void
}>()

const triggerBtn = ref<HTMLButtonElement | null>(null)

function getEl() {
  return document.getElementById(props.overlayId)
}

function fallbackClose() {
  const el = getEl()
  if (!el) return
  el.classList.remove('open', 'opened')
  el.classList.add('hidden')
  const backdrop = document.getElementById(`${props.overlayId}-backdrop`)
  if (backdrop) backdrop.remove()
  document.body.style.overflow = ''
}

function onOverlayClose() {
  emit('update:open', false)
}

onMounted(() => {
  // @ts-ignore
  window.HSStaticMethods?.autoInit?.()
  // @ts-ignore
  window.HSOverlay?.autoInit?.()
  const el = getEl()
  if (el) el.addEventListener('close.hs.overlay', onOverlayClose)
})

onBeforeUnmount(() => {
  const el = getEl()
  if (el) el.removeEventListener('close.hs.overlay', onOverlayClose)
})

watch(() => props.open, (val) => {
  if (val) {
    // @ts-ignore
    window.HSStaticMethods?.autoInit?.()
    // @ts-ignore
    window.HSOverlay?.autoInit?.()
    setTimeout(() => {
      triggerBtn.value?.click()
    }, 0)
  } else {
    // @ts-ignore
    window.HSOverlay?.close?.(`#${props.overlayId}`)
    setTimeout(fallbackClose, 0)
  }
})
</script>