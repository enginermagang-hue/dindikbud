<template>
  <ClientOnly>
    <Teleport to="body">
    <Transition
      enter-active-class="transition duration-150 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-100 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div v-if="open" class="fixed inset-0 z-[120] overflow-y-auto overflow-x-hidden">
        <div class="fixed inset-0 bg-[#0F172A]/60 backdrop-blur-sm" @click="close" />

        <div class="relative min-h-full flex items-end sm:items-center justify-center p-0 sm:p-6">
          <div ref="dialogRef" role="dialog" aria-modal="true" aria-labelledby="ajuan-modal-title" tabindex="-1" class="relative w-full sm:max-w-lg bg-[var(--surface)] rounded-t-[20px] sm:rounded-2xl shadow-2xl flex flex-col max-h-[92vh] sm:max-h-[85vh] overflow-hidden">
            <!-- Header -->
            <div class="shrink-0 bg-[var(--surface)] border-b border-[var(--border)] px-5 py-4 flex items-start justify-between gap-4">
              <div class="min-w-0">
                <p class="text-[10px] font-black tracking-[0.14em] text-[#2563EB] uppercase">Formulir Permohonan</p>
                <h3 id="ajuan-modal-title" class="mt-1 font-display text-[16px] font-bold leading-snug text-[var(--text)] truncate">{{ serviceTitle }}</h3>
              </div>
              <button type="button" class="w-8 h-8 rounded-full text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-2)] grid place-items-center shrink-0 transition" aria-label="Tutup" @click="close">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18M6 6l12 12" /></svg>
              </button>
            </div>

            <!-- Body (satu-satunya area yang scroll) -->
            <div class="flex-1 min-h-0 overflow-y-auto overscroll-contain">
              <!-- Success -->
              <div v-if="ticketNo" class="p-6 text-center">
                <div class="mx-auto w-14 h-14 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 grid place-items-center">
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12l5 5L20 7" /></svg>
                </div>
                <h4 class="mt-4 font-display text-[18px] font-bold text-[var(--text)]">Permohonan terkirim</h4>
                <p class="mt-1.5 text-[12.5px] leading-6 text-[var(--text-secondary)]">
                  Simpan nomor tiket berikut untuk pelacakan status permohonan Anda.
                </p>
                <div class="mt-4 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] px-4 py-3">
                  <div class="text-[10px] font-black tracking-[0.14em] text-[var(--text-muted)] uppercase">Nomor Tiket</div>
                  <div class="mt-1 font-mono text-[15px] font-bold text-[var(--text)]">{{ ticketNo }}</div>
                </div>
                <button type="button" class="mt-5 h-10 w-full rounded-xl bg-[#0F172A] text-white text-[13px] font-bold hover:bg-[#2563EB] transition" @click="close">
                  Tutup
                </button>
              </div>

              <!-- Form -->
              <form v-else id="ajuan-form" class="p-5 space-y-4" @submit.prevent="submit">
                <p class="text-[12.5px] leading-6 text-[var(--text-secondary)] -mt-1">
                  Lengkapi data berikut. Petugas akan menghubungi Anda melalui email atau WhatsApp.
                </p>

            <div>
              <label class="block text-[12px] font-semibold text-[var(--text-secondary)] mb-1.5">Nama Lengkap <span class="text-red-500">*</span></label>
              <input v-model="form.name" type="text" required autocomplete="name" placeholder="Nama sesuai identitas" class="w-full h-10 px-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[13px] outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#93C5FD] transition" />
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block text-[12px] font-semibold text-[var(--text-secondary)] mb-1.5">Email <span class="text-red-500">*</span></label>
                <input v-model="form.email" type="email" required autocomplete="email" placeholder="nama@email.com" class="w-full h-10 px-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[13px] outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#93C5FD] transition" />
              </div>
              <div>
                <label class="block text-[12px] font-semibold text-[var(--text-secondary)] mb-1.5">WhatsApp / Telepon <span class="text-red-500">*</span></label>
                <input v-model="form.phone" type="tel" required autocomplete="tel" placeholder="0812xxxxxxx" class="w-full h-10 px-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[13px] outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#93C5FD] transition" />
              </div>
            </div>

            <div>
              <label class="block text-[12px] font-semibold text-[var(--text-secondary)] mb-1.5">NIK / Nomor Dokumen</label>
              <input v-model="form.identityNo" type="text" placeholder="Opsional" class="w-full h-10 px-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[13px] outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#93C5FD] transition" />
            </div>

            <div>
              <label class="block text-[12px] font-semibold text-[var(--text-secondary)] mb-1.5">Keterangan Permohonan</label>
              <textarea v-model="form.message" rows="3" placeholder="Jelaskan kebutuhan Anda" class="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[13px] leading-relaxed outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#93C5FD] transition"></textarea>
            </div>

            <div>
              <div class="flex items-start justify-between gap-3 mb-1.5">
                <label class="block text-[12px] font-semibold text-[var(--text-secondary)]">Formulir Terlampir <span class="font-normal text-[var(--text-muted)]">(opsional)</span></label>
                <button type="button" class="text-[11px] font-semibold text-[#2563EB] hover:underline shrink-0" @click="emit('open-formulir')">
                  Lihat formulir
                </button>
              </div>
              <p class="text-[11px] leading-5 text-[var(--text-muted)] mb-2">
                Unggah formulir yang sudah Anda isi. PDF/Word/Excel/ZIP, maks. 5 file, 5 MB/file.
              </p>

              <div
                id="ajuan-file-upload"
                :data-hs-file-upload="uploadOptions"
              >
                <div data-hs-file-upload-preview class="hidden">
                  <div class="p-3 bg-[var(--surface-2)] border border-[var(--border)] rounded-xl">
                    <div class="mb-1 flex justify-between items-center gap-3">
                      <div class="flex items-center gap-x-3 min-w-0">
                        <span class="size-10 shrink-0 flex justify-center items-center bg-[var(--surface)] border border-[var(--border)] text-[var(--text-secondary)] rounded-lg" data-hs-file-upload-file-icon>
                          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="shrink-0 size-5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>
                          <img class="rounded-lg hidden" src="data:," alt="" data-dz-thumbnail>
                        </span>
                        <div class="min-w-0">
                          <p class="text-[12.5px] font-medium text-[var(--text)]">
                            <span class="truncate inline-block max-w-56 align-bottom" data-hs-file-upload-file-name></span><span data-hs-file-upload-file-ext class="text-[var(--text-secondary)]"></span>
                          </p>
                          <p class="text-[11px] text-[var(--text-secondary)]" data-hs-file-upload-file-size data-hs-file-upload-file-success></p>
                          <p class="text-[11px] text-red-500 hidden" data-hs-file-upload-file-error>File melebihi 5 MB atau format tidak didukung.</p>
                        </div>
                      </div>
                      <div class="flex items-center gap-x-2 shrink-0">
                        <button type="button" class="text-[var(--text-muted)] hover:text-[var(--text)] transition" data-hs-file-upload-reload aria-label="Coba lagi">
                          <svg class="size-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" /><path d="M21 3v5h-5" /></svg>
                        </button>
                        <button type="button" class="text-[var(--text-muted)] hover:text-red-500 transition" data-hs-file-upload-remove aria-label="Hapus file">
                          <svg class="size-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
                        </button>
                      </div>
                    </div>
                    <div class="flex items-center gap-x-3 whitespace-nowrap">
                      <div class="flex w-full h-2 bg-[var(--border)] rounded-full overflow-hidden" role="progressbar" aria-valuenow="0" aria-valuemin="0" aria-valuemax="100" data-hs-file-upload-progress-bar>
                        <div class="flex flex-col justify-center rounded-full overflow-hidden bg-[#2563EB] transition-all duration-500 hs-file-upload-complete:bg-emerald-500" style="width: 0" data-hs-file-upload-progress-bar-pane></div>
                      </div>
                      <div class="w-10 text-end">
                        <span class="text-[11.5px] text-[var(--text-secondary)]"><span data-hs-file-upload-progress-bar-value>0</span>%</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div class="cursor-pointer px-4 py-7 flex justify-center text-center bg-[var(--surface-2)] border border-dashed border-[var(--border)] rounded-xl hover:border-[#93C5FD] hover:bg-blue-50/40 transition" data-hs-file-upload-trigger>
                  <div>
                    <span class="inline-flex justify-center items-center size-12 text-[var(--text-muted)]">
                      <svg class="shrink-0 w-12" viewBox="0 0 73 47" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M54.519 40.4773V6.76876C54.519 3.92686 52.2121 1.62305 49.3664 1.62305H22.7076C19.8619 1.62305 17.555 3.92686 17.555 6.76876V40.4773M54.519 40.4773C54.519 43.3192 52.2121 45.6231 49.3664 45.6231H22.7076C19.8619 45.6231 17.555 43.3192 17.555 40.4773M54.519 40.4773L54.5189 34.6563L48.6564 28.3566L43.2612 34.6373C42.4421 35.5908 40.9662 35.5955 40.141 34.6472L30.3406 23.3844L17.555 36.9154V40.4773M6.20483 9.59424L17.707 7.6798V42.5188L12.6457 43.5828C9.25658 44.2954 5.94238 42.0892 5.29702 38.691L1.14643 16.8357C0.500082 13.4322 2.78322 10.1637 6.20483 9.59424ZM65.8691 9.59424L54.3669 7.6798V42.5188L59.4282 43.5828C62.8173 44.2954 66.1316 42.0892 66.7769 38.691L70.9274 16.8357C71.5738 13.4322 69.2907 10.1637 65.8691 9.59424ZM45.0584 15.3561C45.0584 17.7228 43.1372 19.6413 40.7673 19.6413C38.3974 19.6413 36.4762 17.7228 36.4762 15.3561C36.4762 12.9894 38.3974 11.0708 40.7673 11.0708C43.1372 11.0708 45.0584 12.9894 45.0584 15.3561Z" stroke="currentColor" stroke-width="2" />
                      </svg>
                    </span>
                    <div class="mt-3 flex flex-wrap justify-center text-[12.5px] text-[var(--text-secondary)]">
                      <span class="pe-1 font-medium text-[var(--text)]">Seret file ke sini atau</span>
                      <span class="text-[#2563EB] font-semibold hover:underline">pilih file</span>
                    </div>
                    <p class="mt-1 text-[11px] text-[var(--text-muted)]">PDF, Word, Excel, ZIP &mdash; maks. 5 file, 5 MB/file.</p>
                  </div>
                </div>

                <div class="mt-2 space-y-2 empty:mt-0" data-hs-file-upload-previews></div>

                <input id="ajuan-file-upload-input" type="file" multiple class="hidden" data-hs-file-upload-input />
              </div>
            </div>

                <p v-if="error" class="px-3 py-2.5 rounded-xl bg-red-50 border border-red-200 text-[12.5px] text-red-700">{{ error }}</p>
              </form>
            </div>

            <!-- Footer (fixed) -->
            <div v-if="!ticketNo" class="shrink-0 bg-[var(--surface)] border-t border-[var(--border)] px-5 py-4">
              <button type="submit" form="ajuan-form" :disabled="loading || uploadingCount > 0" class="h-11 w-full rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[13px] font-bold transition disabled:opacity-60 flex items-center justify-center gap-2">
                <svg v-if="loading || uploadingCount > 0" class="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 12a9 9 0 1 1-6.2-8.5" /></svg>
                {{ uploadingCount > 0 ? 'Menunggu unggahan selesai...' : loading ? 'Mengirim...' : 'Kirim Permohonan' }}
              </button>
              <p class="mt-2 flex items-center justify-center gap-1.5 text-[10.5px] text-[var(--text-muted)]">
                Data Anda hanya digunakan untuk memproses permohonan ini.
              </p>
            </div>
          </div>
        </div>
      </div>
    </Transition>
    </Teleport>
  </ClientOnly>
