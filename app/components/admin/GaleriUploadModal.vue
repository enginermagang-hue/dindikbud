<template>
  <button ref="triggerBtn" type="button" class="hidden" :data-hs-overlay="`#${overlayId}`">open</button>
  <div :id="overlayId" class="hs-overlay hidden size-full fixed top-0 start-0 z-[90] overflow-x-hidden overflow-y-auto pointer-events-none hs-overlay-backdrop-open:bg-black/50">
    <div class="hs-overlay-open:mt-7 hs-overlay-open:opacity-100 hs-overlay-open:duration-500 mt-0 opacity-0 ease-out transition-all sm:max-w-2xl sm:w-full m-3 sm:mx-auto min-h-[calc(100%-3.5rem)] flex items-center">
      <div class="w-full flex flex-col bg-[var(--surface)] border border-[var(--border)] shadow-[0_16px_40px_-12px_rgba(0,0,0,0.25)] rounded-2xl pointer-events-auto">
        <div class="flex justify-between items-center py-3 px-5 border-b border-[var(--border)]">
          <h3 class="text-[15px] font-semibold">Upload Foto</h3>
          <button ref="closeBtn" type="button" class="text-[var(--text-muted)] hover:text-[var(--text)]" :data-hs-overlay="`#${overlayId}`" aria-label="Close">
            <svg class="shrink-0 w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
          </button>
        </div>

        <div class="p-5 space-y-4">
          <div class="grid sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-[12.5px] font-medium mb-1.5">Album</label>
              <select v-model="albumId" class="w-full h-9 px-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
                <option :value="null">Tanpa Album</option>
                <option v-for="a in albums" :key="a.id" :value="a.id">{{ a.title }}</option>
              </select>
            </div>
            <div>
              <label class="block text-[12.5px] font-medium mb-1.5">Judul (untuk semua foto)</label>
              <input v-model="title" type="text" placeholder="Opsional" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" />
            </div>
            <div>
              <label class="block text-[12.5px] font-medium mb-1.5">Caption (untuk semua foto)</label>
              <input v-model="caption" type="text" placeholder="Opsional" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" />
            </div>
            <div>
              <label class="block text-[12.5px] font-medium mb-1.5">Alt Text (SEO)</label>
              <input v-model="altText" type="text" placeholder="Opsional" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" />
            </div>
            <div>
              <label class="block text-[12.5px] font-medium mb-1.5">Fotografer</label>
              <input v-model="photographer" type="text" placeholder="Opsional" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" />
            </div>
            <div>
              <label class="block text-[12.5px] font-medium mb-1.5">Tanggal Foto</label>
              <input v-model="photoDate" type="date" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" />
            </div>
            <div>
              <label class="block text-[12.5px] font-medium mb-1.5">Tags</label>
              <div class="min-h-[36px] rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-1.5 flex flex-wrap gap-1 items-center">
                <span v-for="(t, i) in tags" :key="i" class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-900 text-white text-[10px] font-medium">{{ t }} <button type="button" @click="tags.splice(i, 1)" class="text-white/70">×</button></span>
                <input v-model="tagInput" type="text" @keydown.enter.prevent="addTagUpload" placeholder="tag" class="flex-1 min-w-[80px] h-6 outline-none text-[12px] px-1 bg-transparent" />
              </div>
            </div>
            <div>
              <label class="block text-[12.5px] font-medium mb-1.5">Status</label>
              <select v-model="status" class="w-full h-9 px-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
                <option value="aktif">Aktif</option>
                <option value="arsip">Arsip</option>
              </select>
            </div>
            <div class="flex items-center gap-4">
              <label class="flex items-center gap-2 text-[12.5px]"><input type="checkbox" v-model="showInGallery" class="w-3.5 h-3.5 accent-blue-600" /> Galeri Publik</label>
              <label class="flex items-center gap-2 text-[12.5px]"><input type="checkbox" v-model="showInSlider" class="w-3.5 h-3.5 accent-blue-600" /> Slider Homepage</label>
            </div>
          </div>

          <div :id="uploaderId" :data-hs-file-upload="uploaderConfig">
            <div data-hs-file-upload-preview class="hidden">
              <div class="relative p-2 bg-[var(--surface-2)] border border-[var(--border)] rounded-xl">
                <img class="mb-2 w-full h-24 object-cover rounded-lg" src="data:," alt="" data-dz-thumbnail />
                <div class="mb-1 flex justify-between items-center gap-x-2">
                  <span class="text-xs text-[var(--text-secondary)] truncate"><span data-hs-file-upload-file-name></span></span>
                  <button type="button" class="shrink-0 text-[var(--text-muted)] hover:text-red-500" data-hs-file-upload-remove>
                    <svg class="w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /></svg>
                  </button>
                </div>
                <div class="flex w-full h-1.5 bg-slate-200 rounded-full overflow-hidden" role="progressbar" data-hs-file-upload-progress-bar>
                  <div class="flex flex-col justify-center rounded-full overflow-hidden bg-blue-600 text-xs text-white text-center whitespace-nowrap transition-all duration-500 hs-file-upload-complete:bg-emerald-500" style="width: 0" data-hs-file-upload-progress-bar-pane></div>
                </div>
              </div>
            </div>
            <div class="cursor-pointer p-8 flex justify-center bg-[var(--surface-2)] border-2 border-dashed border-[var(--border)] rounded-xl" data-hs-file-upload-trigger data-allow-mismatch="class">
              <div class="text-center">
                <svg class="shrink-0 w-9 h-9 text-[var(--text-muted)] mx-auto" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" /></svg>
                <div class="mt-2 text-sm text-[var(--text-secondary)]">
                  <span class="font-medium text-blue-600">Seret foto ke sini</span> atau klik untuk pilih
                </div>
                <p class="mt-1 text-xs text-[var(--text-muted)]">JPG/PNG max 5MB, maksimal 20 foto</p>
              </div>
            </div>
            <div class="mt-3 grid grid-cols-3 sm:grid-cols-4 gap-2 empty:gap-0" data-hs-file-upload-previews></div>
          </div>

          <p v-if="error" class="text-[12.5px] text-red-500">{{ error }}</p>
          <p v-if="uploaded.length" class="text-[12px] text-emerald-700">{{ uploaded.length }} foto siap disimpan</p>
        </div>

        <div class="flex justify-end items-center gap-x-2 py-3 px-5 border-t border-[var(--border)]">
          <button type="button" class="px-4 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] hover:bg-[var(--border)] text-[13px] font-medium transition-colors" :data-hs-overlay="`#${overlayId}`" :disabled="saving">Batal</button>
          <button type="button" class="px-4 py-2 rounded-xl bg-blue-600 text-white text-[13px] font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors" :disabled="saving || !uploaded.length" @click="save">
            {{ saving ? 'Menyimpan...' : `Simpan ${uploaded.length || ''} Foto` }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  albums: Array<{ id: number; title: string }>
}>()
const emit = defineEmits<{ saved: []; 'update:open': [boolean] }>()

