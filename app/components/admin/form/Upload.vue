<template>
  <div :id="uploaderId" :data-hs-file-upload="uploaderConfig">
    <!-- Pratinjau bergaya Preline. Disembunyikan; Preline mengisinya sendiri. -->
    <div data-hs-file-upload-preview class="hidden">
      <div class="relative rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-2">
        <img v-if="isImage" class="mb-2 h-24 w-full rounded-lg object-cover" alt="" data-dz-thumbnail>
        <div class="flex items-center gap-2">
          <div v-if="!isImage" class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-600 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400">
            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M14 2H6a2 2 0 0 1-2 2v16a2 2 0 0 1 2 2h12a2 2 0 0 1 2-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>
          </div>
          <span class="min-w-0 flex-1 truncate text-[12px] font-medium text-[var(--text)]"><span data-hs-file-upload-file-name /></span>
          <button type="button" class="shrink-0 text-[var(--text-muted)] transition-colors hover:text-red-500" data-hs-file-upload-remove aria-label="Hapus berkas">
            <svg class="h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
          </button>
        </div>
        <div class="mt-2 flex h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface)]" role="progressbar" aria-valuenow="0" aria-valuemin="0" aria-valuemax="100" data-hs-file-upload-progress-bar>
          <div class="flex flex-col justify-center overflow-hidden rounded-full bg-blue-600 text-center text-xs whitespace-nowrap text-white transition-all duration-500 hs-file-upload-complete:bg-emerald-500" style="width: 0" data-hs-file-upload-progress-bar-pane />
        </div>
      </div>
    </div>

    <!-- Area pemicu. `data-allow-mismatch="class"` mencegah warning hidrasi karena
         Preline menambahkan class `.dz-clickable` saat autoInit. -->
    <div
      v-if="variant === 'dropzone'"
      class="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[var(--border)] bg-[var(--surface-2)] p-5 transition-colors hover:border-blue-400"
      :class="disabled ? 'pointer-events-none opacity-60' : ''"
      :data-hs-file-upload-trigger="disabled ? undefined : ''"
      data-allow-mismatch="class"
    >
      <div class="text-center">
        <svg class="mx-auto h-9 w-9 text-[var(--text-muted)]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" x2="12" y1="3" y2="15" /></svg>
        <div class="mt-2 text-[13px] text-[var(--text-secondary)]">
          <span class="font-medium text-blue-600">{{ dropLabel }}</span>
        </div>
        <p v-if="resolvedHint" class="mt-1 text-[11px] text-[var(--text-muted)]">{{ resolvedHint }}</p>
      </div>
    </div>

    <button
      v-else
      type="button"
      class="flex h-7 w-7 items-center justify-center rounded-full bg-blue-600 text-white shadow-md transition-colors hover:bg-blue-700 disabled:opacity-60"
      :data-hs-file-upload-trigger="disabled ? undefined : ''"
      data-allow-mismatch="class"
      :disabled="disabled"
      :aria-label="dropLabel"
    >
      <slot name="trigger">
        <svg class="h-3.5 w-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" /><circle cx="12" cy="13" r="4" /></svg>
      </slot>
    </button>

    <div class="mt-2 grid gap-2 empty:mt-0 empty:hidden" :class="previewGridClass" data-hs-file-upload-previews />

    <!-- Berkas yang sudah ada di record (belum diunggah ulang lewat komponen ini).
         Preline hanya merender berkas yang ia unggah sendiri, jadi berkas lama
         perlu dirender di sini agar pratinjaunya tetap terlihat saat edit. -->
    <ul v-if="showExisting && existingFiles.length" class="mt-2 space-y-2">
      <li
        v-for="file in existingFiles"
        :key="String(file.id)"
        class="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-2"
      >
        <img
          v-if="isImage"
          :src="file.previewUrl || `/api/media/${file.id}`"
          alt=""
          class="h-9 w-9 shrink-0 rounded-lg object-cover"
        >
        <div v-else class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-600 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400">
          <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M14 2H6a2 2 0 0 1-2 2v16a2 2 0 0 1 2 2h12a2 2 0 0 1 2-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>
        </div>

        <span class="min-w-0 flex-1 truncate text-[12px] font-medium text-[var(--text)]">{{ file.name }}</span>

        <button
          type="button"
          class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[var(--text-muted)] transition-colors hover:bg-red-100 hover:text-red-600 dark:hover:bg-red-500/10"
          :aria-label="`Hapus ${file.name}`"
          :disabled="disabled"
          @click="removeExisting(file)"
        >
          <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
        </button>
      </li>
    </ul>

    <p v-if="error" class="mt-1 text-[11.5px] text-red-500" role="alert">{{ error }}</p>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import type { UploadedFile } from '~/utils/form-styles'

