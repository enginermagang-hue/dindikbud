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
            <label class="block text-[12.5px] font-medium mb-1.5">Jenis Peraturan</label>
            <select v-model="form.jenis" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
              <option value="">Pilih jenis</option>
              <option value="Undang-Undang">Undang-Undang</option>
              <option value="Peraturan Pemerintah">Peraturan Pemerintah</option>
              <option value="Peraturan Gubernur">Peraturan Gubernur</option>
              <option value="Permendikbudristek">Permendikbudristek</option>
              <option value="Peraturan Menteri">Peraturan Menteri</option>
              <option value="Lainnya">Lainnya</option>
            </select>
          </div>
          <div>
            <label class="block text-[12.5px] font-medium mb-1.5">File PDF</label>

            <div v-if="form.file_url" class="flex items-center gap-3 p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] mb-2">
              <div class="w-9 h-9 rounded-lg bg-red-50 border border-red-200 flex items-center justify-center text-red-600 shrink-0">
                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 1-2 2v16a2 2 0 0 1 2 2h12a2 2 0 0 1 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
              </div>
              <div class="flex-1 min-w-0">
                <div class="text-[12.5px] font-medium truncate">{{ form.file_name || 'Dokumen PDF' }}</div>
                <div class="text-[11px] text-[var(--text-muted)]">{{ form.ukuran || 'PDF' }}</div>
              </div>
              <a :href="form.file_url" target="_blank" rel="noopener" class="text-[11px] font-medium text-blue-600 hover:underline shrink-0">Lihat</a>
              <button type="button" class="w-7 h-7 rounded-lg bg-red-50 text-red-600 flex items-center justify-center hover:bg-red-100 shrink-0" aria-label="Hapus file" @click="removeFile">
                <svg class="w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
              </button>
            </div>

            <div :id="uploaderId" :data-hs-file-upload="uploaderConfig">
              <div data-hs-file-upload-preview class="hidden">
                <div class="relative p-2 bg-[var(--surface-2)] border border-[var(--border)] rounded-xl mb-2">
                  <div class="flex items-center gap-2">
                    <div class="w-8 h-8 rounded-lg bg-red-50 border border-red-200 flex items-center justify-center text-red-600 shrink-0">
                      <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 1-2 2v16a2 2 0 0 1 2 2h12a2 2 0 0 1 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                    </div>
                    <div class="flex-1 min-w-0">
                      <span class="text-[12px] font-medium truncate block"><span data-hs-file-upload-file-name></span></span>
                    </div>
                    <button type="button" class="text-[var(--text-muted)] hover:text-red-500" data-hs-file-upload-remove aria-label="Hapus">
                      <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
                    </button>
                  </div>
                  <div class="flex w-full h-1.5 bg-[var(--surface-2)] rounded-full overflow-hidden mt-2" role="progressbar" aria-valuenow="0" aria-valuemin="0" aria-valuemax="100" data-hs-file-upload-progress-bar>
                    <div class="flex flex-col justify-center rounded-full overflow-hidden bg-blue-600 text-xs text-white text-center whitespace-nowrap transition-all duration-500 hs-file-upload-complete:bg-emerald-500" style="width: 0" data-hs-file-upload-progress-bar-pane></div>
                  </div>
                </div>
              </div>
              <div class="border-2 border-dashed border-[var(--border)] rounded-xl p-4 flex items-center justify-center gap-2 text-[13px] text-[var(--text-muted)] cursor-pointer hover:border-blue-400 hover:text-blue-600 transition-colors" data-hs-file-upload-trigger data-allow-mismatch="class">
                <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>
                Upload file PDF
              </div>
              <div class="mt-2 empty:mt-0" data-hs-file-upload-previews></div>
            </div>
            <p class="text-[11px] text-[var(--text-muted)] mt-1">PDF, maks 5MB.</p>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-[12.5px] font-medium mb-1.5">Nama File</label>
              <input v-model="form.file_name" type="text" placeholder="Otomatis dari file" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" />
            </div>
            <div>
              <label class="block text-[12.5px] font-medium mb-1.5">Ukuran</label>
              <input v-model="form.ukuran" type="text" placeholder="e.g., 2.4 MB" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" />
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
const uploaderId = `dasar-hukum-upload-${uid}`
const uploaderConfig = JSON.stringify({
  url: '/api/upload',
  paramName: 'file',
  acceptedFiles: '.pdf',
  maxFiles: 1,
  maxFilesize: 5,
  singleton: true,
  autoHideTrigger: false,
})
const triggerBtn = ref<HTMLButtonElement | null>(null)
const closeBtn = ref<HTMLButtonElement | null>(null)

const editIndex = ref<number | null>(null)
const form = reactive({
  nama: '',
  tahun: '',
  deskripsi: '',
  jenis: '',
  file_url: '',
  file_name: '',
  ukuran: '',
})
const error = ref('')
const saving = ref(false)

function getUploader() {
  const col = (window as any).$hsFileUploadCollection || []
  const el = document.getElementById(uploaderId)
  return col.find((c: any) => c?.element?.el === el)?.element
}

function formatSize(bytes: number): string {
  if (!bytes) return ''
  const mb = bytes / (1024 * 1024)
  return mb >= 1 ? `${mb.toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`
}

function syncUpload() {
  const dz = getUploader()?.dropzone
  if (!dz) return
  for (const file of [...dz.files]) {
    if (file.status === 'success' && file.xhr && file.xhr.status === 200) {
      try {
        const res = file.xhr.response
        const r = typeof res === 'string' ? JSON.parse(res) : res
        if (r?.id) {
          form.file_url = r.contentLink || r.downloadLink || r.viewLink || `/api/media/${r.id}`
          form.file_name = r.name || file.name || 'Dokumen PDF'
          form.ukuran = formatSize(file.size || 0)
          try { dz.removeAllFiles(true) } catch {}
          break
        }
      } catch {}
    }
    if (file.status === 'error') {
      error.value = file.error || 'Upload gagal'
    }
  }
}

function removeFile() {
  form.file_url = ''
  form.file_name = ''
  form.ukuran = ''
  try { getUploader()?.dropzone?.removeAllFiles(true) } catch {}
}

let uploadPoll: ReturnType<typeof setInterval> | null = null

onMounted(() => {
  uploadPoll = setInterval(syncUpload, 700)
})

onBeforeUnmount(() => {
  if (uploadPoll) clearInterval(uploadPoll)
})

function open(peraturan?: any, index?: number) {
  editIndex.value = (index !== undefined && index !== null) ? index : null
  form.nama = peraturan?.nama || ''
  form.tahun = peraturan?.tahun || ''
  form.deskripsi = peraturan?.deskripsi || ''
  form.jenis = peraturan?.jenis || ''
  form.file_url = peraturan?.file_url || ''
  form.file_name = peraturan?.file_name || ''
  form.ukuran = peraturan?.ukuran || ''
  error.value = ''
  ;(window as any).HSStaticMethods?.autoInit?.()
  triggerBtn.value?.click()
  setTimeout(() => {
    try {
      if (!getUploader()) (window as any).HSStaticMethods?.autoInit?.(['file-upload'])
      getUploader()?.dropzone?.removeAllFiles(true)
    } catch {}
  }, 200)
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
      jenis: form.jenis.trim(),
      file_url: form.file_url.trim(),
      file_name: form.file_name.trim(),
      ukuran: form.ukuran.trim(),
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