</template>

<script setup lang="ts">
const props = defineProps<{
  open: boolean
  layananId: number | string | null
  serviceTitle: string
}>()

const emit = defineEmits<{
  (e: 'update:open', value: boolean): void
  (e: 'submitted', ticketNo: string): void
  (e: 'open-formulir'): void
}>()

const form = reactive({ name: '', email: '', phone: '', identityNo: '', message: '' })
const loading = ref(false)
const error = ref('')
const ticketNo = ref('')

type UploadedFile = { fileId: string; name: string; size?: number; mimeType?: string }
const uploadedFiles = ref<UploadedFile[]>([])
const uploadingCount = ref(0)
let pollTimer: ReturnType<typeof setInterval> | null = null

const FILE_ICON = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>'
const TEXT_ICON = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="M16 13H8"/><path d="M16 17H8"/><path d="M10 9H8"/></svg>'
const TABLE_ICON = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="M8 13h8"/><path d="M8 17h8"/><path d="M12 13v4"/></svg>'
const SLIDES_ICON = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h20"/><path d="M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3"/><path d="m7 21 5-5 5 5"/></svg>'
const ARCHIVE_ICON = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="5" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/></svg>'

const uploadExtensions = {
  default: { icon: FILE_ICON, class: 'shrink-0 size-5' },
  pdf: { icon: TEXT_ICON, class: 'shrink-0 size-5' },
  doc: { icon: TEXT_ICON, class: 'shrink-0 size-5' },
  docx: { icon: TEXT_ICON, class: 'shrink-0 size-5' },
  xls: { icon: TABLE_ICON, class: 'shrink-0 size-5' },
  xlsx: { icon: TABLE_ICON, class: 'shrink-0 size-5' },
  csv: { icon: TABLE_ICON, class: 'shrink-0 size-5' },
  ppt: { icon: SLIDES_ICON, class: 'shrink-0 size-5' },
  pptx: { icon: SLIDES_ICON, class: 'shrink-0 size-5' },
  zip: { icon: ARCHIVE_ICON, class: 'shrink-0 size-5' },
  rar: { icon: ARCHIVE_ICON, class: 'shrink-0 size-5' },
  txt: { icon: TEXT_ICON, class: 'shrink-0 size-5' },
}