/**
 * Pembungkus unggah berkas Preline (`data-hs-file-upload`).
 *
 * Preline menangani UI dropzone, progres, dan tombol hapus; komponen ini
 * menyediakan konfigurasi yang seragam, menginisialisasi Preline sendiri,
 * dan menerjemahkan hasil unggah menjadi `v-model` berisi `UploadedFile`.
 *
 * Sebelumnya setiap modal menyalin markup ini lalu menebak hasil unggah
 * dengan `setInterval(..., 700)` yang membaca `$hsFileUploadCollection`.
 * Logika polling itu sekarang hanya ada di sini.
 */
const props = withDefaults(defineProps<{
  /** Atribut `accept` untuk pemilih berkas, mis. `image/*` atau `.pdf`. */
  accept?: string
  /** Batas ukuran per berkas dalam MB. */
  maxSizeMb?: number
  /** Mengizinkan lebih dari satu berkas. */
  multiple?: boolean
  /** Batas jumlah berkas. 0 = mengikuti `multiple`. */
  maxFiles?: number
  /** Teks bantuan di bawah area unggah. */
  hint?: string
  /** Teks utama di dalam area unggah. */
  dropLabel?: string
  disabled?: boolean
  /** `dropzone` = area unggah besar; `button` = tombol bulat kecil. */
  variant?: 'dropzone' | 'button'
  /** `grid` untuk galeri banyak gambar, `list` untuk satu lampiran. */
  previewLayout?: 'grid' | 'list'
  /**
   * Menampilkan daftar "berkas lama" di dalam komponen. Matikan bila pemanggil
   * merender pratinjau sendiri (mis. gambar utama berukuran besar).
   */
  showExisting?: boolean
}>(), {
  accept: undefined,
  maxSizeMb: 5,
  multiple: false,
  maxFiles: 0,
  hint: '',
  dropLabel: 'Seret berkas ke sini atau klik untuk memilih',
  disabled: false,
  variant: 'dropzone',
  previewLayout: 'list',
  showExisting: true,
})

const emit = defineEmits<{
  (e: 'uploaded', files: UploadedFile[]): void
  (e: 'error', message: string): void
  (e: 'remove', file: UploadedFile): void
  /** `true` selama ada berkas yang sedang diunggah. */
  (e: 'uploading', active: boolean): void
}>()

const model = defineModel<UploadedFile[]>({ default: () => [] })

const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
const uploaderId = `admin-upload-${uid}`
const error = ref('')
const uploading = ref(false)
let pollTimer: ReturnType<typeof setInterval> | null = null
let lastSignature = ''

/**
 * `id` berkas yang diunggah lewat Preline pada sesi ini. Sisanya — yang sudah
 * ada di record saat modal dibuka — dirender sebagai daftar "berkas lama" agar
 * pratinjaunya tidak hilang saat edit.
 */
const uploadedIds = ref<string[]>([])

const existingFiles = computed(() => model.value.filter(file => !uploadedIds.value.includes(String(file.id))))

const isImage = computed(() => (props.accept ?? '').includes('image'))

const resolvedHint = computed(() => {
  if (props.hint) return props.hint
  const parts: string[] = []
  if (props.accept) parts.push(props.accept.replace('image/*', 'JPG/PNG'))
  if (props.maxSizeMb > 0) parts.push(`maks ${props.maxSizeMb}MB`)
  if (props.maxFiles > 1) parts.push(`maksimal ${props.maxFiles} berkas`)
  return parts.join(', ')
})

