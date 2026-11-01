<template>
  <button ref="triggerBtn" type="button" class="hidden" :data-hs-overlay="`#${overlayId}`">open</button>
  <div :id="overlayId" class="hs-overlay hidden size-full fixed top-0 start-0 z-[90] overflow-x-hidden overflow-y-auto pointer-events-none hs-overlay-backdrop-open:bg-black/50">
    <div class="hs-overlay-open:mt-7 hs-overlay-open:opacity-100 hs-overlay-open:duration-500 mt-0 opacity-0 ease-out transition-all sm:max-w-lg sm:w-full m-3 sm:mx-auto min-h-[calc(100%-3.5rem)] flex items-center">
      <div class="w-full flex flex-col bg-[var(--surface)] border border-[var(--border)] shadow-[0_16px_40px_-12px_rgba(0,0,0,0.25)] rounded-2xl pointer-events-auto">
        <div class="flex justify-between items-center py-3 px-5 border-b border-[var(--border)]">
          <h3 class="text-[15px] font-semibold">{{ editIndex !== null ? 'Edit Pejabat' : 'Tambah Pejabat' }}</h3>
          <button ref="closeBtn" type="button" class="text-[var(--text-muted)] hover:text-[var(--text)]" :data-hs-overlay="`#${overlayId}`" aria-label="Close">
            <svg class="shrink-0 w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
          </button>
        </div>

        <div class="p-5 space-y-4">
          <!-- Avatar Upload (Preline single image) -->
          <div class="flex flex-col items-center gap-3">
            <div class="relative">
              <div class="w-20 h-20 rounded-full bg-[var(--surface-2)] border-2 border-[var(--border)] overflow-hidden flex items-center justify-center">
                <img v-if="fotoPreview" :src="fotoPreview" alt="Foto" class="w-full h-full object-cover" />
                <span v-else class="text-[20px] font-bold text-[var(--text-muted)]">{{ getInitials(form.nama) }}</span>
              </div>
              <div :id="uploaderId" :data-hs-file-upload="uploaderConfig" class="absolute bottom-0 right-0">
                <div data-hs-file-upload-preview class="hidden"></div>
                <button type="button" class="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-md hover:bg-blue-700" data-hs-file-upload-trigger data-allow-mismatch="class" aria-label="Upload foto">
                  <svg class="w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
                </button>
                <div class="hidden" data-hs-file-upload-previews></div>
              </div>
            </div>
            <button v-if="fotoPreview" type="button" class="text-[11.5px] text-red-600 hover:text-red-700 font-medium" @click="removeFoto">Hapus Foto</button>
          </div>

          <!-- Form fields -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div class="sm:col-span-2">
              <label class="block text-[12.5px] font-medium mb-1.5">Nama Lengkap <span class="text-red-500">*</span></label>
              <input v-model="form.nama" type="text" placeholder="e.g., Drs. Ambrosius Kodo, M.Si" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" />
            </div>
            <div class="sm:col-span-2">
              <label class="block text-[12.5px] font-medium mb-1.5">Jabatan <span class="text-red-500">*</span></label>
              <input v-model="form.jabatan" type="text" placeholder="e.g., Kepala Dinas" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" />
            </div>
            <div>
              <label class="block text-[12.5px] font-medium mb-1.5">Eselon</label>
              <select v-model="form.eselon" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
                <option value="">Pilih eselon</option>
                <option value="II.a">II.a</option>
                <option value="II.b">II.b</option>
                <option value="III.a">III.a</option>
                <option value="III.b">III.b</option>
                <option value="IV.a">IV.a</option>
                <option value="IV.b">IV.b</option>
              </select>
            </div>
            <div>
              <label class="block text-[12.5px] font-medium mb-1.5">Bidang / Unit</label>
              <input v-model="form.unit" type="text" placeholder="e.g., Sekretariat / PAUD & PNF" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" />
            </div>
            <div>
              <label class="block text-[12.5px] font-medium mb-1.5">NIP</label>
              <input v-model="form.nip" type="text" placeholder="e.g., 19680512 199203 1 012" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" />
            </div>
            <div>
              <label class="block text-[12.5px] font-medium mb-1.5">Periode</label>
              <input v-model="form.periode" type="text" placeholder="e.g., 2023 - Sekarang" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" />
            </div>
            <div>
              <label class="block text-[12.5px] font-medium mb-1.5">Email</label>
              <input v-model="form.email" type="email" placeholder="e.g., nama@nttprov.go.id" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" />
            </div>
            <div>
              <label class="block text-[12.5px] font-medium mb-1.5">Telepon</label>
              <input v-model="form.telepon" type="tel" placeholder="e.g., (0380) 821234 ext 101" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" />
            </div>
            <div>
              <label class="block text-[12.5px] font-medium mb-1.5">Status</label>
              <select v-model="form.status" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
                <option value="Aktif">Aktif</option>
                <option value="Nonaktif">Nonaktif</option>
              </select>
            </div>
            <div class="flex items-center">
              <label class="flex items-center gap-2 text-[12.5px] font-medium cursor-pointer mt-5">
                <input v-model="form.tampil" type="checkbox" class="w-4 h-4 rounded border-[var(--border)] text-blue-600 focus:ring-blue-600/20" />
                Tampil di web
              </label>
            </div>
          </div>

          <p v-if="error" class="text-[12.5px] text-red-500">{{ error }}</p>
        </div>

        <div class="flex justify-end items-center gap-x-2 py-3 px-5 border-t border-[var(--border)]">
          <button type="button" class="px-4 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] hover:bg-[var(--border)] text-[13px] font-medium transition-colors" :data-hs-overlay="`#${overlayId}`" :disabled="saving">Batal</button>
          <button type="button" class="px-4 py-2 rounded-xl bg-blue-600 text-white text-[13px] font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors" :disabled="saving || !form.nama.trim() || !form.jabatan.trim()" @click="save">
            {{ saving ? 'Menyimpan...' : (editIndex !== null ? 'Simpan Perubahan' : 'Tambah Pejabat') }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const emit = defineEmits<{ saved: [pejabat: any] }>()

const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
const overlayId = `hs-pejabat-${uid}`
const uploaderId = `pejabat-foto-${uid}`
const triggerBtn = ref<HTMLButtonElement | null>(null)
const closeBtn = ref<HTMLButtonElement | null>(null)
const uploaderConfig = JSON.stringify({
  url: '/api/upload',
  paramName: 'file',
  acceptedFiles: 'image/*',
  maxFiles: 1,
  maxFilesize: 2,
  singleton: true,
  autoHideTrigger: false,
})

const editIndex = ref<number | null>(null)
const form = reactive({
  nama: '',
  jabatan: '',
  nip: '',
  eselon: '',
  unit: '',
  email: '',
  telepon: '',
  periode: '',
  status: 'Aktif',
  foto_url: '',
  tampil: true,
})
const fotoPreview = ref('')
const error = ref('')
const saving = ref(false)
let pollTimer: ReturnType<typeof setInterval> | null = null

function getInitials(name: string): string {
  if (!name) return '?'
  const parts = name.trim().split(/\s+/)
  if (parts.length === 1) return parts[0]?.charAt(0).toUpperCase() || '?'
  return ((parts[0]?.charAt(0) || '') + (parts[parts.length - 1]?.charAt(0) || '')).toUpperCase()
}

function getInstance() {
  const col = (window as any).$hsFileUploadCollection || []
  const el = document.getElementById(uploaderId)
  return col.find((c: any) => c?.element?.el === el)?.element
}

function syncFoto() {
  const dz = getInstance()?.dropzone
  if (!dz) return
  for (const f of dz.files) {
    if (f.status === 'success' && f.xhr && f.xhr.status === 200) {
      try {
        const res = f.xhr.response
        const r = typeof res === 'string' ? JSON.parse(res) : res
        if (r?.id) {
          form.foto_url = r.imageLink || r.thumbnail || r.viewLink || `/api/media/${r.id}`
          fotoPreview.value = form.foto_url
        }
      } catch {}
    }
    if (f.status === 'error') error.value = f.error || 'Upload gagal'
  }
}

function open(pejabat?: any, index?: number) {
  editIndex.value = (index !== undefined && index !== null) ? index : null
  form.nama = pejabat?.nama || ''
  form.jabatan = pejabat?.jabatan || ''
  form.nip = pejabat?.nip || ''
  form.eselon = pejabat?.eselon || ''
  form.unit = pejabat?.unit || pejabat?.bidang || ''
  form.email = pejabat?.email || ''
  form.telepon = pejabat?.telepon || ''
  form.periode = pejabat?.periode || ''
  form.status = pejabat?.status || 'Aktif'
  form.foto_url = pejabat?.foto_url || ''
  form.tampil = pejabat?.tampil ?? true
  fotoPreview.value = pejabat?.foto_url || ''
  error.value = ''
  try {
    getInstance()?.dropzone?.removeAllFiles(true)
  } catch {}
  ;(window as any).HSStaticMethods?.autoInit?.()
  triggerBtn.value?.click()
}

function removeFoto() {
  form.foto_url = ''
  fotoPreview.value = ''
  try {
    getInstance()?.dropzone?.removeAllFiles(true)
  } catch {}
}

async function save() {
  if (!form.nama.trim() || !form.jabatan.trim()) {
    error.value = 'Nama dan Jabatan wajib diisi'
    return
  }
  saving.value = true
  error.value = ''
  try {
    const pejabat = {
      nama: form.nama.trim(),
      jabatan: form.jabatan.trim(),
      nip: form.nip.trim(),
      eselon: form.eselon,
      unit: form.unit.trim(),
      email: form.email.trim(),
      telepon: form.telepon.trim(),
      periode: form.periode.trim(),
      status: form.status,
      foto_url: form.foto_url,
      tampil: form.tampil,
    }
    emit('saved', pejabat)
    closeBtn.value?.click()
  } catch (e: any) {
    error.value = e?.data?.statusMessage || e?.message || 'Gagal menyimpan'
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  pollTimer = setInterval(syncFoto, 700)
})

onBeforeUnmount(() => {
  if (pollTimer) clearInterval(pollTimer)
})

defineExpose({ open })
</script>