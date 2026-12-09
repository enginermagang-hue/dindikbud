<template>
  <AdminModal
    ref="modal"
    title="Setting Slider"
    subtitle="Ukuran wrapper & animasi zoom"
    size="md"
    body-class="space-y-4"
    @close="resetForm"
  >
    <div
      v-if="toast"
      class="flex items-center gap-2 rounded-xl border p-3 text-[13px]"
      :class="toastType === 'error'
        ? 'border-red-200 bg-red-50 text-red-600 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400'
        : 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400'"
    >
      <span class="font-medium">{{ toast }}</span>
    </div>

    <AdminFormField label="Lebar Wrapper">
      <AdminFormSelect v-model="widthMode">
        <option value="standard">Standar</option>
        <option value="fullwidth">Fullwidth</option>
      </AdminFormSelect>
    </AdminFormField>

    <AdminFormGrid :columns="2">
      <AdminFormField label="Tinggi Mobile (px)">
        <AdminFormInput v-model.number="heightMobile" type="number" min="120" max="1200" />
      </AdminFormField>

      <AdminFormField label="Tinggi Desktop (px)">
        <AdminFormInput v-model.number="heightDesktop" type="number" min="120" max="1200" />
      </AdminFormField>

      <AdminFormField label="Font Judul Mobile (px)">
        <AdminFormInput v-model.number="titleFontMobile" type="number" min="12" max="64" />
      </AdminFormField>

      <AdminFormField label="Font Judul Desktop (px)">
        <AdminFormInput v-model.number="titleFontDesktop" type="number" min="12" max="80" />
      </AdminFormField>

      <AdminFormField label="Font Deskripsi Mobile (px)">
        <AdminFormInput v-model.number="descFontMobile" type="number" min="10" max="32" />
      </AdminFormField>

      <AdminFormField label="Font Deskripsi Desktop (px)">
        <AdminFormInput v-model.number="descFontDesktop" type="number" min="10" max="40" />
      </AdminFormField>
    </AdminFormGrid>

    <AdminFormToggle v-model="zoomEnabled" label="Aktifkan animasi Zoom (ken-burns)" />

    <template #footer>
      <AdminFormActions
        :saving="saving"
        :error="error"
        save-text="Simpan Pengaturan"
        @save="save"
        @cancel="modal?.close()"
      />
    </template>
  </AdminModal>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const emit = defineEmits<{ saved: [] }>()

const modal = ref<{ open: (data?: unknown) => void, close: () => void } | null>(null)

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

function resetForm() {
  error.value = ''
  toast.value = ''
}

function open() {
  error.value = ''
  toast.value = ''
  loadSettings()
  modal.value?.open()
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