const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
const overlayId = `hs-galeri-upload-${uid}`
const uploaderId = `galeri-upload-${uid}`
const triggerBtn = ref<HTMLButtonElement | null>(null)
const closeBtn = ref<HTMLButtonElement | null>(null)
const uploaderConfig = JSON.stringify({
  url: '/api/upload',
  paramName: 'file',
  acceptedFiles: 'image/*',
  maxFiles: 20,
  maxFilesize: 5,
  singleton: false,
  autoHideTrigger: false,
})

const albumId = ref<number | null>(null)
const title = ref('')
const caption = ref('')
const altText = ref('')
const photographer = ref('')
const photoDate = ref('')
const tags = ref<string[]>([])
const tagInput = ref('')
const status = ref('aktif')
const showInGallery = ref(true)
const showInSlider = ref(false)
const uploaded = ref<Array<{ driveFileId: string; name?: string; size?: number; mimeType?: string }>>([])
const error = ref('')
const saving = ref(false)
let pollTimer: ReturnType<typeof setInterval> | null = null

function getInstance() {
  const col = (window as any).$hsFileUploadCollection || []
  const el = document.getElementById(uploaderId)
  return col.find((c: any) => c?.element?.el === el)?.element
}

function syncUploads() {
  const inst = getInstance()
  const dz = inst?.dropzone
  if (!dz) return
  const current: Array<{ driveFileId: string; name?: string; size?: number; mimeType?: string }> = []
  for (const f of dz.files) {
    if (f.status === 'success' && f.xhr && f.xhr.status === 200) {
      try {
        const res = f.xhr.response
        const r = typeof res === 'string' ? JSON.parse(res) : res
        if (r?.id) current.push({ driveFileId: r.id, name: r.name, size: f.size, mimeType: f.type })
      } catch {}
    }
    if (f.status === 'error') {
      error.value = f.error || 'Upload gagal'
    }
  }
  uploaded.value = current
}

function addTagUpload() {
  const v = tagInput.value.trim()
  if (!v) return
  if (!tags.value.includes(v)) tags.value.push(v)
  tagInput.value = ''
}
function reset() {
  albumId.value = null
  title.value = ''
  caption.value = ''
  altText.value = ''
  photographer.value = ''
  photoDate.value = ''
  tags.value = []
  tagInput.value = ''
  status.value = 'aktif'
  showInGallery.value = true
  showInSlider.value = false
  uploaded.value = []
  error.value = ''
  const inst = getInstance()
  try {
    inst?.dropzone?.removeAllFiles(true)
  } catch {}
}

async function save() {
  if (!uploaded.value.length) return
  saving.value = true
  error.value = ''
  try {
    await $fetch('/api/galeri', {
      method: 'POST',
      body: {
        photos: uploaded.value.map((u) => ({
          driveFileId: u.driveFileId,
          albumId: albumId.value,
          title: title.value.trim() || null,
          caption: caption.value.trim() || null,
          altText: altText.value.trim() || null,
          photographer: photographer.value.trim() || null,
          photoDate: photoDate.value || null,
          tags: tags.value,
          status: status.value,
          showInGallery: showInGallery.value,
          showInSlider: showInSlider.value,
          size: u.size || null,
          mimeType: u.mimeType || null,
        })),
      },
    })
    reset()
    emit('saved')
    close()
  } catch (e: any) {
    error.value = e?.data?.statusMessage || e?.message || 'Gagal menyimpan foto'
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  pollTimer = setInterval(syncUploads, 700)
})
onBeforeUnmount(() => {
  if (pollTimer) clearInterval(pollTimer)
})

function open() {
  reset()
  ;(window as any).HSStaticMethods?.autoInit?.()
  triggerBtn.value?.click()
}

function close() {
  closeBtn.value?.click()
}

defineExpose({ reset, open, close })
</script>
