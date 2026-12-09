<template>
  <button ref="triggerBtn" type="button" class="hidden" :data-hs-overlay="`#${overlayId}`">open</button>
  <div :id="overlayId" class="hs-overlay hidden size-full fixed top-0 start-0 z-[90] overflow-x-hidden overflow-y-auto pointer-events-none hs-overlay-backdrop-open:bg-black/50">
    <div class="hs-overlay-open:mt-7 hs-overlay-open:opacity-100 hs-overlay-open:duration-500 mt-0 opacity-0 ease-out transition-all sm:max-w-2xl sm:w-full m-3 sm:mx-auto min-h-[calc(100%-3.5rem)] flex items-center">
      <div class="w-full flex flex-col bg-[var(--surface)] border border-[var(--border)] shadow-[0_16px_40px_-12px_rgba(0,0,0,0.25)] rounded-2xl pointer-events-auto max-h-[90vh]">
        <div class="flex justify-between items-center py-3 px-5 border-b border-[var(--border)]">
          <h3 class="text-[15px] font-semibold">Detail Permohonan <span class="text-[12.5px] text-[var(--text-muted)] font-normal">{{ form.ticketNo }}</span></h3>
          <button ref="closeBtn" type="button" class="text-[var(--text-muted)] hover:text-[var(--text)]" :data-hs-overlay="`#${overlayId}`" aria-label="Close">
            <svg class="shrink-0 w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
          </button>
        </div>

        <div class="p-5 overflow-y-auto space-y-4">
          <div class="flex items-center gap-2">
            <span class="text-[11px] px-2 py-0.5 rounded-full border font-semibold" :class="statusClass(form.status)">{{ statusLabel(form.status) }}</span>
            <span class="text-[12px] text-[var(--text-muted)]">{{ formatDate(form.createdAt) }}</span>
            <span class="text-[11px] px-2 py-0.5 rounded-full bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text-secondary)] font-semibold capitalize">{{ form.jenis }}</span>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase mb-1">Pemohon</label>
              <p class="text-[13.5px] font-medium">{{ form.name }}</p>
            </div>
            <div>
              <label class="block text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase mb-1">Email</label>
              <p class="text-[13.5px]">{{ form.email }}</p>
            </div>
            <div>
              <label class="block text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase mb-1">Telepon</label>
              <p class="text-[13.5px]">{{ form.phone || '—' }}</p>
            </div>
            <div>
              <label class="block text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase mb-1">Identitas</label>
              <p class="text-[13.5px]">{{ form.identityNo || '—' }}</p>
            </div>
            <div class="sm:col-span-2">
              <label class="block text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase mb-1">Alamat</label>
              <p class="text-[13.5px]">{{ form.alamat || '—' }}</p>
            </div>
          </div>

          <div>
            <label class="block text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase mb-1">Rincian Permohonan</label>
            <div class="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13.5px] leading-relaxed whitespace-pre-wrap">{{ form.rincian }}</div>
          </div>
          <div v-if="form.tujuan || form.caraPeroleh" class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase mb-1">Tujuan</label>
              <p class="text-[13.5px]">{{ form.tujuan || '—' }}</p>
            </div>
            <div>
              <label class="block text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase mb-1">Cara Peroleh</label>
              <p class="text-[13.5px]">{{ form.caraPeroleh || '—' }}</p>
            </div>
          </div>

          <div class="pt-4 border-t border-[var(--border)]">
            <label class="block text-[12.5px] font-medium mb-1.5">Status <span class="text-red-500">*</span></label>
            <select v-model="form.status" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
              <option value="baru">Baru</option>
              <option value="diproses">Diproses</option>
              <option value="selesai">Selesai</option>
              <option value="ditolak">Ditolak</option>
            </select>
          </div>
          <div>
            <label class="block text-[12.5px] font-medium mb-1.5">Catatan / Tanggapan</label>
            <textarea v-model="form.note" rows="4" placeholder="Tulis tanggapan..." class="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"></textarea>
          </div>

          <p v-if="error" class="text-[12.5px] text-red-500">{{ error }}</p>
        </div>

        <div class="flex justify-end items-center gap-x-2 py-3 px-5 border-t border-[var(--border)]">
          <button type="button" class="px-4 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] hover:bg-[var(--border)] text-[13px] font-medium transition-colors" :data-hs-overlay="`#${overlayId}`" :disabled="saving">Batal</button>
          <button type="button" class="px-4 py-2 rounded-xl bg-blue-600 text-white text-[13px] font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors" :disabled="saving" @click="save">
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
const overlayId = `hs-ppid-perm-${uid}`
const triggerBtn = ref<HTMLButtonElement | null>(null)
const closeBtn = ref<HTMLButtonElement | null>(null)

const form = reactive<any>({
  id: 0, ticketNo: '', jenis: '', name: '', email: '', phone: '', identityNo: '', alamat: '',
  rincian: '', tujuan: '', caraPeroleh: '', status: 'baru', note: '', createdAt: '',
})
const error = ref('')
const saving = ref(false)

function open(row?: any) {
  form.id = row?.id || 0
  form.ticketNo = row?.ticketNo || ''
  form.jenis = row?.jenis || ''
  form.name = row?.name || ''
  form.email = row?.email || ''
  form.phone = row?.phone || ''
  form.identityNo = row?.identityNo || ''
  form.alamat = row?.alamat || ''
  form.rincian = row?.rincian || ''
  form.tujuan = row?.tujuan || ''
  form.caraPeroleh = row?.caraPeroleh || ''
  form.status = row?.status || 'baru'
  form.note = row?.note || ''
  form.createdAt = row?.createdAt || ''
  error.value = ''
  ;(window as any).HSStaticMethods?.autoInit?.()
  triggerBtn.value?.click()
}

async function save() {
  if (!form.id) return
  saving.value = true
  error.value = ''
  try {
    await $fetch(`/api/admin/ppid-permohonan/${form.id}`, {
      method: 'PUT',
      body: { status: form.status, note: form.note },
    })
    emit('saved')
    closeBtn.value?.click()
  } catch (e: any) {
    error.value = e?.data?.statusMessage || e?.message || 'Gagal menyimpan'
  } finally {
    saving.value = false
  }
}

function statusLabel(s: string) {
  const m: Record<string, string> = { baru: 'Baru', diproses: 'Diproses', selesai: 'Selesai', ditolak: 'Ditolak' }
  return m[s] || s
}
function statusClass(s: string) {
  const m: Record<string, string> = {
    baru: 'bg-amber-50 text-amber-700 border-amber-200',
    diproses: 'bg-blue-50 text-blue-700 border-blue-200',
    selesai: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    ditolak: 'bg-red-50 text-red-700 border-red-200',
  }
  return m[s] || 'bg-gray-50 text-gray-700 border-gray-200'
}
function formatDate(input: any) {
  if (!input) return ''
  const d = new Date(input)
  if (Number.isNaN(d.getTime())) return input
  return d.toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

defineExpose({ open })
</script>
