<template>
  <div>
    <div class="flex flex-wrap items-center justify-between gap-3 mb-6">
      <div>
        <h1 class="text-[22px] lg:text-[26px] font-bold tracking-tight leading-tight">Permohonan Layanan</h1>
        <p class="text-[12.5px] text-[var(--text-muted)] mt-0.5">{{ filtered.length }} permohonan ditemukan</p>
      </div>
      <div class="flex items-center gap-2">
        <select v-model="statusFilter" class="h-9 px-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all">
          <option value="">Semua Status</option>
          <option value="baru">Baru</option>
          <option value="diproses">Diproses</option>
          <option value="selesai">Selesai</option>
          <option value="ditolak">Ditolak</option>
        </select>
        <input v-model="search" type="text" placeholder="Cari tiket / nama..." class="h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all w-full sm:w-56" />
      </div>
    </div>

    <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
      <div class="overflow-x-auto max-w-full">
        <table class="min-w-[860px] w-full divide-y divide-[var(--border)]">
          <thead>
            <tr class="bg-[var(--surface-2)]/60">
              <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Tiket</th>
              <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Layanan</th>
              <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Pemohon</th>
              <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Status</th>
              <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Tanggal</th>
              <th class="px-4 py-3 text-right text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[var(--border)]">
            <tr v-for="row in paginated" :key="row.id" class="hover:bg-[var(--surface-2)]/50 cursor-pointer" @click="openDetail(row)">
              <td class="px-4 py-3.5 text-[12px] font-mono font-semibold whitespace-nowrap">{{ row.ticketNo }}</td>
              <td class="px-4 py-3.5">
                <div class="text-[13px] font-medium">{{ row.layananTitle || '—' }}</div>
                <div class="text-[11.5px] text-[var(--text-muted)] truncate max-w-[240px]">{{ row.message || 'Tanpa keterangan' }}</div>
              </td>
              <td class="px-4 py-3.5">
                <div class="text-[13px]">{{ row.name }}</div>
                <div class="text-[11.5px] text-[var(--text-muted)]">{{ row.phone || row.email }}</div>
              </td>
              <td class="px-4 py-3.5">
                <span class="text-[11px] px-2 py-0.5 rounded-full border font-semibold" :class="statusClass(row.status)">{{ statusLabel(row.status) }}</span>
              </td>
              <td class="px-4 py-3.5 text-[12px] whitespace-nowrap text-[var(--text-muted)]">{{ formatDate(row.createdAt) }}</td>
              <td class="px-4 py-3.5" @click.stop>
                <div class="flex items-center justify-end gap-1">
                  <button type="button" class="inline-flex items-center justify-center w-8 h-8 rounded-xl border border-[var(--border)] hover:bg-[var(--surface-2)] bg-[var(--surface)] shadow-sm transition-colors" aria-label="Detail" @click="openDetail(row)">
                    <svg class="w-4 h-4 text-[var(--text-muted)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" /></svg>
                  </button>
                  <button type="button" class="inline-flex items-center justify-center w-8 h-8 rounded-xl border border-red-200 text-red-500 hover:bg-red-50 transition-colors" aria-label="Hapus" @click="remove(row)">
                    <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="!paginated.length">
              <td colspan="6" class="px-4 py-8 text-center text-[var(--text-muted)] text-sm">
                {{ error || (items.length ? 'Tidak ada hasil pencarian' : 'Belum ada permohonan') }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="p-4 border-t border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="flex items-center gap-2">
          <select v-model.number="pageSize" class="h-8 px-2 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] text-[12.5px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all">
            <option :value="5">5</option>
            <option :value="10">10</option>
            <option :value="25">25</option>
          </select>
          <span class="text-[12.5px] text-[var(--text-muted)]">Halaman {{ page }} dari {{ totalPages }} &middot; {{ filtered.length }} hasil</span>
        </div>
        <div class="flex items-center gap-1">
          <button type="button" class="h-8 px-2.5 rounded-lg border border-[var(--border)] text-[12.5px] disabled:opacity-40 hover:bg-[var(--surface-2)]" :disabled="page === 1" @click="prevPage">Sebelumnya</button>
          <button v-for="p in pageNumbers" :key="p" type="button" class="h-8 min-w-8 px-2 rounded-lg text-[12.5px] font-medium border transition-colors"
            :class="p === page ? 'bg-blue-600 text-white border-blue-600' : 'border-[var(--border)] hover:bg-[var(--surface-2)]'"
            @click="page = p">{{ p }}</button>
          <button type="button" class="h-8 px-2.5 rounded-lg border border-[var(--border)] text-[12.5px] disabled:opacity-40 hover:bg-[var(--surface-2)]" :disabled="page === totalPages" @click="nextPage">Berikutnya</button>
        </div>
      </div>
    </div>

    <!-- Detail modal -->
    <Teleport to="body">
      <div v-if="detail" class="fixed inset-0 z-[120] flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-[#0F172A]/60 backdrop-blur-sm" @click="detail = null" />
        <div class="relative w-full max-w-lg bg-white rounded-[20px] shadow-2xl max-h-[90vh] overflow-y-auto">
          <div class="sticky top-0 bg-white/95 backdrop-blur border-b border-slate-100 px-5 py-4 flex items-start justify-between gap-4">
            <div>
              <p class="text-[10px] font-black tracking-[0.14em] text-[#2563EB] uppercase">{{ detail.ticketNo }}</p>
              <h3 class="mt-1 text-[15px] font-bold text-[#0F172A]">{{ detail.layananTitle || 'Permohonan Layanan' }}</h3>
            </div>
            <button type="button" class="w-8 h-8 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 grid place-items-center" aria-label="Tutup" @click="detail = null">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18M6 6l12 12" /></svg>
            </button>
          </div>

          <div class="p-5 space-y-4">
            <dl class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div v-for="field in detailFields" :key="field.label">
                <dt class="text-[10.5px] font-black tracking-widest text-slate-400 uppercase">{{ field.label }}</dt>
                <dd class="mt-1 text-[13px] text-[#0F172A] break-words">{{ field.value || '—' }}</dd>
              </div>
            </dl>

            <div>
              <div class="text-[10.5px] font-black tracking-widest text-slate-400 uppercase">Keterangan</div>
              <p class="mt-1.5 rounded-xl bg-slate-50 border border-slate-200 px-3 py-2.5 text-[12.5px] leading-6 text-slate-700 whitespace-pre-line">{{ detail.message || '—' }}</p>
            </div>

            <div>
              <div class="text-[10.5px] font-black tracking-widest text-slate-400 uppercase">Formulir Terlampir</div>
              <ul v-if="detail.attachments?.length" class="mt-1.5 space-y-1.5">
                <li v-for="a in detail.attachments" :key="a.id || a.fileId">
                  <a
                    :href="`/api/media/${a.fileId}?download=1`"
                    target="_blank"
                    rel="noopener"
                    class="flex items-center gap-2.5 p-2 rounded-xl border border-slate-200 hover:border-[#93C5FD] hover:bg-blue-50/40 transition"
                  >
                    <span class="w-8 h-8 rounded-lg bg-red-50 text-red-600 grid place-items-center shrink-0">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6" /></svg>
                    </span>
                    <span class="flex-1 min-w-0">
                      <span class="block text-[12px] font-semibold text-[#0F172A] truncate">{{ a.name || a.fileId }}</span>
                      <span v-if="a.size" class="block text-[10.5px] text-slate-400">{{ formatSize(a.size) }}</span>
                    </span>
                    <span class="text-[11px] font-bold text-[#2563EB] shrink-0">Unduh</span>
                  </a>
                </li>
              </ul>
              <p v-else class="mt-1.5 rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-3 py-3 text-[12px] text-slate-400">
                Pemohon tidak melampirkan formulir.
              </p>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block text-[12px] font-semibold text-slate-600 mb-1.5">Status</label>
                <select v-model="editStatus" class="w-full h-10 px-3 rounded-xl border border-slate-200 text-[13px] outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#93C5FD]">
                  <option value="baru">Baru</option>
                  <option value="diproses">Diproses</option>
                  <option value="selesai">Selesai</option>
                  <option value="ditolak">Ditolak</option>
                </select>
              </div>
              <div>
                <label class="block text-[12px] font-semibold text-slate-600 mb-1.5">Catatan Petugas</label>
                <input v-model="editNote" type="text" placeholder="Opsional" class="w-full h-10 px-3 rounded-xl border border-slate-200 text-[13px] outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#93C5FD]" />
              </div>
            </div>

            <p v-if="detailError" class="px-3 py-2.5 rounded-xl bg-red-50 border border-red-200 text-[12.5px] text-red-700">{{ detailError }}</p>

            <div class="flex gap-2">
              <button type="button" :disabled="saving" class="flex-1 h-10 rounded-xl bg-blue-600 text-white text-[13px] font-bold hover:bg-blue-700 transition disabled:opacity-60" @click="save">
                {{ saving ? 'Menyimpan...' : 'Simpan Perubahan' }}
              </button>
              <button type="button" class="h-10 px-4 rounded-xl border border-slate-200 text-[13px] font-medium text-slate-600 hover:bg-slate-50" @click="detail = null">Tutup</button>
            </div>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'auth' })

