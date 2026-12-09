<template>
  <button ref="triggerBtn" type="button" class="hidden" :data-hs-overlay="`#${overlayId}`">open</button>
  <div :id="overlayId" class="hs-overlay hidden size-full fixed top-0 start-0 z-[90] overflow-x-hidden overflow-y-auto pointer-events-none hs-overlay-backdrop-open:bg-black/50">
    <div class="hs-overlay-open:mt-7 hs-overlay-open:opacity-100 hs-overlay-open:duration-500 mt-0 opacity-0 ease-out transition-all sm:max-w-[640px] sm:w-full m-3 sm:mx-auto min-h-[calc(100%-3.5rem)] flex items-center">
      <div class="w-full flex flex-col bg-[var(--surface)] border border-[var(--border)] shadow-[0_24px_60px_-20px_rgba(15,23,42,0.5)] rounded-[20px] pointer-events-auto overflow-hidden max-h-[92vh]">
        <div class="px-6 py-5 border-b border-[var(--border)] flex items-center justify-between shrink-0">
          <div>
            <h3 class="text-[16px] font-bold text-[var(--text)]">{{ editId ? 'Edit Dokumen' : 'Tambah Dokumen' }}</h3>
            <p class="text-[12px] text-[var(--text-secondary)] mt-0.5">Dokumen akan tersedia di website publik setelah diaktifkan</p>
          </div>
          <button ref="closeBtn" type="button" class="w-8 h-8 rounded-full bg-[var(--surface-2)] flex items-center justify-center hover:bg-[var(--border)] text-[var(--text-muted)]" :data-hs-overlay="`#${overlayId}`" aria-label="Close">
            <svg class="shrink-0 w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
          </button>
        </div>

        <div class="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          <!-- Title -->
          <div class="space-y-2">
            <label class="text-[12px] font-semibold tracking-wide uppercase text-[var(--text-secondary)]">Judul Dokumen <span class="text-red-500">*</span></label>
            <input v-model="form.title" type="text" placeholder="Contoh: Formulir Pendaftaran PPDB 2026" class="w-full h-[44px] rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)] placeholder:text-[var(--text-muted)] px-3 text-[14px] outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10" />
          </div>

          <!-- Description -->
          <div class="space-y-2">
            <label class="text-[12px] font-semibold tracking-wide uppercase text-[var(--text-secondary)]">Deskripsi</label>
            <textarea v-model="form.description" rows="3" placeholder="Deskripsi singkat dokumen..." class="w-full min-h-[72px] rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)] placeholder:text-[var(--text-muted)] p-3 text-[13.5px] outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 resize-none"></textarea>
          </div>

          <!-- Category -->
          <div class="space-y-2">
            <label class="text-[12px] font-semibold tracking-wide uppercase text-[var(--text-secondary)]">Kategori</label>
            <input v-model="form.category" type="text" placeholder="Contoh: Formulir, Laporan, SK, dll" class="w-full h-[44px] rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)] placeholder:text-[var(--text-muted)] px-3 text-[14px] outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10" />
          </div>

          <!-- Tags -->
          <div class="space-y-2">
            <label class="text-[12px] font-semibold tracking-wide uppercase text-[var(--text-secondary)]">Tags</label>
            <div class="min-h-[44px] rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-2 flex flex-wrap gap-1.5 items-center">
              <span v-for="(t, i) in form.tags" :key="i" class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-900 text-white text-[11px] font-medium">
                {{ t }}
                <button type="button" @click="removeTag(i)" class="text-white/70 hover:text-white"><svg class="w-3 h-3" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg></button>
              </span>
              <input v-model="tagInput" type="text" @keydown.enter.prevent="addTag" placeholder="Ketik tag lalu Enter" class="flex-1 min-w-[120px] h-7 outline-none text-[13px] px-1 bg-transparent text-[var(--text)] placeholder:text-[var(--text-muted)]" />
            </div>
          </div>

          <!-- File upload -->
          <div class="space-y-2">
            <label class="text-[12px] font-semibold tracking-wide uppercase text-[var(--text-secondary)]">File <span class="text-red-500">*</span></label>
            <div class="rounded-xl border-2 border-dashed border-[var(--border)] p-4 text-center" :class="dragOver ? 'border-blue-500 bg-blue-50/50' : ''" @dragover.prevent="dragOver = true" @dragleave.prevent="dragOver = false" @drop.prevent="onDrop">
              <div v-if="uploading" class="text-[13px] text-[var(--text-secondary)]">Mengupload...</div>
              <div v-else-if="form.fileName" class="flex items-center justify-between gap-3">
                <div class="flex items-center gap-2 min-w-0">
                  <svg class="w-5 h-5 text-blue-600 shrink-0" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                  <span class="text-[13px] text-[var(--text)] truncate">{{ form.fileName }}</span>
                  <span v-if="form.size" class="text-[11px] text-[var(--text-muted)] shrink-0">{{ formatSize(form.size) }}</span>
                </div>
                <button type="button" class="text-[12px] text-red-500 hover:underline" @click="clearFile">Hapus</button>
              </div>
              <div v-else>
                <p class="text-[13px] text-[var(--text-secondary)] mb-2">Seret file ke sini atau</p>
                <label class="inline-flex items-center gap-2 px-4 h-9 rounded-xl bg-blue-600 text-white text-[13px] font-semibold cursor-pointer hover:bg-blue-700">
                  <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>
                  Pilih File
                  <input type="file" class="hidden" @change="onFile" />
                </label>
                <p class="text-[11px] text-[var(--text-muted)] mt-2">Maks. 25MB</p>
              </div>
            </div>
          </div>

          <!-- Status -->
          <div class="space-y-2">
            <label class="text-[12px] font-semibold tracking-wide uppercase text-[var(--text-secondary)]">Status</label>
            <select v-model="form.status" class="w-full h-[44px] rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)] placeholder:text-[var(--text-muted)] px-3 text-[14px] outline-none focus:border-blue-500">
              <option value="aktif">Aktif</option>
              <option value="nonaktif">Nonaktif</option>
            </select>
          </div>

          <p v-if="error" class="text-[12.5px] text-red-500">{{ error }}</p>
        </div>

        <div class="px-6 py-4 border-t border-[var(--border)] bg-[var(--surface-2)] flex items-center justify-end gap-2 shrink-0">
          <button type="button" class="h-10 px-5 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] text-[13px] font-semibold hover:bg-[var(--surface-2)]" :data-hs-overlay="`#${overlayId}`" :disabled="saving || uploading">Batal</button>
          <button type="button" class="h-10 px-6 rounded-xl bg-[#2563eb] hover:bg-blue-700 text-white text-[13px] font-semibold inline-flex items-center gap-2" :disabled="saving || uploading || !form.driveFileId" @click="save">
            <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 0-2-2V5a2 2 0 0 0 2-2h11l5 5v11a2 2 0 0 0-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
            {{ saving ? 'Menyimpan...' : 'Simpan' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const emit = defineEmits<{ saved: [] }>()

const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
const overlayId = `hs-unduhan-${uid}`
const triggerBtn = ref<HTMLButtonElement | null>(null)
const closeBtn = ref<HTMLButtonElement | null>(null)

const editId = ref<number | null>(null)
const error = ref('')
const saving = ref(false)
const uploading = ref(false)
const dragOver = ref(false)
const tagInput = ref('')

const form = reactive({
  title: '',
  description: '',
  category: '',
  tags: [] as string[],
  driveFileId: '' as string,
  fileName: '' as string,
  mimeType: '' as string,
  size: 0 as number,
  status: 'aktif',
})

function open(row?: any) {
  editId.value = row?.id || null
  form.title = row?.title || ''
  form.description = row?.description || ''
  form.category = row?.category || ''
  form.tags = row?.tags ? String(row.tags).split(',').map((s: string) => s.trim()).filter(Boolean) : []
  form.driveFileId = row?.driveFileId || ''
  form.fileName = row?.fileName || ''
  form.mimeType = row?.mimeType || ''
  form.size = row?.size || 0
  form.status = row?.status || 'aktif'
  error.value = ''
  tagInput.value = ''
  ;(window as any).HSStaticMethods?.autoInit?.()
  triggerBtn.value?.click()
}

function addTag() {
  const v = tagInput.value.trim()
  if (!v) return
  if (!form.tags.includes(v)) form.tags.push(v)
  tagInput.value = ''
}
function removeTag(i: number) { form.tags.splice(i, 1) }

function clearFile() {
  form.driveFileId = ''
  form.fileName = ''
  form.mimeType = ''
  form.size = 0
}

async function uploadFile(file: File) {
  if (!file) return
  if (file.size > 25 * 1024 * 1024) { error.value = 'File melebihi 25MB'; return }
  uploading.value = true
  error.value = ''
  try {
    const fd = new FormData()
    fd.append('file', file)
    const res: any = await $fetch('/api/upload', { method: 'POST', body: fd })
    form.driveFileId = res.id
    form.fileName = res.name || file.name
    form.mimeType = res.mimeType || file.type
    form.size = file.size
  } catch (e: any) {
    error.value = e?.data?.statusMessage || e?.message || 'Gagal upload'
  } finally {
    uploading.value = false
  }
}

function onFile(e: Event) {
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

function formatSize(bytes: number) {
  if (!bytes) return ''
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  if (bytes < 1024 * 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
  return (bytes / (1024 * 1024 * 1024)).toFixed(1) + ' GB'
}

async function save() {
  if (!form.title.trim()) { error.value = 'Judul wajib diisi'; return }
  if (!form.driveFileId) { error.value = 'File wajib diupload'; return }
  saving.value = true
  error.value = ''
  try {
    const payload = {
      title: form.title.trim(),
      description: form.description.trim() || null,
      category: form.category.trim() || null,
      tags: form.tags,
      driveFileId: form.driveFileId,
      fileName: form.fileName,
      mimeType: form.mimeType,
      size: form.size,
      status: form.status,
    }
    if (editId.value) {
      await $fetch(`/api/downloads/${editId.value}`, { method: 'PUT', body: payload })
    } else {
      await $fetch('/api/downloads', { method: 'POST', body: payload })
    }
    emit('saved')
    closeBtn.value?.click()
  } catch (e: any) {
    error.value = e?.data?.statusMessage || e?.message || 'Gagal menyimpan'
  } finally {
    saving.value = false
  }
}

defineExpose({ open })
</script>