const uploadOptions = JSON.stringify({
  url: '/api/layanan/upload',
  paramName: 'file',
  acceptedFiles: 'application/pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.zip,.rar',
  maxFiles: 5,
  maxFilesize: 5,
  singleton: false,
  autoHideTrigger: false,
  extensions: uploadExtensions,
})

function getUploader() {
  const collection = (window as any).$hsFileUploadCollection || []
  const el = document.getElementById('ajuan-file-upload')
  return collection.find((c: any) => c?.element?.el === el)?.element
}

async function syncUploads() {
  const dz = getUploader()?.dropzone
  if (!dz) return
  const files: any[] = Array.isArray(dz.files) ? dz.files : []
  uploadingCount.value = files.filter((f) => f.status === 'uploading' || f.status === 'queued').length

  const done: UploadedFile[] = []
  for (const f of files) {
    if (f.status !== 'success') continue
    let res: any = null
    try {
      res = typeof f.xhr?.response === 'string' ? JSON.parse(f.xhr.response) : f.xhr?.response
    } catch {
      continue
    }
    if (!res?.id) continue
    done.push({ fileId: res.id, name: res.name || f.name, size: f.size, mimeType: res.mimeType || f.type })
  }
  uploadedFiles.value = done
}

async function initUploader() {
  if (typeof window === 'undefined') return
  await nextTick()
  window.setTimeout(() => {
    const el = document.getElementById('ajuan-file-upload')
    if (!el) return

    // Vue mengompilasi <template> di SFC, jadi markup preview disimpan di <div hidden>
    // lalu dioper ke dropzone sebagai string template.
    const source = el.querySelector('[data-hs-file-upload-preview]') as HTMLElement | null
    const previewHtml = source?.innerHTML ?? ''

    const existing = getUploader()
    try {
      existing?.destroy?.()
    } catch {
      /* abaikan */
    }

    // @ts-ignore
    window.HSStaticMethods?.autoInit?.()

    const instance = getUploader()
    const dz = instance?.dropzone
    if (dz && previewHtml) {
      dz.options.previewTemplate = previewHtml
      try {
        dz.previewsContainer.innerHTML = ''
      } catch {
        /* abaikan */
      }
    }
    bindUploaderEvents()
  }, 80)
}

