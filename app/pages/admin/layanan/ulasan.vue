<template>
  <div>
    <div class="flex flex-wrap items-center justify-between gap-3 mb-6">
      <div>
        <h1 class="text-[22px] lg:text-[26px] font-bold tracking-tight leading-tight">Ulasan Layanan</h1>
        <p class="text-[12.5px] text-[var(--text-muted)] mt-0.5">
          {{ filtered.length }} ulasan ditemukan
          <span v-if="pendingCount" class="ml-1.5 px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[11px] font-semibold">{{ pendingCount }} menunggu</span>
        </p>
      </div>
      <div class="flex items-center gap-2">
        <select v-model="statusFilter" class="h-9 px-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all">
          <option value="">Semua Status</option>
          <option value="pending">Menunggu</option>
          <option value="approved">Disetujui</option>
          <option value="rejected">Ditolak</option>
        </select>
        <input v-model="search" type="text" placeholder="Cari pengulas / komentar..." class="h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all w-full sm:w-56" />
      </div>
    </div>

    <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
      <div class="overflow-x-auto max-w-full">
        <table class="min-w-[860px] w-full divide-y divide-[var(--border)]">
          <thead>
            <tr class="bg-[var(--surface-2)]/60">
              <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Layanan</th>
              <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Pengulas</th>
              <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Rating</th>
              <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Status</th>
              <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Tanggal</th>
              <th class="px-4 py-3 text-right text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[var(--border)]">
            <tr v-for="row in paginated" :key="row.id" class="hover:bg-[var(--surface-2)]/50">
              <td class="px-4 py-3.5">
                <div class="text-[13px] font-medium">{{ row.layananTitle || '—' }}</div>
                <div class="text-[11.5px] text-[var(--text-muted)] truncate max-w-[260px]">{{ row.comment }}</div>
              </td>
              <td class="px-4 py-3.5">
                <div class="text-[13px]">{{ row.name }}</div>
                <div class="text-[11.5px] text-[var(--text-muted)]">{{ row.email || '—' }}</div>
              </td>
              <td class="px-4 py-3.5">
                <span class="inline-flex items-center gap-1 text-[12px] font-semibold text-amber-600">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" /></svg>
                  {{ row.rating }}
                </span>
              </td>
              <td class="px-4 py-3.5">
                <span class="text-[11px] px-2 py-0.5 rounded-full border font-semibold" :class="statusClass(row.status)">{{ statusLabel(row.status) }}</span>
              </td>
              <td class="px-4 py-3.5 text-[12px] whitespace-nowrap text-[var(--text-muted)]">{{ formatDate(row.createdAt) }}</td>
              <td class="px-4 py-3.5">
                <div class="flex items-center justify-end gap-1">
                  <button
                    v-if="row.status !== 'approved'"
                    type="button"
                    class="h-8 px-2.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-[12px] font-semibold hover:bg-emerald-100 transition-colors"
                    @click="setStatus(row, 'approved')"
                  >
                    Setujui
                  </button>
                  <button
                    v-if="row.status !== 'rejected'"
                    type="button"
                    class="h-8 px-2.5 rounded-xl bg-slate-50 text-slate-600 border border-slate-200 text-[12px] font-semibold hover:bg-slate-100 transition-colors"
                    @click="setStatus(row, 'rejected')"
                  >
                    Tolak
                  </button>
                  <button type="button" class="inline-flex items-center justify-center w-8 h-8 rounded-xl border border-red-200 text-red-500 hover:bg-red-50 transition-colors" aria-label="Hapus" @click="remove(row)">
                    <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="!paginated.length">
              <td colspan="6" class="px-4 py-8 text-center text-[var(--text-muted)] text-sm">
                {{ error || (items.length ? 'Tidak ada hasil pencarian' : 'Belum ada ulasan') }}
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
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'auth' })

const { data, refresh } = await useFetch<any[]>('/api/admin/ulasan-layanan')
const items = computed(() => data.value || [])
const error = ref('')

const search = ref('')
const statusFilter = ref('')

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase()
  return items.value.filter((row: any) => {
    if (statusFilter.value && row.status !== statusFilter.value) return false
    if (!q) return true
    return [row.name, row.email, row.comment, row.layananTitle].some((v) =>
      String(v ?? '').toLowerCase().includes(q),
    )
  })
})

const pendingCount = computed(() => items.value.filter((row: any) => row.status === 'pending').length)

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

async function setStatus(row: any, status: string) {
  try {
    await $fetch(`/api/admin/ulasan-layanan/${row.id}`, { method: 'PUT', body: { status } })
    await refresh()
  } catch (e: any) {
    error.value = e?.data?.statusMessage || 'Gagal mengubah status'
  }
}

async function remove(row: any) {
  if (!confirm(`Hapus ulasan dari "${row.name}"?`)) return
  try {
    await $fetch(`/api/admin/ulasan-layanan/${row.id}`, { method: 'DELETE' })
    await refresh()
  } catch (e: any) {
    error.value = e?.data?.statusMessage || 'Gagal menghapus'
  }
}

function statusLabel(status: string) {
  return ({ pending: 'Menunggu', approved: 'Disetujui', rejected: 'Ditolak' } as Record<string, string>)[status] || status
}

function statusClass(status: string) {
  const map: Record<string, string> = {
    pending: 'bg-amber-50 text-amber-700 border-amber-200',
    approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    rejected: 'bg-red-50 text-red-700 border-red-200',
  }
  return map[status] || 'bg-slate-50 text-slate-600 border-slate-200'
}

function formatDate(value: string) {
  if (!value) return ''
  const date = new Date(String(value).replace(' ', 'T'))
  if (Number.isNaN(date.getTime())) return String(value)
  return new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }).format(date)
}
</script>