const previewGridClass = computed(() => (props.previewLayout === 'grid'
  ? 'grid-cols-3 sm:grid-cols-4'
  : ''))

const uploaderConfig = computed(() => JSON.stringify({
  url: '/api/upload',
  paramName: 'file',
  acceptedFiles: props.accept,
  maxFiles: props.maxFiles || (props.multiple ? 20 : 1),
  maxFilesize: props.maxSizeMb,
  singleton: !props.multiple,
  autoHideTrigger: false,
}))

function getInstance() {
  const collection = (window as any).$hsFileUploadCollection || []
  const el = document.getElementById(uploaderId)
  return collection.find((entry: any) => entry?.element?.el === el)?.element
}

function autoInit() {
  ;(window as any).HSStaticMethods?.autoInit?.(['file-upload'])
}

function sync() {
  const dropzone = getInstance()?.dropzone
  if (!dropzone) return

  // Preline menandai berkas dengan `status`; apa pun selain success/error
  // berarti masih diunggah. Dipakai form untuk menonaktifkan tombol simpan.
  const busy = dropzone.files.some(
    (file: any) => file.status !== 'success' && file.status !== 'error',
  )
  if (busy !== uploading.value) {
    uploading.value = busy
    emit('uploading', busy)
  }

  const found: UploadedFile[] = []
  for (const file of dropzone.files) {
    if (file.status === 'error') {
      error.value = file.error || 'Upload gagal'
      emit('error', error.value)
      continue
    }
    if (file.status !== 'success' || !file.xhr || file.xhr.status !== 200) continue
    try {
      const response = file.xhr.response
      const parsed = typeof response === 'string' ? JSON.parse(response) : response
      if (!parsed?.id) continue
      found.push({
        id: parsed.id,
        name: parsed.name || file.name || 'Berkas',
        size: file.size,
        mimeType: parsed.mimeType || file.type,
        previewUrl: isImage.value
          ? (parsed.imageLink || parsed.thumbnail || `/api/media/${parsed.id}`)
          : undefined,
        url: parsed.contentLink || parsed.downloadLink || parsed.viewLink || `/api/media/${parsed.id}`,
      })
    } catch {
      error.value = 'Respons unggah tidak dapat dibaca'
    }
  }

  const signature = found.map(file => String(file.id)).join(',')
  if (signature === lastSignature) return
  lastSignature = signature
  error.value = ''

  // Berkas lama (sudah ada di record) tetap dipertahankan; hanya hasil unggah
  // Preline yang diganti.
  const kept = model.value.filter(file => !uploadedIds.value.includes(String(file.id)))
  uploadedIds.value = found.map(file => String(file.id))
  model.value = [...kept, ...found]
  emit('uploaded', found)
}

/** Menghapus berkas lama yang belum diunggah ulang lewat komponen ini. */
function removeExisting(file: UploadedFile) {
  emit('remove', file)
  model.value = model.value.filter(item => String(item.id) !== String(file.id))
}

/** Menghapus semua berkas di dropzone Preline. Dipakai saat modal dibuka/ditutup. */
function reset() {
  error.value = ''
  lastSignature = ''
  uploadedIds.value = []
  if (uploading.value) {
    uploading.value = false
    emit('uploading', false)
  }
  try {
    getInstance()?.dropzone?.removeAllFiles(true)
  } catch {}
}

/** Membuka pemilih berkas secara programatik. */
function pick() {
  const trigger = document.getElementById(uploaderId)?.querySelector<HTMLElement>('[data-hs-file-upload-trigger]')
  trigger?.click()
}

onMounted(() => {
  autoInit()
  // Preline baru membuat instance setelah autoInit; beri satu tick.
  setTimeout(() => {
    autoInit()
    sync()
  }, 100)
  pollTimer = setInterval(sync, 700)
})

onBeforeUnmount(() => {
  if (pollTimer) clearInterval(pollTimer)
})

defineExpose({ reset, pick, uploaderId })
</script>