const { data, pending, refresh } = await useFetch<any[]>('/api/admin/ajuan-layanan')
const items = computed(() => data.value || [])
const error = ref('')

const search = ref('')
const statusFilter = ref('')

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase()
  return items.value.filter((row: any) => {
    if (statusFilter.value && row.status !== statusFilter.value) return false
    if (!q) return true
    return [row.ticketNo, row.name, row.email, row.phone, row.layananTitle].some((v) =>
      String(v ?? '').toLowerCase().includes(q),
    )
  })
})

const pageSize = ref(10)
const page = ref(1)
const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / pageSize.value)))
const paginated = computed(() => {
  const start = (page.value - 1) * pageSize.value
  return filtered.value.slice(start, start + pageSize.value)
})
watch([search, statusFilter, pageSize], () => { page.value = 1 })
watch(totalPages, (tp) => { if (page.value > tp) page.value = tp })
function prevPage() { if (page.value > 1) page.value-- }
function nextPage() { if (page.value < totalPages.value) page.value++ }
const pageNumbers = computed(() => {
  const tp = totalPages.value
  if (tp <= 7) return Array.from({ length: tp }, (_, i) => i + 1)
  const cur = page.value
  const set = new Set<number>([1, tp])
  for (let i = Math.max(2, cur - 1); i <= Math.min(tp - 1, cur + 1); i++) set.add(i)
  return Array.from(set).sort((a, b) => a - b)
})

