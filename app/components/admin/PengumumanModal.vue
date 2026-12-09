<template>
  <button ref="triggerBtn" type="button" class="hidden" :data-hs-overlay="`#${overlayId}`">open</button>
  <div :id="overlayId" class="hs-overlay hidden size-full fixed top-0 start-0 z-[90] overflow-x-hidden overflow-y-auto pointer-events-none hs-overlay-backdrop-open:bg-black/50">
    <div class="hs-overlay-open:mt-4 hs-overlay-open:opacity-100 hs-overlay-open:duration-500 mt-0 opacity-0 ease-out transition-all sm:max-w-[980px] sm:w-full m-3 sm:mx-auto min-h-[calc(100%-3.5rem)]">
      <div class="w-full flex flex-col bg-[var(--surface)] border border-[var(--border)] shadow-2xl rounded-2xl pointer-events-auto max-h-[92vh] overflow-hidden">
        <div class="px-6 py-4 border-b border-[var(--border)] flex items-center justify-between">
          <div>
            <div class="text-[16px] font-bold">{{ editId ? 'Edit Pengumuman' : 'Buat Pengumuman Baru' }}</div>
            <div class="text-[12px] text-[var(--text-secondary)]">Form resmi Disdikbud NTT • akan tampil di disdikbud.nttprov.go.id</div>
          </div>
          <button ref="closeBtn" type="button" class="w-8 h-8 rounded-full bg-[var(--surface-2)] flex items-center justify-center hover:bg-[var(--border)]" :data-hs-overlay="`#${overlayId}`" aria-label="Close">
            <svg class="shrink-0 w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
          </button>
        </div>

        <div class="flex-1 overflow-y-auto">
          <div class="grid lg:grid-cols-[1.35fr_0.75fr] gap-0">
            <!-- LEFT -->
            <div class="p-6 space-y-5 border-r border-[var(--border)]">
              <div>
                <label class="text-[12px] font-semibold">Judul Pengumuman *</label>
                <input v-model="form.title" type="text" placeholder="Contoh: Libur Nasional Hari Sumpah Pemuda 28 Oktober 2026" maxlength="120" class="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)] placeholder:text-[var(--text-muted)] px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" />
                <div class="mt-1 text-[11px] text-[var(--text-muted)] text-right">{{ (form.title || '').length }}/120 karakter</div>
              </div>

              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="text-[12px] font-semibold">Nomor Surat</label>
                  <input v-model="form.nomor" type="text" placeholder="421.1/xxx/Disdikbud" :disabled="form.tanpaNomor" class="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)] placeholder:text-[var(--text-muted)] px-3 py-2.5 text-[13px] font-mono disabled:bg-[var(--surface)] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" />
                  <label class="mt-2 flex items-center gap-2 text-[12px] cursor-pointer">
                    <input v-model="form.tanpaNomor" type="checkbox" class="w-4 h-4" /> Tanpa Nomor / Draft
                  </label>
                </div>
                <div>
                  <label class="text-[12px] font-semibold">Jenis Pengumuman</label>
                  <div class="mt-1 grid grid-cols-3 gap-1.5">
                    <button v-for="j in jenisOptions" :key="j" type="button" @click="form.jenis = j"
                      :class="['text-[11px] px-2 py-2 rounded-lg border text-left leading-tight', form.jenis === j ? 'bg-slate-900 text-white border-slate-900' : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text)] hover:bg-[var(--surface-2)]']">
                      {{ j }}
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <label class="text-[12px] font-semibold">Isi Pengumuman (format resmi)</label>
                <div class="mt-1 rounded-xl border border-[var(--border)] overflow-hidden">
                  <div class="flex items-center gap-1 px-3 py-2 bg-[var(--surface-2)] border-b border-[var(--border)]">
                    <button type="button" class="px-2 py-1 rounded bg-[var(--surface)] border border-[var(--border)] text-[12px] font-bold">B</button>
                    <button type="button" class="px-2 py-1 rounded bg-[var(--surface)] border border-[var(--border)] text-[12px] italic">I</button>
                    <button type="button" class="px-2 py-1 rounded bg-[var(--surface)] border border-[var(--border)] text-[12px]">• List</button>
                    <button type="button" class="px-2 py-1 rounded bg-[var(--surface)] border border-[var(--border)] text-[12px] flex items-center gap-1">
                      <svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
                      Link
                    </button>
                  </div>
                  <textarea v-model="form.content" rows="6" placeholder="Diberitahukan kepada seluruh satuan pendidikan..." class="w-full px-3 py-3 text-[13px] bg-[var(--surface)] text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none resize-none"></textarea>
                </div>
              </div>

              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="text-[12px] font-semibold">Masa Berlaku Dari</label>
                  <input v-model="form.masaDari" type="date" class="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)] placeholder:text-[var(--text-muted)] px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" />
                </div>
                <div>
                  <label class="text-[12px] font-semibold">Sampai</label>
                  <input v-model="form.masaSampai" type="date" :disabled="form.permanen" class="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)] px-3 py-2.5 text-[13px] disabled:bg-[var(--surface)] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" />
                </div>
              </div>

              <div class="flex flex-wrap gap-4">
                <label class="flex items-center gap-2 text-[12px] cursor-pointer">
                  <input v-model="form.permanen" type="checkbox" class="w-4 h-4" /> Berlaku Permanen
                </label>
                <label class="flex items-center gap-2 text-[12px] cursor-pointer">
                  <input v-model="form.countdown" type="checkbox" class="w-4 h-4" /> Tampilkan Countdown di Website
                </label>
              </div>

              <div>
                <label class="text-[12px] font-semibold">Prioritas</label>
                <div class="mt-2 grid grid-cols-3 gap-2">
                  <button type="button" @click="form.prioritas = 'BIASA'" :class="['p-3 rounded-xl border text-left', form.prioritas === 'BIASA' ? 'border-[#2563EB] bg-[#EFF6FF]' : 'border-[var(--border)] bg-[var(--surface)]']">
                    <div class="flex items-center gap-1.5 text-[12px] font-bold text-[#2563EB]">
                      <span class="w-2 h-2 bg-[#2563EB] rounded-full"></span> BIASA
                    </div>
                    <div class="text-[11px] text-[var(--text-secondary)] mt-1">Tampil biru standar</div>
                  </button>
                  <button type="button" @click="form.prioritas = 'PENTING'" :class="['p-3 rounded-xl border text-left', form.prioritas === 'PENTING' ? 'border-[#DC2626] bg-[#FEF2F2]' : 'border-[var(--border)] bg-[var(--surface)]']">
                    <div class="flex items-center gap-1.5 text-[12px] font-bold text-[#DC2626]">
                      <span class="w-2 h-2 bg-[#DC2626] rounded-full"></span> PENTING
                    </div>
                    <div class="text-[11px] text-[var(--text-secondary)] mt-1">Banner homepage merah</div>
                  </button>
                  <button type="button" @click="form.prioritas = 'MENDESAK'" :class="['p-3 rounded-xl border text-left', form.prioritas === 'MENDESAK' ? 'border-[#DC2626] bg-[#FEF2F2]' : 'border-[var(--border)] bg-[var(--surface)]']">
                    <div class="flex items-center gap-1.5 text-[12px] font-bold text-[#DC2626]">
                      <span class="w-2 h-2 bg-[#DC2626] rounded-full animate-pulse"></span> MENDESAK
                    </div>
                    <div class="text-[11px] text-[var(--text-secondary)] mt-1">Pulse + notifikasi</div>
                  </button>
                </div>
              </div>

              <label class="flex items-center justify-between p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] cursor-pointer">
                <span class="text-[13px] font-medium flex items-center gap-2">
                  <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2l3 7h7l-5.5 4 2 7L12 16l-6.5 4 2-7L2 9h7z"/></svg>
                  Pin ke Homepage
                </span>
                <input v-model="form.pinned" type="checkbox" class="w-4 h-4" />
              </label>
            </div>

            <!-- RIGHT -->
            <div class="p-6 bg-[var(--surface-2)] space-y-5">
              <div>
                <label class="text-[12px] font-semibold">Lampiran (PDF/DOC/XLS max 5MB)</label>
                <div
                  @click="fileInput?.click()"
                  @dragover.prevent="dragOver = true"
                  @dragleave.prevent="dragOver = false"
                  @drop.prevent="onDrop"
                  :class="['mt-2 border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors', dragOver ? 'border-blue-500 bg-blue-50' : 'border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-2)]']"
                >
                  <div class="w-10 h-10 mx-auto rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                    <svg class="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>
                  </div>
                  <div class="mt-2 text-[13px] font-medium">{{ uploading ? 'Mengunggah...' : 'Drag & drop file di sini' }}</div>
                  <div class="text-[11px] text-[var(--text-secondary)]">atau klik untuk browse</div>
                  <input ref="fileInput" type="file" multiple hidden @change="onFileSelect" />
                </div>
                <p v-if="attachmentError" class="text-[12px] text-red-500 mt-1">{{ attachmentError }}</p>

                <div v-if="previewAttachments.length" class="mt-3 space-y-2">
                  <div v-for="a in previewAttachments" :key="a.fileId" class="flex items-center gap-2 p-2 rounded-lg bg-[var(--surface)] border border-[var(--border)]">
                    <div class="w-7 h-7 rounded bg-red-50 border border-red-200 flex items-center justify-center text-red-600">
                      <svg class="w-[14px] h-[14px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 1-2 2v16a2 2 0 0 1 2 2h12a2 2 0 0 1 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                    </div>
                    <div class="flex-1 min-w-0">
                      <div class="text-[12px] font-medium truncate">{{ a.name }}</div>
                      <div class="text-[10px] text-[var(--text-secondary)]">{{ a.size ? formatSize(a.size) : '' }}</div>
                    </div>
                    <button type="button" class="w-6 h-6 rounded-full bg-[var(--surface-2)] flex items-center justify-center hover:bg-red-100" @click="removeAttachment(a)">
                      <svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                    </button>
                  </div>
                </div>
              </div>

              <div class="space-y-3">
                <div>
                  <label class="text-[12px] font-semibold">Penandatangan</label>
                  <select v-model="penandatanganChoice" class="mt-1 w-full rounded-xl border border-[var(--border)] px-3 py-2.5 text-[13px] bg-[var(--surface-2)] text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500">
                    <option value="">-- Pilih --</option>
                    <option v-for="p in penandatanganPresets" :key="p" :value="p">{{ p }}</option>
                    <option value="__other__">Lainnya (input manual)</option>
                  </select>
                  <input v-if="penandatanganChoice === '__other__'" v-model="form.penandatangan" type="text" placeholder="Nama penandatangan" class="mt-2 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)] placeholder:text-[var(--text-muted)] px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" />
                </div>
                <div>
                  <label class="text-[12px] font-semibold">Jabatan</label>
                  <input v-model="form.jabatan" type="text" placeholder="Jabatan" class="mt-1 w-full rounded-xl border border-[var(--border)] px-3 py-2.5 text-[13px] bg-[var(--surface-2)] text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" />
                </div>
              </div>

              <div class="p-3 rounded-xl bg-[var(--surface)] border border-[var(--border)] space-y-2.5">
                <div class="text-[12px] font-semibold">Tampilkan di:</div>
                <label class="flex items-center gap-2 text-[12px] cursor-pointer">
                  <input v-model="form.tampilHomepage" type="checkbox" class="w-4 h-4" /> Homepage (banner penting)
                </label>
                <label class="flex items-center gap-2 text-[12px] cursor-pointer">
                  <input v-model="form.tampilHalaman" type="checkbox" class="w-4 h-4" /> Halaman Pengumuman
                </label>
                <label class="flex items-center gap-2 text-[12px] cursor-pointer">
                  <input v-model="form.kirimEmail" type="checkbox" class="w-4 h-4" /> Kirim Notifikasi Email ke Sekolah
                </label>
              </div>

              <div>
                <label class="text-[12px] font-semibold">Status Publikasi</label>
                <div class="mt-2 grid grid-cols-3 gap-2">
                  <button v-for="s in ['Draft','Aktif','Scheduled']" :key="s" type="button" @click="form.status = s"
                    :class="['py-2 rounded-lg border text-[12px] font-medium', form.status === s ? 'bg-slate-900 text-white border-slate-900' : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text)]']">
                    {{ s }}
                  </button>
                </div>
                <input v-if="form.status === 'Scheduled'" v-model="form.publishedAt" type="datetime-local" class="mt-2 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] px-3 py-2 text-[12px] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" />
              </div>

              <p v-if="error" class="text-[12.5px] text-red-500">{{ error }}</p>

              <div class="pt-2 flex gap-2">
                <button type="button" class="flex-1 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] text-[13px] font-medium hover:bg-[var(--surface-2)] disabled:opacity-50" :disabled="saving" :data-hs-overlay="`#${overlayId}`">Batal</button>
                <button type="button" class="flex-1 py-2.5 rounded-xl bg-[#2563EB] text-white text-[13px] font-semibold hover:bg-[#1D4ED8] disabled:opacity-50" :disabled="saving" @click="save()">
                  {{ saving ? 'Menyimpan...' : (editId ? 'Simpan Perubahan' : 'Terbitkan Pengumuman') }}
                </button>
              </div>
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
const props = withDefaults(defineProps<{ canDelete?: boolean }>(), { canDelete: false })
const emit = defineEmits<{ saved: []; delete: [] }>()

