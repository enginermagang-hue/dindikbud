<template>
  <AdminModal
    ref="modal"
    :title="editId ? 'Edit Dokumen PPID' : 'Tambah Dokumen PPID'"
    subtitle="Daftar Informasi Publik (DIP)"
    size="xl"
    body-class=""
    @close="resetForm"
  >
    <div class="grid gap-6 lg:grid-cols-[1.3fr_0.8fr]">
      <div class="space-y-4">
        <AdminFormField label="Kategori" required>
          <AdminFormOptionCards
            :options="kategoriCards"
            :columns="2"
            :model-value="form.kategori"
            @update:model-value="form.kategori = String($event)"
          />
        </AdminFormField>

        <AdminFormGrid :columns="2">
          <AdminFormField label="Grup">
            <AdminFormInput v-model="form.grup" placeholder="RENCANA KERJA" />
          </AdminFormField>

          <AdminFormField label="Sub Grup">
            <AdminFormInput v-model="form.subGrup" placeholder="Unit kerja / kolom" />
          </AdminFormField>
        </AdminFormGrid>

        <AdminFormField label="Judul Dokumen" required>
          <AdminFormInput v-model="form.title" placeholder="Contoh: Laporan Tahunan 2025" />
        </AdminFormField>

        <AdminFormGrid :columns="2">
          <AdminFormField label="Tahun">
            <AdminFormInput v-model="form.tahun" placeholder="2026" />
          </AdminFormField>

          <AdminFormField label="Urutan">
            <AdminFormInput v-model.number="form.order" type="number" />
          </AdminFormField>
        </AdminFormGrid>

        <AdminFormField label="Deskripsi">
          <AdminFormTextarea v-model="form.description" :rows="3" placeholder="Keterangan singkat dokumen..." />
        </AdminFormField>
      </div>

      <div class="space-y-4 rounded-xl bg-[var(--surface-2)] p-4">
        <AdminFormField label="File Dokumen" hint="PDF/DOC/XLS max 10MB">
          <div
            class="cursor-pointer rounded-xl border-2 border-dashed p-5 text-center transition-colors"
            :class="dragOver
              ? 'border-blue-500 bg-blue-50 dark:bg-blue-500/10'
              : 'border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-2)]'"
            @click="fileInput?.click()"
            @dragover.prevent="dragOver = true"
            @dragleave.prevent="dragOver = false"
            @drop.prevent="onDrop"
          >
            <div class="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
              <svg class="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" x2="12" y1="3" y2="15" /></svg>
            </div>
            <div class="mt-2 text-[13px] font-medium">{{ uploading ? 'Mengunggah...' : 'Drag & drop / klik browse' }}</div>
            <input ref="fileInput" type="file" hidden @change="onFileSelect">
          </div>

          <p v-if="fileError" class="mt-1 text-[12px] text-red-500">{{ fileError }}</p>

          <div v-if="fileName" class="mt-2 flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-2">
            <div class="flex h-7 w-7 items-center justify-center rounded border border-red-200 bg-red-50 text-red-600 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400">
              <svg class="h-[14px] w-[14px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 1-2 2v16a2 2 0 0 1 2 2h12a2 2 0 0 1 2-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>
            </div>
            <div class="min-w-0 flex-1">
              <div class="truncate text-[12px] font-medium">{{ fileName }}</div>
              <div class="text-[10px] text-[var(--text-secondary)]">{{ fileSize ? formatSize(fileSize) : '' }}</div>
            </div>
            <button type="button" class="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--surface-2)] hover:bg-red-100 dark:hover:bg-red-500/10" aria-label="Hapus file" @click.stop="clearFile">
              <svg class="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
            </button>
          </div>
        </AdminFormField>

        <AdminFormField label="Atau Tautan Eksternal" hint="Dipakai bila dokumen tidak diunggah ke Drive.">
          <AdminFormInput v-model="form.externalUrl" type="url" placeholder="https://..." />
        </AdminFormField>

        <AdminFormField label="Status Publikasi">
          <AdminFormOptionCards
            :options="statusCards"
            :columns="2"
            :model-value="form.status"
            @update:model-value="form.status = String($event)"
          />
        </AdminFormField>

        <AdminFormActions
          :saving="saving"
          :error="error"
          class="pt-2"
          @save="save()"
          @cancel="modal?.close()"
        />
      </div>
    </div>
  </AdminModal>

  <div v-if="toastMessage" class="fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 rounded-full bg-[var(--text)] px-4 py-2.5 text-[13px] text-[var(--surface)] shadow-lg">
    {{ toastMessage }}
  </div>
</template>

<script setup lang="ts">
import type { OptionCard } from '~/utils/form-styles'

const emit = defineEmits<{ saved: [] }>()

const modal = ref<{ open: (data?: unknown) => void, close: () => void } | null>(null)
const fileInput = ref<HTMLInputElement | null>(null)

const kategoriCards: OptionCard[] = [
  { value: 'berkala', title: 'Berkala' },
  { value: 'serta-merta', title: 'Serta Merta' },
  { value: 'setiap-saat', title: 'Setiap Saat' },
  { value: 'pengadaan', title: 'Pengadaan' },
]

const statusCards: OptionCard[] = [
  { value: 'draft', title: 'Draft' },
  { value: 'published', title: 'Terbit' },
]

const editId = ref<number | null>(null)
const form = reactive<any>({
  kategori: 'berkala',
  grup: '',
  subGrup: '',
  title: '',
  description: '',
  tahun: '',
  order: 0,
  driveFileId: '',
  fileName: '',
  mimeType: '',
  fileSize: 0,
  externalUrl: '',
  status: 'published',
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
  if (file.size > 10 * 1024 * 1024) {
    fileError.value = `${file.name} melebihi 10MB`
    return
  }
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

function resetForm() {
  editId.value = null
  error.value = ''
  fileError.value = ''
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
  modal.value?.open()
}

async function save() {
  if (!form.title?.trim()) {
    error.value = 'Judul wajib diisi'
    return
  }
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
    emit('saved')
    modal.value?.close()
  } catch (e: any) {
    error.value = e?.data?.statusMessage || e?.message || 'Gagal menyimpan'
  } finally {
    saving.value = false
  }
}

defineExpose({ open })
</script>
