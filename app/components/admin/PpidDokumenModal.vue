<template>
  <button ref="triggerBtn" type="button" class="hidden" :data-hs-overlay="`#${overlayId}`">open</button>
  <div :id="overlayId" class="hs-overlay hidden size-full fixed top-0 start-0 z-[90] overflow-x-hidden overflow-y-auto pointer-events-none hs-overlay-backdrop-open:bg-black/50">
    <div class="hs-overlay-open:mt-4 hs-overlay-open:opacity-100 hs-overlay-open:duration-500 mt-0 opacity-0 ease-out transition-all sm:max-w-[860px] sm:w-full m-3 sm:mx-auto min-h-[calc(100%-3.5rem)]">
      <div class="w-full flex flex-col bg-[var(--surface)] border border-[var(--border)] shadow-2xl rounded-2xl pointer-events-auto max-h-[92vh] overflow-hidden">
        <div class="px-6 py-4 border-b border-[var(--border)] flex items-center justify-between">
          <div>
            <div class="text-[16px] font-bold">{{ editId ? 'Edit Dokumen PPID' : 'Tambah Dokumen PPID' }}</div>
            <div class="text-[12px] text-[var(--text-secondary)]">Daftar Informasi Publik (DIP)</div>
          </div>
          <button ref="closeBtn" type="button" class="w-8 h-8 rounded-full bg-[var(--surface-2)] flex items-center justify-center hover:bg-[var(--border)]" :data-hs-overlay="`#${overlayId}`" aria-label="Close">
            <svg class="shrink-0 w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
          </button>
        </div>

        <div class="flex-1 overflow-y-auto grid lg:grid-cols-[1.3fr_0.8fr]">
          <div class="p-6 space-y-4 border-r border-[var(--border)]">
            <div>
              <label class="text-[12px] font-semibold">Kategori *</label>
              <div class="mt-1 grid grid-cols-2 gap-1.5">
                <button v-for="k in kategoriOptions" :key="k.slug" type="button" @click="form.kategori = k.slug"
                  :class="['text-[11.5px] px-2.5 py-2 rounded-lg border text-left leading-tight', form.kategori === k.slug ? 'bg-slate-900 text-white border-slate-900' : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text)] hover:bg-[var(--surface-2)]']">
                  {{ k.short }}
                </button>
              </div>
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="text-[12px] font-semibold">Grup</label>
                <input v-model="form.grup" type="text" placeholder="RENCANA KERJA" class="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)] placeholder:text-[var(--text-muted)] px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" />
              </div>
              <div>
                <label class="text-[12px] font-semibold">Sub Grup</label>
                <input v-model="form.subGrup" type="text" placeholder="Unit kerja / kolom" class="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)] placeholder:text-[var(--text-muted)] px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" />
              </div>
            </div>

            <div>
              <label class="text-[12px] font-semibold">Judul Dokumen *</label>
              <input v-model="form.title" type="text" placeholder="Contoh: Laporan Tahunan 2025" class="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)] placeholder:text-[var(--text-muted)] px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" />
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="text-[12px] font-semibold">Tahun</label>
                <input v-model="form.tahun" type="text" placeholder="2026" class="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)] placeholder:text-[var(--text-muted)] px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" />
              </div>
              <div>
                <label class="text-[12px] font-semibold">Urutan</label>
                <input v-model.number="form.order" type="number" class="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)] placeholder:text-[var(--text-muted)] px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" />
              </div>
            </div>

            <div>
              <label class="text-[12px] font-semibold">Deskripsi</label>
              <textarea v-model="form.description" rows="3" placeholder="Keterangan singkat dokumen..." class="mt-1 w-full px-3 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)] placeholder:text-[var(--text-muted)] text-[13px] focus:outline-none resize-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"></textarea>
            </div>
          </div>

          <div class="p-6 bg-[var(--surface-2)] space-y-4">
            <div>
              <label class="text-[12px] font-semibold">File Dokumen (PDF/DOC/XLS max 10MB)</label>
              <div
                @click="fileInput?.click()"
                @dragover.prevent="dragOver = true"
                @dragleave.prevent="dragOver = false"
                @drop.prevent="onDrop"
                :class="['mt-2 border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-colors', dragOver ? 'border-blue-500 bg-blue-50' : 'border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-2)]']"
              >
                <div class="w-10 h-10 mx-auto rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                  <svg class="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>
                </div>
                <div class="mt-2 text-[13px] font-medium">{{ uploading ? 'Mengunggah...' : 'Drag & drop / klik browse' }}</div>
                <input ref="fileInput" type="file" hidden @change="onFileSelect" />
              </div>
              <p v-if="fileError" class="text-[12px] text-red-500 mt-1">{{ fileError }}</p>

              <div v-if="fileName" class="mt-2 flex items-center gap-2 p-2 rounded-lg bg-[var(--surface)] border border-[var(--border)]">
                <div class="w-7 h-7 rounded bg-red-50 border border-red-200 flex items-center justify-center text-red-600">
                  <svg class="w-[14px] h-[14px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 1-2 2v16a2 2 0 0 1 2 2h12a2 2 0 0 1 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                </div>
                <div class="flex-1 min-w-0">
                  <div class="text-[12px] font-medium truncate">{{ fileName }}</div>
                  <div class="text-[10px] text-[var(--text-secondary)]">{{ fileSize ? formatSize(fileSize) : '' }}</div>
                </div>
                <button type="button" class="w-6 h-6 rounded-full bg-[var(--surface-2)] flex items-center justify-center hover:bg-red-100" @click="clearFile">
                  <svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                </button>
              </div>
            </div>

            <div>
              <label class="text-[12px] font-semibold">Atau Tautan Eksternal</label>
              <input v-model="form.externalUrl" type="url" placeholder="https://..." class="mt-1 w-full rounded-xl border border-[var(--border)] px-3 py-2.5 text-[12px] bg-[var(--surface)] text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" />
              <p class="text-[10.5px] text-[var(--text-muted)] mt-1">Dipakai bila dokumen tidak diunggah ke Drive.</p>
            </div>

            <div>
              <label class="text-[12px] font-semibold">Status Publikasi</label>
              <div class="mt-2 grid grid-cols-2 gap-2">
                <button v-for="s in ['draft','published']" :key="s" type="button" @click="form.status = s"
                  :class="['py-2 rounded-lg border text-[12px] font-medium capitalize', form.status === s ? 'bg-slate-900 text-white border-slate-900' : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text)]']">
                  {{ s === 'published' ? 'Terbit' : 'Draft' }}
                </button>
              </div>
            </div>

            <p v-if="error" class="text-[12.5px] text-red-500">{{ error }}</p>

            <div class="pt-2 flex gap-2">
              <button type="button" class="flex-1 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] text-[13px] font-medium hover:bg-[var(--surface-2)] disabled:opacity-50" :disabled="saving" :data-hs-overlay="`#${overlayId}`">Batal</button>
              <button type="button" class="flex-1 py-2.5 rounded-xl bg-[#2563EB] text-white text-[13px] font-semibold hover:bg-[#1D4ED8] disabled:opacity-50" :disabled="saving" @click="save()">
                {{ saving ? 'Menyimpan...' : 'Simpan' }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <div v-if="toastMessage" class="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] bg-slate-900 text-white text-[13px] px-4 py-2.5 rounded-full shadow-lg">
    {{ toastMessage }}
  </div>
</template>

<script setup lang="ts">
const emit = defineEmits<{ saved: [] }>()

const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
const overlayId = `hs-ppid-dok-${uid}`
const triggerBtn = ref<HTMLButtonElement | null>(null)
const closeBtn = ref<HTMLButtonElement | null>(null)
const fileInput = ref<HTMLInputElement | null>(null)

const kategoriOptions = [
  { slug: 'berkala', short: 'Berkala' },
  { slug: 'serta-merta', short: 'Serta Merta' },
  { slug: 'setiap-saat', short: 'Setiap Saat' },
  { slug: 'pengadaan', short: 'Pengadaan' },
]

const editId = ref<number | null>(null)
const form = reactive<any>({
  kategori: 'berkala', grup: '', subGrup: '', title: '', description: '', tahun: '', order: 0,
  driveFileId: '', fileName: '', mimeType: '', fileSize: 0, externalUrl: '', status: 'published',
})
const error = ref('')
const saving = ref(false)
const toastMessage = ref('')
const dragOver = ref(false)
const uploading = ref(false)
const fileError = ref('')
const fileName = ref('')
const fileSize = ref(0)

function formatSize(bytes: number) {
  if (!bytes) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function clearFile() {
  form.driveFileId = ''
  form.fileName = ''
  form.mimeType = ''
  form.fileSize = 0
  fileName.value = ''
  fileSize.value = 0
}

async function uploadFile(file: File) {
  if (file.size > 10 * 1024 * 1024) { fileError.value = `${file.name} melebihi 10MB`; return }
  uploading.value = true
  fileError.value = ''
  try {
    const fd = new FormData()
    fd.append('file', file)
    fd.append('maxMB', '10')
    const r: any = await $fetch('/api/upload', { method: 'POST', body: fd })
    form.driveFileId = r.id
    form.fileName = r.name || file.name
    form.mimeType = r.mimeType || file.type
    form.fileSize = file.size
    fileName.value = form.fileName
    fileSize.value = file.size
  } catch (e: any) {
    fileError.value = e?.data?.statusMessage || e?.message || 'Upload gagal'
  } finally {
    uploading.value = false
  }
}

function onFileSelect(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (file) uploadFile(file)
  input.value = ''
}

function onDrop(e: DragEvent) {
  dragOver.value = false
  const file = e.dataTransfer?.files?.[0]
  if (file) uploadFile(file)
}

function open(row?: any) {
  editId.value = row?.id || null
  form.kategori = row?.kategori || 'berkala'
  form.grup = row?.grup || ''
  form.subGrup = row?.subGrup || ''
  form.title = row?.title || ''
  form.description = row?.description || ''
  form.tahun = row?.tahun || ''
  form.order = row?.order ?? 0
  form.driveFileId = row?.driveFileId || ''
  form.fileName = row?.fileName || ''
  form.mimeType = row?.mimeType || ''
  form.fileSize = row?.fileSize || 0
  form.externalUrl = row?.externalUrl || ''
  form.status = row?.status || 'published'
  fileName.value = row?.fileName || ''
  fileSize.value = row?.fileSize || 0
  error.value = ''
  fileError.value = ''
  ;(window as any).HSStaticMethods?.autoInit?.()
  triggerBtn.value?.click()
}

async function save() {
  if (!form.title?.trim()) { error.value = 'Judul wajib diisi'; return }
  saving.value = true
  error.value = ''
  const payload = {
    kategori: form.kategori,
    grup: form.grup?.trim() || null,
    subGrup: form.subGrup?.trim() || null,
    title: form.title.trim(),
    description: form.description?.trim() || null,
    tahun: form.tahun?.trim() || null,
    order: Number(form.order) || 0,
    driveFileId: form.driveFileId || null,
    fileName: form.fileName || null,
    mimeType: form.mimeType || null,
    fileSize: form.fileSize || null,
    externalUrl: form.externalUrl?.trim() || null,
    status: form.status,
  }
  try {
    if (editId.value) await $fetch(`/api/ppid/dokumen/${editId.value}`, { method: 'PUT', body: payload })
    else await $fetch('/api/ppid/dokumen', { method: 'POST', body: payload })
    toastMessage.value = editId.value ? 'Dokumen diperbarui' : 'Dokumen ditambahkan'
    setTimeout(() => { toastMessage.value = '' }, 3000)
    closeBtn.value?.click()
    emit('saved')
  } catch (e: any) {
    error.value = e?.data?.statusMessage || e?.message || 'Gagal menyimpan'
  } finally {
    saving.value = false
  }
}

defineExpose({ open })
</script>
