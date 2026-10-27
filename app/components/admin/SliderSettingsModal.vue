<template>
  <button ref="triggerBtn" type="button" class="hidden" :data-hs-overlay="`#${overlayId}`">open</button>
  <div :id="overlayId" class="hs-overlay hidden size-full fixed top-0 start-0 z-[90] overflow-x-hidden overflow-y-auto pointer-events-none hs-overlay-backdrop-open:bg-black/50">
    <div class="hs-overlay-open:mt-4 hs-overlay-open:opacity-100 hs-overlay-open:duration-500 mt-0 opacity-0 ease-out transition-all sm:max-w-[560px] sm:w-full m-3 sm:mx-auto min-h-[calc(100%-3.5rem)]">
      <div class="w-full flex flex-col bg-[var(--surface)] border border-[var(--border)] shadow-2xl rounded-2xl pointer-events-auto max-h-[92vh] overflow-hidden">
        <div class="px-6 py-4 border-b border-[var(--border)] flex items-center justify-between">
          <div>
            <div class="text-[16px] font-bold">Setting Slider</div>
            <div class="text-[12px] text-[var(--text-muted)]">Ukuran wrapper & animasi zoom</div>
          </div>
          <button ref="closeBtn" type="button" class="w-8 h-8 rounded-full bg-[var(--surface-2)] flex items-center justify-center hover:bg-[var(--border)]" :data-hs-overlay="`#${overlayId}`" aria-label="Close">
            <svg class="shrink-0 w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
          </button>
        </div>

        <div class="flex-1 overflow-y-auto p-6 space-y-4">
          <div v-if="toast" class="p-3 rounded-xl text-[13px] border flex items-center gap-2" :class="toastType === 'error' ? 'bg-red-50 text-red-600 border-red-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200'">
            <span class="font-medium">{{ toast }}</span>
          </div>
          <div v-if="error" class="p-3 rounded-xl bg-red-50 text-red-600 text-[13px] border border-red-200">{{ error }}</div>

          <div>
            <label class="text-[12px] font-semibold">Lebar Wrapper</label>
            <select v-model="widthMode" class="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
              <option value="standard">Standar</option>
              <option value="fullwidth">Fullwidth</option>
            </select>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="text-[12px] font-semibold">Tinggi Mobile (px)</label>
              <input v-model.number="heightMobile" type="number" min="120" max="1200" class="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" />
            </div>
            <div>
              <label class="text-[12px] font-semibold">Tinggi Desktop (px)</label>
              <input v-model.number="heightDesktop" type="number" min="120" max="1200" class="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" />
            </div>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="text-[12px] font-semibold">Font Judul Mobile (px)</label>
              <input v-model.number="titleFontMobile" type="number" min="12" max="64" class="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" />
            </div>
            <div>
              <label class="text-[12px] font-semibold">Font Judul Desktop (px)</label>
              <input v-model.number="titleFontDesktop" type="number" min="12" max="80" class="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" />
            </div>
            <div>
              <label class="text-[12px] font-semibold">Font Deskripsi Mobile (px)</label>
              <input v-model.number="descFontMobile" type="number" min="10" max="32" class="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" />
            </div>
            <div>
              <label class="text-[12px] font-semibold">Font Deskripsi Desktop (px)</label>
              <input v-model.number="descFontDesktop" type="number" min="10" max="40" class="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" />
            </div>
          </div>
          <label class="flex items-center gap-2 text-[12.5px] cursor-pointer">
            <input v-model="zoomEnabled" type="checkbox" class="w-4 h-4" /> Aktifkan animasi Zoom (ken-burns)
          </label>
        </div>

        <div class="px-6 py-4 border-t border-[var(--border)] flex items-center justify-end gap-2">
          <button type="button" class="h-9 px-4 rounded-xl border border-[var(--border)] text-[13px] font-medium hover:bg-[var(--surface-2)]" :data-hs-overlay="`#${overlayId}`">Batal</button>
          <button type="button" @click="save" :disabled="saving" class="h-9 px-4 rounded-xl bg-blue-600 text-white text-[13px] font-semibold hover:bg-blue-700 disabled:opacity-60 inline-flex items-center gap-2">
            <svg v-if="saving" class="w-4 h-4 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path>
            </svg>
            {{ saving ? 'Menyimpan...' : 'Simpan Pengaturan' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const props = defineProps<{ overlayId?: string }>()
const emit = defineEmits<{ saved: [] }>()
const overlayId = props.overlayId || 'slider-settings-modal'

const triggerBtn = ref<HTMLButtonElement | null>(null)
const closeBtn = ref<HTMLButtonElement | null>(null)
const saving = ref(false)
const error = ref('')
const toast = ref('')
const toastType = ref<'success' | 'error'>('success')

const widthMode = ref('standard')
const heightMobile = ref(360)
const heightDesktop = ref(460)
const titleFontMobile = ref(20)
const titleFontDesktop = ref(32)
const descFontMobile = ref(13)
const descFontDesktop = ref(16)
const zoomEnabled = ref(true)

function open() {
  error.value = ''
  toast.value = ''
  loadSettings()
  ;(window as any).HSStaticMethods?.autoInit?.()
  triggerBtn.value?.click()
}

async function loadSettings() {
  try {
    const s: any = await $fetch('/api/settings')
    widthMode.value = s?.slider_wrapper_width_mode || 'standard'
    heightMobile.value = Number(s?.slider_wrapper_height_mobile) || 360
    heightDesktop.value = Number(s?.slider_wrapper_height_desktop) || 460
    titleFontMobile.value = Number(s?.slider_title_font_size_mobile) || 20
    titleFontDesktop.value = Number(s?.slider_title_font_size_desktop) || 32
    descFontMobile.value = Number(s?.slider_desc_font_size_mobile) || 13
    descFontDesktop.value = Number(s?.slider_desc_font_size_desktop) || 16
    zoomEnabled.value = (s?.slider_zoom_enabled ?? 'true') !== 'false'
  } catch (e) { console.error(e) }
}

async function save() {
  saving.value = true
  error.value = ''
  toast.value = ''
  try {
    await $fetch('/api/settings', { method: 'PUT', body: {
      slider_wrapper_width_mode: widthMode.value,
      slider_wrapper_height_mobile: String(heightMobile.value),
      slider_wrapper_height_desktop: String(heightDesktop.value),
      slider_title_font_size_mobile: String(titleFontMobile.value),
      slider_title_font_size_desktop: String(titleFontDesktop.value),
      slider_desc_font_size_mobile: String(descFontMobile.value),
      slider_desc_font_size_desktop: String(descFontDesktop.value),
      slider_zoom_enabled: zoomEnabled.value ? 'true' : 'false',
    } })
    toastType.value = 'success'
    toast.value = 'Pengaturan disimpan'
    setTimeout(() => { toast.value = '' }, 3000)
    emit('saved')
  } catch (e: any) {
    console.error(e)
    error.value = e?.data?.statusMessage || e?.message || 'Gagal menyimpan'
    toastType.value = 'error'
    toast.value = 'Gagal menyimpan pengaturan'
    setTimeout(() => { toast.value = '' }, 3000)
  } finally {
    saving.value = false
  }
}

defineExpose({ open })
</script>