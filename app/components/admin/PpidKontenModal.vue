<template>
  <button ref="triggerBtn" type="button" class="hidden" :data-hs-overlay="`#${overlayId}`">open</button>
  <div :id="overlayId" class="hs-overlay hidden size-full fixed top-0 start-0 z-[90] overflow-x-hidden overflow-y-auto pointer-events-none hs-overlay-backdrop-open:bg-black/50">
    <div class="hs-overlay-open:mt-4 hs-overlay-open:opacity-100 hs-overlay-open:duration-500 mt-0 opacity-0 ease-out transition-all sm:max-w-[720px] sm:w-full m-3 sm:mx-auto min-h-[calc(100%-3.5rem)]">
      <div class="w-full flex flex-col bg-[var(--surface)] border border-[var(--border)] shadow-2xl rounded-2xl pointer-events-auto max-h-[92vh] overflow-hidden">
        <div class="px-6 py-4 border-b border-[var(--border)] flex items-center justify-between">
          <div class="text-[16px] font-bold">Konten PPID</div>
          <button ref="closeBtn" type="button" class="w-8 h-8 rounded-full bg-[var(--surface-2)] flex items-center justify-center hover:bg-[var(--border)]" :data-hs-overlay="`#${overlayId}`" aria-label="Close">
            <svg class="shrink-0 w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
          </button>
        </div>

        <div class="flex-1 overflow-y-auto p-6 space-y-5">
          <div>
            <label class="text-[12px] font-semibold">Tentang PPID</label>
            <textarea v-model="tentang" rows="5" placeholder="Penjelasan singkat tentang PPID..." class="mt-1 w-full px-3 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)] placeholder:text-[var(--text-muted)] text-[13px] focus:outline-none resize-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"></textarea>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="text-[12px] font-semibold">Alamat</label>
              <input v-model="kontak.alamat" type="text" class="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)] placeholder:text-[var(--text-muted)] px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" />
            </div>
            <div>
              <label class="text-[12px] font-semibold">Email</label>
              <input v-model="kontak.email" type="email" class="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)] placeholder:text-[var(--text-muted)] px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" />
            </div>
            <div>
              <label class="text-[12px] font-semibold">Telepon</label>
              <input v-model="kontak.telepon" type="text" class="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)] placeholder:text-[var(--text-muted)] px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" />
            </div>
            <div>
              <label class="text-[12px] font-semibold">Jam Layanan</label>
              <input v-model="kontak.jamLayanan" type="text" placeholder="Senin-Jumat: 08.00 - 15.00 WITA" class="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)] placeholder:text-[var(--text-muted)] px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" />
            </div>
          </div>

          <p v-if="error" class="text-[12.5px] text-red-500">{{ error }}</p>
        </div>

        <div class="flex justify-end items-center gap-x-2 py-3 px-5 border-t border-[var(--border)]">
          <button type="button" class="px-4 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:bg-[var(--surface-2)] text-[13px] font-medium" :data-hs-overlay="`#${overlayId}`" :disabled="saving">Batal</button>
          <button type="button" class="px-4 py-2 rounded-xl bg-blue-600 text-white text-[13px] font-semibold hover:bg-blue-700 disabled:opacity-50" :disabled="saving" @click="save">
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
const overlayId = `hs-ppid-konten-${uid}`
const triggerBtn = ref<HTMLButtonElement | null>(null)
const closeBtn = ref<HTMLButtonElement | null>(null)

const tentang = ref('')
const kontak = reactive({ alamat: '', email: '', telepon: '', jamLayanan: '' })
const error = ref('')
const saving = ref(false)

function parseJson(v: any) {
  if (!v) return null
  if (typeof v === 'object') return v
  try { return JSON.parse(v) } catch { return null }
}

function open(profilData: Record<string, any> = {}) {
  tentang.value = profilData.ppid_tentang || ''
  const k = parseJson(profilData.ppid_kontak) || {}
  kontak.alamat = k.alamat || ''
  kontak.email = k.email || ''
  kontak.telepon = k.telepon || ''
  kontak.jamLayanan = k.jamLayanan || ''
  error.value = ''
  ;(window as any).HSStaticMethods?.autoInit?.()
  triggerBtn.value?.click()
}

async function save() {
  saving.value = true
  error.value = ''
  try {
    await $fetch('/api/profil', {
      method: 'PUT',
      body: {
        ppid_tentang: tentang.value,
        ppid_kontak: JSON.stringify(kontak),
      },
    })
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
