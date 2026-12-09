<template>
  <AdminModal
    ref="modal"
    :title="editIndex !== null ? 'Edit Peraturan' : 'Tambah Peraturan'"
    size="md"
    body-class="space-y-4"
    @close="resetForm"
  >
    <AdminFormGrid :columns="2">
      <AdminFormField label="Nama Peraturan" required>
        <AdminFormInput v-model="form.nama" placeholder="e.g., Pergub NTT No. 45" />
      </AdminFormField>

      <AdminFormField label="Tahun" required>
        <AdminFormInput v-model="form.tahun" placeholder="e.g., 2023" />
      </AdminFormField>
    </AdminFormGrid>

    <AdminFormField label="Jenis Peraturan">
      <AdminFormSelect v-model="form.jenis">
        <option value="">Pilih jenis</option>
        <option value="Undang-Undang">Undang-Undang</option>
        <option value="Peraturan Pemerintah">Peraturan Pemerintah</option>
        <option value="Peraturan Gubernur">Peraturan Gubernur</option>
        <option value="Permendikbudristek">Permendikbudristek</option>
        <option value="Peraturan Menteri">Peraturan Menteri</option>
        <option value="Lainnya">Lainnya</option>
      </AdminFormSelect>
    </AdminFormField>

    <AdminFormField label="File PDF" hint="PDF, maks 5MB.">
      <div v-if="form.file_url" class="mb-2 flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-3">
        <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-600 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400">
          <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 1-2 2v16a2 2 0 0 1 2 2h12a2 2 0 0 1 2-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>
        </div>
        <div class="min-w-0 flex-1">
          <div class="truncate text-[12.5px] font-medium">{{ form.file_name || 'Dokumen PDF' }}</div>
          <div class="text-[11px] text-[var(--text-muted)]">{{ form.ukuran || 'PDF' }}</div>
        </div>
        <a :href="form.file_url" target="_blank" rel="noopener" class="shrink-0 text-[11px] font-medium text-blue-600 hover:underline">Lihat</a>
        <button
          type="button"
          class="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-600 hover:bg-red-100 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400"
          aria-label="Hapus file"
          @click="removeFile"
        >
          <svg class="h-3.5 w-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
        </button>
      </div>

      <AdminFormUpload
        ref="uploader"
        v-model="files"
        accept=".pdf"
        :max-size-mb="5"
        drop-label="Upload file PDF"
        @error="error = $event"
      />
    </AdminFormField>

    <AdminFormGrid :columns="2">
      <AdminFormField label="Nama File">
        <AdminFormInput v-model="form.file_name" placeholder="Otomatis dari file" />
      </AdminFormField>

      <AdminFormField label="Ukuran">
        <AdminFormInput v-model="form.ukuran" placeholder="e.g., 2.4 MB" />
      </AdminFormField>
    </AdminFormGrid>

    <AdminFormField label="Deskripsi">
      <AdminFormTextarea v-model="form.deskripsi" :rows="3" placeholder="e.g., Kedudukan, Susunan Organisasi, Tugas dan Fungsi Dinas Pendidikan dan Kebudayaan" />
    </AdminFormField>

    <template #footer>
      <AdminFormActions
        :saving="saving"
        :error="error"
        :disabled="!form.nama.trim() || !form.tahun.trim()"
        :save-text="editIndex !== null ? 'Simpan Perubahan' : 'Tambah Peraturan'"
        @save="save"
        @cancel="modal?.close()"
      />
    </template>
  </AdminModal>
</template>

<script setup lang="ts">
import { watch } from 'vue'
import { formatFileSize } from '~/utils/file-size'
import type { UploadedFile } from '~/utils/form-styles'

const emit = defineEmits<{ saved: [peraturan: any] }>()

const modal = ref<{ open: (data?: unknown) => void, close: () => void } | null>(null)
const uploader = ref<{ reset: () => void } | null>(null)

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
const files = ref<UploadedFile[]>([])
const error = ref('')
const saving = ref(false)

// Satu berkas PDF: hasil unggah mengisi field file yang sudah ada di form.
watch(files, (list) => {
  const file = list[0]
  if (!file) return
  form.file_url = file.url || `/api/media/${file.id}`
  form.file_name = file.name
  form.ukuran = formatFileSize(file.size)
})

function removeFile() {
  form.file_url = ''
  form.file_name = ''
  form.ukuran = ''
  files.value = []
  uploader.value?.reset()
}

function resetForm() {
  editIndex.value = null
  error.value = ''
  files.value = []
  uploader.value?.reset()
}

function open(peraturan?: any, index?: number) {
  editIndex.value = (index !== undefined && index !== null) ? index : null
  form.nama = peraturan?.nama || ''
  form.tahun = peraturan?.tahun || ''
  form.deskripsi = peraturan?.deskripsi || ''
  form.jenis = peraturan?.jenis || ''
  form.file_url = peraturan?.file_url || ''
  form.file_name = peraturan?.file_name || ''
  form.ukuran = peraturan?.ukuran || ''
  files.value = []
  uploader.value?.reset()
  error.value = ''
  modal.value?.open()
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
    modal.value?.close()
  } catch (e: any) {
    error.value = e?.data?.statusMessage || e?.message || 'Gagal menyimpan'
  } finally {
    saving.value = false
  }
}

defineExpose({ open })
</script>