const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
const overlayId = `hs-pengumuman-${uid}`
const triggerBtn = ref<HTMLButtonElement | null>(null)
const closeBtn = ref<HTMLButtonElement | null>(null)
const fileInput = ref<HTMLInputElement | null>(null)

const editId = ref<number | null>(null)
const jenisOptions = ['Edaran Resmi', 'Jadwal Kegiatan', 'Libur & Cuti', 'Lomba & Seleksi', 'Bantuan Dana', 'Informasi PPID', 'Siaran Pers', 'Informasi Publik']
const penandatanganPresets = ['Drs. Ambrosius Kodo, M.Si', 'Dra. Maria G. S. D. - Sekdis', 'Kepala Bidang Kurikulum']

const form = reactive<any>({
  title: '', content: '', status: 'Draft', jenis: 'Informasi Publik', prioritas: 'BIASA',
  nomor: '', tanpaNomor: false, masaDari: '', masaSampai: '', permanen: false, countdown: false, pinned: false,
  penandatangan: '', jabatan: '', tampilHomepage: true, tampilHalaman: true, kirimEmail: false,
  publishedAt: '',
})
const error = ref('')
const saving = ref(false)
const toastMessage = ref('')
const dragOver = ref(false)
const uploading = ref(false)
const attachmentError = ref('')