function bindUploaderEvents() {
  const instance = getUploader()
  const dz = instance?.dropzone
  if (!dz || dz.__hsBound) return
  dz.__hsBound = true

  const maxBytes = () => (instance?.concatOptions?.maxFilesize ?? 5) * 1024 * 1024

  const markTooLarge = (file: any) => {
    if (file.size <= maxBytes()) return
    const node = file.previewElement as HTMLElement | null
    if (!node) return
    node.classList.add('!border-red-300', '!bg-red-50')
    const ok = node.querySelector<HTMLElement>('[data-hs-file-upload-file-success]')
    if (ok) ok.style.display = 'none'
    let err = node.querySelector<HTMLElement>('[data-hs-file-upload-file-error]')
    if (!err) {
      err = document.createElement('p')
      err.className = 'text-[11px] text-red-500 mt-1'
      err.dataset.hsFileUploadFileError = ''
      err.textContent = 'File melebihi 5 MB atau format tidak didukung.'
      ;(node.firstElementChild || node).appendChild(err)
    }
    err.style.display = ''
  }

  dz.on('addedfile', markTooLarge)
  dz.on('error', markTooLarge)
}

function destroyUploader() {
  const instance = getUploader()
  try {
    instance?.destroy?.()
  } catch {
    /* abaikan */
  }
  uploadedFiles.value = []
  uploadingCount.value = 0
}

