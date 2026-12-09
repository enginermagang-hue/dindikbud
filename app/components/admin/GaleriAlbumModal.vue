<template>
  <button ref="triggerBtn" type="button" class="hidden" :data-hs-overlay="`#${overlayId}`">open</button>
  <div :id="overlayId" class="hs-overlay hidden size-full fixed top-0 start-0 z-[90] overflow-x-hidden overflow-y-auto pointer-events-none hs-overlay-backdrop-open:bg-black/50">
    <div class="hs-overlay-open:mt-7 hs-overlay-open:opacity-100 hs-overlay-open:duration-500 mt-0 opacity-0 ease-out transition-all sm:max-w-lg sm:w-full m-3 sm:mx-auto min-h-[calc(100%-3.5rem)] flex items-center">
      <div class="w-full flex flex-col bg-[var(--surface)] border border-[var(--border)] shadow-[0_16px_40px_-12px_rgba(0,0,0,0.25)] rounded-2xl pointer-events-auto">
        <div class="flex justify-between items-center py-3 px-5 border-b border-[var(--border)]">
          <h3 class="text-[15px] font-semibold">{{ editId ? 'Edit Album' : 'Album Baru' }}</h3>
          <button ref="closeBtn" type="button" class="text-[var(--text-muted)] hover:text-[var(--text)]" :data-hs-overlay="`#${overlayId}`" aria-label="Close">
            <svg class="shrink-0 w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
          </button>
        </div>

        <div class="p-5 space-y-3">
          <div>
            <label class="block text-[12.5px] font-medium mb-1.5">Judul Album <span class="text-red-500">*</span></label>
            <input v-model="form.title" type="text" placeholder="Contoh: Kegiatan Peringatan Hardiknas" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" />
          </div>
          <div>
            <label class="block text-[12.5px] font-medium mb-1.5">Deskripsi</label>
            <textarea v-model="form.description" rows="3" placeholder="Opsional" class="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"></textarea>
          </div>
          <div>
            <label class="block text-[12.5px] font-medium mb-1.5">Status</label>
            <select v-model="form.status" class="w-full h-9 px-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
              <option value="aktif">Aktif</option>
              <option value="arsip">Arsip</option>
            </select>
          </div>

          <div>
            <label class="block text-[12.5px] font-medium mb-1.5">Cover Album</label>
            <div v-if="coverPreview" class="relative w-32 h-24 rounded-xl overflow-hidden border border-[var(--border)] mb-2">
              <img :src="coverPreview" alt="" class="w-full h-full object-cover" />
              <button type="button" class="absolute top-1 right-1 w-6 h-6 rounded-lg bg-black/60 text-white flex items-center justify-center" @click="removeCover" aria-label="Hapus cover">
                <svg class="w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
              </button>
            </div>
            <div :id="uploaderId" :data-hs-file-upload="uploaderConfig">
              <div data-hs-file-upload-preview class="hidden">
                <div class="relative p-2 bg-[var(--surface-2)] border border-[var(--border)] rounded-xl">
                  <img class="mb-2 w-full h-24 object-cover rounded-lg" src="data:," alt="" data-dz-thumbnail />
                  <span class="text-xs text-[var(--text-secondary)] truncate"><span data-hs-file-upload-file-name></span></span>
                </div>
              </div>
              <div class="cursor-pointer p-4 flex justify-center bg-[var(--surface-2)] border-2 border-dashed border-[var(--border)] rounded-xl" data-hs-file-upload-trigger data-allow-mismatch="class">
                <div class="text-center text-sm text-[var(--text-secondary)]">
                  <span class="font-medium text-blue-600">Pilih cover</span> (opsional)
                </div>
              </div>
              <div class="mt-2 grid grid-cols-3 gap-2 empty:hidden" data-hs-file-upload-previews></div>
            </div>
          </div>

          <p v-if="error" class="text-[12.5px] text-red-500">{{ error }}</p>
        </div>

        <div class="flex justify-end items-center gap-x-2 py-3 px-5 border-t border-[var(--border)]">
          <button type="button" class="px-4 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] hover:bg-[var(--border)] text-[13px] font-medium transition-colors" :data-hs-overlay="`#${overlayId}`" :disabled="saving">Batal</button>
          <button type="button" class="px-4 py-2 rounded-xl bg-blue-600 text-white text-[13px] font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors" :disabled="saving" @click="save">
            {{ saving ? 'Menyimpan...' : 'Simpan' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const emit = defineEmits<{ saved: []; 'update:open': [boolean] }>()

const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
const overlayId = `hs-galeri-album-${uid}`
const uploaderId = `galeri-album-cover-${uid}`
const triggerBtn = ref<HTMLButtonElement | null>(null)
const closeBtn = ref<HTMLButtonElement | null>(null)
const uploaderConfig = JSON.stringify({
  url: '/api/upload',
  paramName: 'file',
  acceptedFiles: 'image/*',
  maxFiles: 1,
  maxFilesize: 5,
  singleton: true,
  autoHideTrigger: false,
})

const editId = ref<number | null>(null)
const form = reactive({ title: '', description: '', coverImageId: '', status: 'aktif' })
const coverPreview = ref('')
const error = ref('')
const saving = ref(false)
let pollTimer: ReturnType<typeof setInterval> | null = null

function getInstance() {
  const col = (window as any).$hsFileUploadCollection || []
  const el = document.getElementById(uploaderId)
  return col.find((c: any) => c?.element?.el === el)?.element
}

function syncCover() {
  const dz = getInstance()?.dropzone
  if (!dz) return
  for (const f of dz.files) {
    if (f.status === 'success' && f.xhr && f.xhr.status === 200) {
      try {
        const res = f.xhr.response
        const r = typeof res === 'string' ? JSON.parse(res) : res
        if (r?.id) {
          form.coverImageId = r.id
          coverPreview.value = r.imageLink || `/api/media/${r.id}`
        }
      } catch {}
    }
    if (f.status === 'error') error.value = f.error || 'Upload gagal'
  }
}

function open(album?: any) {
  editId.value = album?.id || null
  form.title = album?.title || ''
  form.description = album?.description || ''
  form.coverImageId = album?.coverImageId || ''
  form.status = album?.status || 'aktif'
  coverPreview.value = album?.coverImageId ? `/api/media/${album.coverImageId}` : ''
  error.value = ''
  try {
    getInstance()?.dropzone?.removeAllFiles(true)
  } catch {}
  ;(window as any).HSStaticMethods?.autoInit?.()
  triggerBtn.value?.click()
}

function removeCover() {
  form.coverImageId = ''
  coverPreview.value = ''
  try {
    getInstance()?.dropzone?.removeAllFiles(true)
  } catch {}
}

async function save() {
  if (!form.title.trim()) {
    error.value = 'Judul album wajib diisi'
    return
  }
  saving.value = true
  error.value = ''
  try {
    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      coverImageId: form.coverImageId || null,
      status: form.status,
    }
    if (editId.value) {
      await $fetch(`/api/galeri/albums/${editId.value}`, { method: 'PUT', body: payload })
    } else {
      await $fetch('/api/galeri/albums', { method: 'POST', body: payload })
    }
    emit('saved')
    closeBtn.value?.click()
  } catch (e: any) {
    error.value = e?.data?.statusMessage || e?.message || 'Gagal menyimpan album'
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  pollTimer = setInterval(syncCover, 700)
})
onBeforeUnmount(() => {
  if (pollTimer) clearInterval(pollTimer)
})

defineExpose({ open })
</script>
