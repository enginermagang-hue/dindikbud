<template>
  <AdminModal
    ref="modal"
    :title="editId ? 'Edit Dokumen' : 'Tambah Dokumen'"
    subtitle="Dokumen akan tersedia di website publik setelah diaktifkan"
    size="md"
    body-class="space-y-5"
    @close="resetForm"
  >
    <AdminFormField label="Judul Dokumen" required>
      <AdminFormInput v-model="form.title" placeholder="Contoh: Formulir Pendaftaran PPDB 2026" />
    </AdminFormField>

    <AdminFormField label="Deskripsi">
      <AdminFormTextarea v-model="form.description" :rows="3" placeholder="Deskripsi singkat dokumen..." />
    </AdminFormField>

    <AdminFormField label="Kategori">
      <AdminFormInput v-model="form.category" placeholder="Contoh: Formulir, Laporan, SK, dll" />
    </AdminFormField>

    <AdminFormField label="Tags" hint="Ketik tag lalu Enter.">
      <AdminFormTags v-model="form.tags" placeholder="Ketik tag lalu Enter" />
    </AdminFormField>

    <AdminFormField label="File" required hint="Maks. 25MB">
      <div
        class="rounded-xl border-2 border-dashed p-4 text-center transition-colors"
        :class="dragOver
          ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-500/10'
          : 'border-[var(--border)]'"
        @dragover.prevent="dragOver = true"
        @dragleave.prevent="dragOver = false"
        @drop.prevent="onDrop"
      >
        <div v-if="uploading" class="text-[13px] text-[var(--text-secondary)]">Mengupload...</div>

        <div v-else-if="form.fileName" class="flex items-center justify-between gap-3">
          <div class="flex min-w-0 items-center gap-2">
            <svg class="h-5 w-5 shrink-0 text-blue-600" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>
            <span class="truncate text-[13px] text-[var(--text)]">{{ form.fileName }}</span>
            <span v-if="form.size" class="shrink-0 text-[11px] text-[var(--text-muted)]">{{ formatSize(form.size) }}</span>
          </div>
          <button type="button" class="text-[12px] text-red-500 hover:underline" @click="clearFile">Hapus</button>
        </div>

        <div v-else>
          <p class="mb-2 text-[13px] text-[var(--text-secondary)]">Seret file ke sini atau</p>
          <label class="inline-flex h-9 cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-4 text-[13px] font-semibold text-white hover:bg-blue-700">
            <svg class="h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" x2="12" y1="3" y2="15" /></svg>
            Pilih File
            <input type="file" class="hidden" @change="onFile">
          </label>
        </div>
      </div>
    </AdminFormField>

    <AdminFormField label="Status">
      <AdminFormSelect v-model="form.status">
        <option value="aktif">Aktif</option>
        <option value="nonaktif">Nonaktif</option>
      </AdminFormSelect>
    </AdminFormField>

    <template #footer>
      <AdminFormActions
        :saving="saving"
        :disabled="uploading || !form.driveFileId"
        :error="error"
        @save="save"
        @cancel="modal?.close()"
      />
    </template>
  </AdminModal>
</template>

<script setup lang="ts">
const emit = defineEmits<{ saved: [] }>()

const modal = ref<{ open: (data?: unknown) => void, close: () => void } | null>(null)

const editId = ref<number | null>(null)
const error = ref('')
const saving = ref(false)
const uploading = ref(false)
const dragOver = ref(false)

const form = reactive({
  title: '',
  description: '',
  category: '',
  tags: [] as string[],
  driveFileId: '',
  fileName: '',
  mimeType: '',
  size: 0,
  status: 'aktif',
})

function resetForm() {
  editId.value = null
  error.value = ''
}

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
  modal.value?.open()
}

function clearFile() {
  form.driveFileId = ''
  form.fileName = ''
  form.mimeType = ''
  form.size = 0
}

async function uploadFile(file: File) {
  if (!file) return
  if (file.size > 25 * 1024 * 1024) {
    error.value = 'File melebihi 25MB'
    return
  }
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
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`
}

async function save() {
  if (!form.title.trim()) {
    error.value = 'Judul wajib diisi'
    return
  }
  if (!form.driveFileId) {
    error.value = 'File wajib diupload'
    return
  }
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
    modal.value?.close()
  } catch (e: any) {
    error.value = e?.data?.statusMessage || e?.message || 'Gagal menyimpan'
  } finally {
    saving.value = false
  }
}

defineExpose({ open })
</script>