function reset() {
  form.name = ''
  form.email = ''
  form.phone = ''
  form.identityNo = ''
  form.message = ''
  error.value = ''
  ticketNo.value = ''
  loading.value = false
  destroyUploader()
}

function close() {
  emit('update:open', false)
  setTimeout(reset, 200)
}

async function submit() {
  if (loading.value) return
  if (!props.layananId) {
    error.value = 'Layanan tidak valid'
    return
  }
  syncUploads()
  if (uploadingCount.value > 0) {
    error.value = 'Tunggu hingga semua file selesai diunggah.'
    return
  }
  error.value = ''
  loading.value = true
  try {
    const res: any = await $fetch(`/api/layanan/${props.layananId}/ajuan`, {
      method: 'POST',
      body: { ...form, attachments: uploadedFiles.value },
    })
    ticketNo.value = res?.ticketNo || ''
    emit('submitted', ticketNo.value)
  } catch (e: any) {
    error.value = e?.data?.statusMessage || 'Gagal mengirim permohonan. Coba lagi.'
  } finally {
    loading.value = false
  }
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && props.open) close()
}

onMounted(() => {
  document.addEventListener('keydown', onKeydown)
  pollTimer = setInterval(syncUploads, 800)
})
onUnmounted(() => {
  document.removeEventListener('keydown', onKeydown)
  if (pollTimer) clearInterval(pollTimer)
  pollTimer = null
})

const dialogRef = ref<HTMLElement | null>(null)
useScrollLock(() => props.open)
useFocusTrap(() => props.open, dialogRef)

watch(
  () => props.open,
  (value) => {
    if (value) initUploader()
  },
)
</script>
