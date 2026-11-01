<template>
  <button ref="triggerBtn" type="button" class="hidden" :data-hs-overlay="`#${overlayId}`">open</button>
  <div :id="overlayId" class="hs-overlay hidden size-full fixed top-0 start-0 z-[90] overflow-x-hidden overflow-y-auto pointer-events-none hs-overlay-backdrop-open:bg-black/50">
    <div class="hs-overlay-open:mt-7 hs-overlay-open:opacity-100 hs-overlay-open:duration-500 mt-0 opacity-0 ease-out transition-all sm:max-w-[720px] sm:w-full m-3 sm:mx-auto min-h-[calc(100%-3.5rem)] flex items-center">
      <div class="w-full flex flex-col bg-white dark:bg-[var(--surface)] border border-slate-200 dark:border-[var(--border)] shadow-[0_24px_60px_-20px_rgba(15,23,42,0.5)] rounded-[20px] pointer-events-auto overflow-hidden max-h-[96vh]">
        <div class="px-6 py-5 border-b border-slate-100 dark:border-[var(--border)] flex items-center justify-between shrink-0">
          <div>
            <h3 class="text-[16px] font-bold text-slate-900 dark:text-white">{{ editId ? 'Edit Agenda' : 'Tambah Agenda Baru' }}</h3>
            <p class="text-[12px] text-slate-500 mt-0.5">Lengkapi detail kegiatan dinas — {{ form.startAt ? new Date(form.startAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : 'pilih tanggal' }}</p>
          </div>
          <button ref="closeBtn" type="button" class="w-8 h-8 rounded-full bg-slate-100 dark:bg-[var(--surface-2)] flex items-center justify-center hover:bg-slate-200 dark:hover:bg-[var(--border)] text-slate-500" :data-hs-overlay="`#${overlayId}`" aria-label="Close">
            <svg class="shrink-0 w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
          </button>
        </div>

        <div class="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          <!-- Judul -->
          <div class="space-y-2">
            <label class="text-[12px] font-semibold tracking-wide uppercase text-slate-600">Judul Agenda <span class="text-red-500">*</span></label>
            <input v-model="form.title" type="text" placeholder="Contoh: Rakor Pendidikan se-NTT" class="w-full h-[44px] rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] px-3 text-[14px] outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10" />
          </div>

          <!-- Kategori + Prioritas -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div class="space-y-2">
              <label class="text-[12px] font-semibold tracking-wide uppercase text-slate-600">Kategori</label>
              <select v-model="form.category" class="w-full h-[44px] rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] px-3 text-[14px] outline-none focus:border-blue-500">
                <option value="">Pilih kategori</option>
                <option value="Rapat">Rapat</option>
                <option value="Sosialisasi">Sosialisasi</option>
                <option value="Pelatihan">Pelatihan</option>
                <option value="Workshop">Workshop</option>
                <option value="Seminar">Seminar</option>
                <option value="Upacara">Upacara</option>
                <option value="Festival Budaya">Festival Budaya</option>
                <option value="Kunjungan">Kunjungan</option>
                <option value="Lomba">Lomba</option>
                <option value="Lainnya">Lainnya</option>
              </select>
            </div>
            <div class="space-y-2">
              <label class="text-[12px] font-semibold tracking-wide uppercase text-slate-600">Prioritas</label>
              <select v-model="form.priority" class="w-full h-[44px] rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] px-3 text-[14px] outline-none focus:border-blue-500">
                <option value="biasa">Biasa</option>
                <option value="penting">Penting</option>
                <option value="mendesak">Mendesak</option>
              </select>
            </div>
          </div>

          <!-- Tanggal & Waktu -->
          <div class="space-y-2">
            <label class="text-[12px] font-semibold tracking-wide uppercase text-slate-600">Tanggal & Waktu <span class="text-red-500">*</span></label>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="text-[11px] text-slate-500 mb-1 block">Mulai</label>
                <input v-model="form.startAt" type="datetime-local" class="w-full h-[44px] rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] px-3 text-[14px] outline-none focus:border-blue-500" />
              </div>
              <div>
                <label class="text-[11px] text-slate-500 mb-1 block">Selesai</label>
                <input v-model="form.endAt" type="datetime-local" class="w-full h-[44px] rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] px-3 text-[14px] outline-none focus:border-blue-500" />
              </div>
            </div>
          </div>

          <!-- Lokasi -->
          <div class="space-y-2">
            <label class="text-[12px] font-semibold tracking-wide uppercase text-slate-600">Lokasi</label>
            <input v-model="form.location" type="text" placeholder="Aula El Tari Kupang" class="w-full h-[44px] rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] px-3 text-[14px] outline-none focus:border-blue-500" />
            <input v-model="form.mapsLink" type="url" placeholder="https://maps.google.com/... (opsional)" class="w-full h-[44px] rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] px-3 text-[13px] outline-none focus:border-blue-500" />
          </div>

          <!-- PIC + Peserta + Zona Waktu -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div class="space-y-2">
              <label class="text-[12px] font-semibold tracking-wide uppercase text-slate-600">Penanggung Jawab (PIC)</label>
              <input v-model="form.organizer" type="text" placeholder="Admin Disdikbud" class="w-full h-[44px] rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] px-3 text-[14px] outline-none focus:border-blue-500" />
            </div>
            <div class="space-y-2">
              <label class="text-[12px] font-semibold tracking-wide uppercase text-slate-600">Peserta (jumlah)</label>
              <input v-model.number="form.participants" type="number" min="0" placeholder="0" class="w-full h-[44px] rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] px-3 text-[14px] outline-none focus:border-blue-500" />
            </div>
            <div class="space-y-2">
              <label class="text-[12px] font-semibold tracking-wide uppercase text-slate-600">Zona Waktu</label>
              <select v-model="form.timezone" class="w-full h-[44px] rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] px-3 text-[14px] outline-none focus:border-blue-500">
                <option value="WIB">WIB</option>
                <option value="WITA">WITA</option>
                <option value="WIT">WIT</option>
              </select>
            </div>
          </div>

          <!-- Deskripsi -->
          <div class="space-y-2">
            <label class="text-[12px] font-semibold tracking-wide uppercase text-slate-600">Deskripsi Kegiatan</label>
            <textarea v-model="form.description" rows="4" placeholder="Jelaskan tujuan, rangkaian acara, dan output kegiatan..." class="w-full min-h-[96px] rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] p-3 text-[13.5px] outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 resize-none"></textarea>
          </div>

          <!-- Pengingat + Warna -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div class="space-y-2">
              <label class="text-[12px] font-semibold tracking-wide uppercase text-slate-600">Pengingat</label>
              <select v-model="form.reminder" class="w-full h-[44px] rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] px-3 text-[14px] outline-none focus:border-blue-500">
                <option value="">Tidak ada</option>
                <option value="1 jam sebelum">1 jam sebelum</option>
                <option value="1 hari sebelum">1 hari sebelum</option>
                <option value="2 hari sebelum">2 hari sebelum</option>
              </select>
            </div>
            <div class="space-y-2">
              <label class="text-[12px] font-semibold tracking-wide uppercase text-slate-600">Warna Kalender</label>
              <div class="flex gap-2">
                <button v-for="c in colors" :key="c" type="button" @click="form.color = c" class="w-8 h-8 rounded-full border-2 transition" :class="form.color === c ? 'border-slate-900 dark:border-white scale-110' : 'border-transparent'" :style="{ backgroundColor: c }"></button>
              </div>
            </div>
          </div>

          <!-- Link Online + Anggaran -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div class="space-y-2">
              <label class="text-[12px] font-semibold tracking-wide uppercase text-slate-600">Link Online Meeting (opsional)</label>
              <input v-model="form.linkOnline" type="url" placeholder="https://meet.google.com/..." class="w-full h-[44px] rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] px-3 text-[13px] outline-none focus:border-blue-500" />
            </div>
            <div class="space-y-2">
              <label class="text-[12px] font-semibold tracking-wide uppercase text-slate-600">Anggaran (opsional)</label>
              <input v-model="form.budget" type="text" placeholder="Rp 0" class="w-full h-[44px] rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] px-3 text-[13px] outline-none focus:border-blue-500" />
            </div>
          </div>

          <!-- Lampiran PDF -->
          <div class="space-y-2">
            <label class="text-[12px] font-semibold tracking-wide uppercase text-slate-600">Lampiran Surat Undangan (PDF)</label>
            <div class="rounded-xl border-2 border-dashed border-slate-200 dark:border-[var(--border)] p-4 text-center">
              <div v-if="uploading" class="text-[13px] text-slate-500">Mengupload...</div>
              <div v-else-if="form.attachmentDriveId" class="flex items-center justify-between gap-3">
                <div class="flex items-center gap-2 min-w-0">
                  <span class="text-[18px]">📄</span>
                  <span class="text-[13px] text-slate-700 dark:text-white truncate">Lampiran terupload</span>
                </div>
                <button type="button" class="text-[12px] text-red-500 hover:underline" @click="form.attachmentDriveId = ''">Hapus</button>
              </div>
              <div v-else>
                <p class="text-[13px] text-slate-500 mb-2">Seret file atau klik untuk upload</p>
                <label class="inline-flex items-center gap-2 px-4 h-9 rounded-xl bg-blue-600 text-white text-[13px] font-semibold cursor-pointer hover:bg-blue-700">
                  Pilih File (PDF)
                  <input type="file" accept="application/pdf" class="hidden" @change="onFile" />
                </label>
                <p class="text-[11px] text-slate-400 mt-2">PDF max 5MB</p>
              </div>
            </div>
          </div>

          <!-- Checklist -->
          <div class="space-y-2">
            <label class="text-[12px] font-semibold tracking-wide uppercase text-slate-600">Checklist Persiapan</label>
            <div class="min-h-[40px] rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] p-2 flex flex-wrap gap-1.5 items-center">
              <span v-for="(t, i) in form.checklist" :key="i" class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-900 text-white text-[11px] font-medium">
                {{ t }} <button type="button" @click="form.checklist.splice(i, 1)" class="text-white/70 hover:text-white">×</button>
              </span>
              <input v-model="checklistInput" type="text" @keydown.enter.prevent="addChecklist" placeholder="Tambah item" class="flex-1 min-w-[120px] h-7 outline-none text-[13px] px-1 bg-transparent" />
            </div>
          </div>

          <!-- Toggles -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label class="flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-slate-50 dark:bg-[var(--surface-2)] cursor-pointer">
              <span class="text-[13px] font-medium">Tampilkan di Website Publik</span>
              <input type="checkbox" v-model="form.showInPublic" class="w-4 h-4 accent-blue-600" />
            </label>
            <label class="flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-slate-50 dark:bg-[var(--surface-2)] cursor-pointer">
              <span class="text-[13px] font-medium">Tampilkan di Slider Beranda</span>
              <input type="checkbox" v-model="form.showInSlider" class="w-4 h-4 accent-blue-600" />
            </label>
          </div>

          <!-- Status -->
          <div class="space-y-2">
            <label class="text-[12px] font-semibold tracking-wide uppercase text-slate-600">Status</label>
            <select v-model="form.status" class="w-full h-[44px] rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] px-3 text-[14px] outline-none focus:border-blue-500">
              <option value="terjadwal">Terjadwal</option>
              <option value="berlangsung">Berlangsung</option>
              <option value="selesai">Selesai</option>
              <option value="dibatalkan">Dibatalkan</option>
            </select>
          </div>

          <p v-if="error" class="text-[12.5px] text-red-500">{{ error }}</p>
        </div>

        <div class="px-6 py-4 border-t border-slate-100 dark:border-[var(--border)] bg-slate-50/40 dark:bg-[var(--surface-2)]/40 flex items-center justify-end gap-2 shrink-0">
          <button type="button" class="h-10 px-5 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] text-[13px] font-semibold hover:bg-slate-50 dark:hover:bg-[var(--surface-2)]" :data-hs-overlay="`#${overlayId}`" :disabled="saving || uploading">Batal</button>
          <button type="button" class="h-10 px-6 rounded-xl bg-[#2563eb] hover:bg-blue-700 text-white text-[13px] font-semibold inline-flex items-center gap-2" :disabled="saving || uploading" @click="save">
            {{ saving ? 'Menyimpan...' : (editId ? 'Simpan Agenda' : 'Tambah Agenda') }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const emit = defineEmits<{ saved: [] }>()

const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
const overlayId = `hs-agenda-${uid}`
const triggerBtn = ref<HTMLButtonElement | null>(null)
const closeBtn = ref<HTMLButtonElement | null>(null)

const editId = ref<number | null>(null)
const error = ref('')
const saving = ref(false)
const uploading = ref(false)
const checklistInput = ref('')

const colors = ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#64748b']

const form = reactive({
  title: '',
  description: '',
  location: '',
  startAt: '',
  endAt: '',
  category: '',
  status: 'terjadwal',
  priority: 'biasa',
  organizer: '',
  participants: null as number | null,
  color: '#2563eb',
  reminder: '',
  timezone: 'WITA',
  linkOnline: '',
  mapsLink: '',
  attachmentDriveId: '',
  budget: '',
  showInSlider: false,
  showInPublic: true,
  checklist: [] as string[],
})

function open(row?: any) {
  editId.value = row?.id || null
  form.title = row?.title || ''
  form.description = row?.description || ''
  form.location = row?.location || ''
  form.startAt = row?.startAt ? String(row.startAt).slice(0, 16) : ''
  form.endAt = row?.endAt ? String(row.endAt).slice(0, 16) : ''
  form.category = row?.category || ''
  form.status = row?.status || 'terjadwal'
  form.priority = row?.priority || 'biasa'
  form.organizer = row?.organizer || ''
  form.participants = row?.participants ?? null
  form.color = row?.color || '#2563eb'
  form.reminder = row?.reminder || ''
  form.timezone = row?.timezone || 'WITA'
  form.linkOnline = row?.linkOnline || ''
  form.mapsLink = row?.mapsLink || ''
  form.attachmentDriveId = row?.attachmentDriveId || ''
  form.budget = row?.budget || ''
  form.showInSlider = !!row?.showInSlider
  form.showInPublic = row?.showInPublic != null ? !!row.showInPublic : true
  form.checklist = row?.checklist ? String(row.checklist).split(',').map((s: string) => s.trim()).filter(Boolean) : []
  error.value = ''
  checklistInput.value = ''
  ;(window as any).HSStaticMethods?.autoInit?.()
  triggerBtn.value?.click()
}

function addChecklist() {
  const v = checklistInput.value.trim()
  if (!v) return
  if (!form.checklist.includes(v)) form.checklist.push(v)
  checklistInput.value = ''
}

async function onFile(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  if (file.size > 5 * 1024 * 1024) { error.value = 'File melebihi 5MB'; return }
  uploading.value = true
  error.value = ''
  try {
    const fd = new FormData()
    fd.append('file', file)
    const res: any = await $fetch('/api/upload', { method: 'POST', body: fd })
    form.attachmentDriveId = res.id
  } catch (e: any) {
    error.value = e?.data?.statusMessage || e?.message || 'Gagal upload'
  } finally {
    uploading.value = false
  }
  input.value = ''
}

async function save() {
  if (!form.title.trim() || !form.startAt) {
    error.value = 'Judul dan tanggal mulai wajib diisi'
    return
  }
  saving.value = true
  error.value = ''
  try {
    const payload = {
      title: form.title.trim(),
      description: form.description.trim() || null,
      location: form.location.trim() || null,
      startAt: form.startAt,
      endAt: form.endAt || null,
      category: form.category || null,
      status: form.status,
      priority: form.priority,
      organizer: form.organizer.trim() || null,
      participants: form.participants,
      color: form.color,
      reminder: form.reminder || null,
      timezone: form.timezone,
      linkOnline: form.linkOnline.trim() || null,
      mapsLink: form.mapsLink.trim() || null,
      attachmentDriveId: form.attachmentDriveId || null,
      budget: form.budget.trim() || null,
      showInSlider: form.showInSlider,
      showInPublic: form.showInPublic,
      checklist: form.checklist,
    }
    if (editId.value) {
      await $fetch(`/api/agenda/${editId.value}`, { method: 'PUT', body: payload })
    } else {
      await $fetch('/api/agenda', { method: 'POST', body: payload })
    }
    emit('saved')
    closeBtn.value?.click()
  } catch (e: any) {
    error.value = e?.data?.statusMessage || e?.message || 'Gagal menyimpan agenda'
  } finally {
    saving.value = false
  }
}

defineExpose({ open })
</script>