<template>
  <button ref="triggerBtn" type="button" class="hidden" :data-hs-overlay="`#${overlayId}`">open</button>
  <div :id="overlayId" class="hs-overlay hidden size-full fixed top-0 start-0 z-[90] overflow-x-hidden overflow-y-auto pointer-events-none hs-overlay-backdrop-open:bg-black/50">
    <div class="hs-overlay-open:mt-7 hs-overlay-open:opacity-100 hs-overlay-open:duration-500 mt-0 opacity-0 ease-out transition-all sm:max-w-lg sm:w-full m-3 sm:mx-auto min-h-[calc(100%-3.5rem)] flex items-center">
      <div class="w-full flex flex-col bg-[var(--surface)] border border-[var(--border)] shadow-[0_16px_40px_-12px_rgba(0,0,0,0.25)] rounded-2xl pointer-events-auto">
        <div class="flex justify-between items-center py-3 px-5 border-b border-[var(--border)]">
          <h3 class="text-[15px] font-semibold">{{ editIndex !== null ? 'Edit Peraturan' : 'Tambah Peraturan' }}</h3>
          <button ref="closeBtn" type="button" class="text-[var(--text-muted)] hover:text-[var(--text)]" :data-hs-overlay="`#${overlayId}`" aria-label="Close">
            <svg class="shrink-0 w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
          </button>
        </div>

        <div class="p-5 space-y-4">
          <div class="grid grid-cols-1 sm:grid-cols-[1fr_100px] gap-3">
            <div>
              <label class="block text-[12.5px] font-medium mb-1.5">Nama Peraturan <span class="text-red-500">*</span></label>
              <input v-model="form.nama" type="text" placeholder="e.g., Pergub NTT No. 45" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" />
            </div>
            <div>
              <label class="block text-[12.5px] font-medium mb-1.5">Tahun <span class="text-red-500">*</span></label>
              <input v-model="form.tahun" type="text" placeholder="e.g., 2023" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" />
            </div>
          </div>
          <div>
            <label class="block text-[12.5px] font-medium mb-1.5">Deskripsi</label>
            <textarea v-model="form.deskripsi" rows="3" placeholder="e.g., Kedudukan, Susunan Organisasi, Tugas dan Fungsi Dinas Pendidikan dan Kebudayaan" class="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 resize-y"></textarea>
          </div>

          <p v-if="error" class="text-[12.5px] text-red-500">{{ error }}</p>
        </div>

        <div class="flex justify-end items-center gap-x-2 py-3 px-5 border-t border-[var(--border)]">
          <button type="button" class="px-4 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] hover:bg-[var(--border)] text-[13px] font-medium transition-colors" :data-hs-overlay="`#${overlayId}`" :disabled="saving">Batal</button>
          <button type="button" class="px-4 py-2 rounded-xl bg-blue-600 text-white text-[13px] font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors" :disabled="saving || !form.nama.trim() || !form.tahun.trim()" @click="save">
            {{ saving ? 'Menyimpan...' : (editIndex !== null ? 'Simpan Perubahan' : 'Tambah Peraturan') }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const emit = defineEmits<{ saved: [peraturan: any] }>()

const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
const overlayId = `hs-dasarhukum-${uid}`
const triggerBtn = ref<HTMLButtonElement | null>(null)
const closeBtn = ref<HTMLButtonElement | null>(null)

const editIndex = ref<number | null>(null)
const form = reactive({
  nama: '',
  tahun: '',
  deskripsi: '',
})
const error = ref('')
const saving = ref(false)

function open(peraturan?: any, index?: number) {
  editIndex.value = (index !== undefined && index !== null) ? index : null
  form.nama = peraturan?.nama || ''
  form.tahun = peraturan?.tahun || ''
  form.deskripsi = peraturan?.deskripsi || ''
  error.value = ''
  ;(window as any).HSStaticMethods?.autoInit?.()
  triggerBtn.value?.click()
}

async function save() {
  if (!form.nama.trim() || !form.tahun.trim()) {
    error.value = 'Nama dan Tahun wajib diisi'
    return
  }
  saving.value = true
  error.value = ''
  try {
    const peraturan = {
      nama: form.nama.trim(),
      tahun: form.tahun.trim(),
      deskripsi: form.deskripsi.trim(),
    }
    emit('saved', peraturan)
    closeBtn.value?.click()
  } catch (e: any) {
    error.value = e?.data?.statusMessage || e?.message || 'Gagal menyimpan'
  } finally {
    saving.value = false
  }
}

defineExpose({ open })
</script>