type Attachment = { id?: number; fileId: string; name: string; size?: number; mimeType?: string }
const attachments = ref<Attachment[]>([])
const persistedAttachments = ref<Attachment[]>([])
const removedAttachmentIds = ref<Set<number>>(new Set())

const previewAttachments = computed(() => [
  ...persistedAttachments.value.filter((a) => !removedAttachmentIds.value.has(a.id ?? -1)),
  ...attachments.value,
])

const penandatanganChoice = ref('')

watch(penandatanganChoice, (v) => {
  if (v && v !== '__other__') form.penandatangan = v
})

function formatSize(bytes: number) {
  if (!bytes) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function removeAttachment(a: Attachment) {
  if (a.id) removedAttachmentIds.value.add(a.id)
  persistedAttachments.value = persistedAttachments.value.filter((x) => x.fileId !== a.fileId)
  attachments.value = attachments.value.filter((x) => x.fileId !== a.fileId)
}

async function uploadFiles(files: File[]) {
  uploading.value = true
  attachmentError.value = ''
  for (const file of files) {
    if (file.size > 5 * 1024 * 1024) {
      attachmentError.value = `${file.name} melebihi 5MB`
      continue
    }
    try {
      const fd = new FormData()
      fd.append('file', file)
      fd.append('maxMB', '5')
      const r: any = await $fetch('/api/upload', { method: 'POST', body: fd })
      attachments.value.push({ fileId: r.id, name: r.name || file.name, size: file.size, mimeType: r.mimeType || file.type })
    } catch (e: any) {
      attachmentError.value = e?.data?.statusMessage || e?.message || 'Upload gagal'
    }
  }
  uploading.value = false
}

function onFileSelect(e: Event) {
  const input = e.target as HTMLInputElement
  const files = Array.from(input.files || [])
  if (files.length) uploadFiles(files)
  input.value = ''
}

function onDrop(e: DragEvent) {
  dragOver.value = false
  const files = Array.from(e.dataTransfer?.files || [])
  if (files.length) uploadFiles(files)
}

const toLocalInput = (iso?: string | null) => {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
const toLocalDateTime = (iso?: string | null) => {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function open(row?: any) {
  editId.value = row?.id || null
  form.title = row?.title || ''
  form.content = row?.content || ''
  form.status = row?.status || 'Draft'
  form.jenis = row?.jenis || 'Informasi Publik'
  form.prioritas = row?.prioritas || 'BIASA'
  form.nomor = row?.nomor || ''
  form.tanpaNomor = !row?.nomor
  form.masaDari = toLocalInput(row?.masaDari)
  form.masaSampai = toLocalInput(row?.masaSampai)
  form.permanen = !!row?.permanen
  form.countdown = !!row?.countdown
  form.pinned = !!row?.pinned
  form.penandatangan = row?.penandatangan || ''
  form.jabatan = row?.jabatan || ''
  form.tampilHomepage = row?.tampilHomepage ?? true
  form.tampilHalaman = row?.tampilHalaman ?? true
  form.kirimEmail = !!row?.kirimEmail
  form.publishedAt = toLocalDateTime(row?.publishedAt)
  persistedAttachments.value = Array.isArray(row?.attachments) ? row.attachments.map((a: any) => ({
    id: a.id, fileId: a.fileId, name: a.name || a.fileId, size: a.size, mimeType: a.mimeType,
  })) : []
  attachments.value = []
  removedAttachmentIds.value = new Set()
  attachmentError.value = ''
  error.value = ''
  if (penandatanganPresets.includes(form.penandatangan)) {
    penandatanganChoice.value = form.penandatangan
  } else if (form.penandatangan) {
    penandatanganChoice.value = '__other__'
  } else {
    penandatanganChoice.value = ''
  }
  ;(window as any).HSStaticMethods?.autoInit?.()
  triggerBtn.value?.click()
}

async function save(statusOverride?: string) {
  if (!form.title?.trim()) { error.value = 'Judul wajib diisi'; return }
  if (!form.content || form.content === '<p></p>') { error.value = 'Konten tidak boleh kosong'; return }
  saving.value = true
  error.value = ''
  const status = statusOverride || form.status
  const payload = {
    title: form.title.trim(),
    content: form.content,
    status,
    jenis: form.jenis,
    prioritas: form.prioritas,
    nomor: form.tanpaNomor ? null : (form.nomor?.trim() || null),
    masaDari: form.permanen ? null : (form.masaDari ? new Date(form.masaDari).toISOString() : null),
    masaSampai: form.permanen ? null : (form.masaSampai ? new Date(form.masaSampai).toISOString() : null),
    permanen: form.permanen,
    countdown: form.countdown,
    pinned: form.pinned,
    penandatangan: form.penandatangan?.trim() || null,
    jabatan: form.jabatan?.trim() || null,
    tampilHomepage: form.tampilHomepage,
    tampilHalaman: form.tampilHalaman,
    kirimEmail: form.kirimEmail,
    publishedAt: form.status === 'Scheduled' && form.publishedAt ? new Date(form.publishedAt).toISOString() : null,
    attachments: attachments.value.map((a) => ({ fileId: a.fileId, name: a.name, size: a.size, mimeType: a.mimeType })),
    removedAttachmentIds: Array.from(removedAttachmentIds.value),
  }
  try {
    if (editId.value) await $fetch(`/api/pengumuman/${editId.value}`, { method: 'PUT', body: payload })
    else await $fetch('/api/pengumuman', { method: 'POST', body: payload })
    toastMessage.value = editId.value ? 'Pengumuman berhasil diperbarui' : 'Pengumuman berhasil diterbitkan'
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
<style scoped>
.animate-pulse { animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite; }
@keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: .5; } }
</style>
 filePath">
D:\project\dindikbud\app\components\admin\PengumumanModal.vue