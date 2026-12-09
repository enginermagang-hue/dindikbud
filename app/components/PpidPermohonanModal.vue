<template>
  <button ref="triggerBtn" type="button" class="hidden" :data-hs-overlay="`#${overlayId}`">open</button>
  <div :id="overlayId" class="hs-overlay hidden size-full fixed top-0 start-0 z-[90] overflow-x-hidden overflow-y-auto pointer-events-none hs-overlay-backdrop-open:bg-black/50">
    <div class="hs-overlay-open:mt-7 hs-overlay-open:opacity-100 hs-overlay-open:duration-500 mt-0 opacity-0 ease-out transition-all sm:max-w-2xl sm:w-full m-3 sm:mx-auto min-h-[calc(100%-3.5rem)] flex items-center">
      <div class="w-full flex flex-col bg-[var(--surface)] border border-[var(--border)] shadow-2xl rounded-2xl pointer-events-auto max-h-[92vh]">
        <div class="flex justify-between items-center py-3 px-5 border-b border-[var(--border)]">
          <h3 class="text-[15px] font-bold">{{ success ? 'Permohonan Terkirim' : judulForm }}</h3>
          <button ref="closeBtn" type="button" class="text-[var(--text-muted)] hover:text-[var(--text)]" :data-hs-overlay="`#${overlayId}`" aria-label="Close">
            <svg class="shrink-0 w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
          </button>
        </div>

        <div class="p-5 overflow-y-auto">
          <!-- SUCCESS -->
          <div v-if="success" class="text-center py-6">
            <div class="w-14 h-14 mx-auto rounded-full bg-emerald-50 text-emerald-600 grid place-items-center">
              <svg class="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 6 9 17l-5-5"/></svg>
            </div>
            <p class="mt-4 text-[13.5px] text-[var(--text-secondary)]">Simpan nomor tiket Anda untuk memantau status:</p>
            <div class="mt-3 inline-block px-4 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] font-mono text-[16px] font-bold tracking-wider">{{ ticketNo }}</div>
            <div class="mt-5">
              <button type="button" class="px-5 py-2.5 rounded-xl bg-brand-700 text-white text-[13px] font-semibold" :data-hs-overlay="`#${overlayId}`">Tutup</button>
            </div>
          </div>

          <!-- FORM -->
          <div v-else class="space-y-4">
            <div>
              <label class="text-[12px] font-semibold">Jenis Layanan</label>
              <div class="mt-1.5 grid grid-cols-3 gap-1.5">
                <button v-for="j in jenisOptions" :key="j.value" type="button" @click="form.jenis = j.value"
                  :class="['text-[11.5px] px-2 py-2 rounded-lg border text-left leading-tight', form.jenis === j.value ? 'bg-slate-900 text-white border-slate-900' : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text)] hover:bg-[var(--surface-2)]']">
                  {{ j.label }}
                </button>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="text-[12px] font-semibold">Nama Lengkap *</label>
                <input v-model="form.name" type="text" class="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" />
              </div>
              <div>
                <label class="text-[12px] font-semibold">Email *</label>
                <input v-model="form.email" type="email" class="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" />
              </div>
              <div>
                <label class="text-[12px] font-semibold">Telepon</label>
                <input v-model="form.phone" type="text" class="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" />
              </div>
              <div>
                <label class="text-[12px] font-semibold">No. Identitas (NIK)</label>
                <input v-model="form.identityNo" type="text" class="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" />
              </div>
            </div>

            <div>
              <label class="text-[12px] font-semibold">Alamat</label>
              <input v-model="form.alamat" type="text" class="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" />
            </div>

            <div>
              <label class="text-[12px] font-semibold">Rincian Permohonan Informasi *</label>
              <textarea v-model="form.rincian" rows="4" placeholder="Uraikan informasi yang Anda butuhkan..." class="mt-1 w-full px-3 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] text-[13px] focus:outline-none resize-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"></textarea>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="text-[12px] font-semibold">Tujuan Penggunaan</label>
                <input v-model="form.tujuan" type="text" class="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" />
              </div>
              <div>
                <label class="text-[12px] font-semibold">Cara Memperoleh</label>
                <select v-model="form.caraPeroleh" class="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500">
                  <option value="">-- Pilih --</option>
                  <option value="Salinan Digital">Salinan Digital</option>
                  <option value="Salinan Cetak">Salinan Cetak</option>
                  <option value="Melihat/Membaca di Tempat">Melihat/Membaca di Tempat</option>
                </select>
              </div>
            </div>

            <p v-if="error" class="text-[12.5px] text-red-500">{{ error }}</p>
          </div>
        </div>

        <div v-if="!success" class="flex justify-end items-center gap-x-2 py-3 px-5 border-t border-[var(--border)]">
          <button type="button" class="px-4 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:bg-[var(--surface-2)] text-[13px] font-medium" :data-hs-overlay="`#${overlayId}`" :disabled="saving">Batal</button>
          <button type="button" class="px-4 py-2 rounded-xl bg-brand-700 text-white text-[13px] font-semibold hover:bg-brand-800 disabled:opacity-50" :disabled="saving" @click="submit">
            {{ saving ? 'Mengirim...' : 'Kirim Permohonan' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const emit = defineEmits<{ submitted: [ticketNo: string] }>()

const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
const overlayId = `hs-ppid-request-${uid}`
const triggerBtn = ref<HTMLButtonElement | null>(null)
const closeBtn = ref<HTMLButtonElement | null>(null)

const jenisOptions = [
  { value: 'permohonan', label: 'Permohonan Informasi' },
  { value: 'pengaduan', label: 'Pengaduan' },
  { value: 'bantuan', label: 'Bantuan Pendidikan' },
]
const judulForm = computed(() => {
  const m: Record<string, string> = { permohonan: 'Permohonan Informasi Publik', pengaduan: 'Pelaporan / Pengaduan', bantuan: 'Informasi Bantuan Pendidikan' }
  return m[form.jenis] || 'Ajukan Layanan'
})

const form = reactive<any>({ jenis: 'permohonan', name: '', email: '', phone: '', identityNo: '', alamat: '', rincian: '', tujuan: '', caraPeroleh: '' })
const error = ref('')
const saving = ref(false)
const success = ref(false)
const ticketNo = ref('')

function open(jenis = 'permohonan') {
  form.jenis = jenis
  form.name = ''
  form.email = ''
  form.phone = ''
  form.identityNo = ''
  form.alamat = ''
  form.rincian = ''
  form.tujuan = ''
  form.caraPeroleh = ''
  error.value = ''
  success.value = false
  ticketNo.value = ''
  ;(window as any).HSStaticMethods?.autoInit?.()
  triggerBtn.value?.click()
}

async function submit() {
  error.value = ''
  if (!form.name?.trim() || !form.email?.trim() || !form.rincian?.trim()) {
    error.value = 'Nama, email, dan rincian wajib diisi'
    return
  }
  saving.value = true
  try {
    const res: any = await $fetch('/api/ppid/permohonan', { method: 'POST', body: { ...form } })
    ticketNo.value = res.ticketNo
    success.value = true
    emit('submitted', res.ticketNo)
  } catch (e: any) {
    error.value = e?.data?.statusMessage || e?.message || 'Gagal mengirim permohonan'
  } finally {
    saving.value = false
  }
}

defineExpose({ open })
</script>