const detail = ref<any>(null)
const editStatus = ref('baru')
const editNote = ref('')
const saving = ref(false)
const detailError = ref('')

function openDetail(row: any) {
  detail.value = row
  editStatus.value = row.status || 'baru'
  editNote.value = row.note || ''
  detailError.value = ''
}

const detailFields = computed(() => {
  const row = detail.value
  if (!row) return []
  return [
    { label: 'Nama', value: row.name },
    { label: 'Email', value: row.email },
    { label: 'WhatsApp', value: row.phone },
    { label: 'NIK / Dokumen', value: row.identityNo },
    { label: 'Diajukan', value: formatDate(row.createdAt) },
  ]
})

async function save() {
  if (!detail.value) return
  saving.value = true
  detailError.value = ''
  try {
    await $fetch(`/api/admin/ajuan-layanan/${detail.value.id}`, {
      method: 'PUT',
      body: { status: editStatus.value, note: editNote.value },
    })
    detail.value = null
    await refresh()
  } catch (e: any) {
    detailError.value = e?.data?.statusMessage || 'Gagal menyimpan'
  } finally {
    saving.value = false
  }
}

async function remove(row: any) {
  if (!confirm(`Hapus permohonan ${row.ticketNo}?`)) return
  try {
    await $fetch(`/api/admin/ajuan-layanan/${row.id}`, { method: 'DELETE' })
    await refresh()
  } catch (e: any) {
    error.value = e?.data?.statusMessage || 'Gagal menghapus'
  }
}

function statusLabel(status: string) {
  return ({ baru: 'Baru', diproses: 'Diproses', selesai: 'Selesai', ditolak: 'Ditolak' } as Record<string, string>)[status] || status
}

function statusClass(status: string) {
  const map: Record<string, string> = {
    baru: 'bg-blue-50 text-blue-700 border-blue-200',
    diproses: 'bg-amber-50 text-amber-700 border-amber-200',
    selesai: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    ditolak: 'bg-red-50 text-red-700 border-red-200',
  }
  return map[status] || 'bg-slate-50 text-slate-600 border-slate-200'
}

function formatDate(value: string) {
  if (!value) return ''
  const date = new Date(String(value).replace(' ', 'T'))
  if (Number.isNaN(date.getTime())) return String(value)
  return new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }).format(date)
}

function formatSize(bytes: number) {
  const n = Number(bytes || 0)
  if (!n) return ''
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`
  return `${(n / (1024 * 1024)).toFixed(1)} MB`
}
</script>
