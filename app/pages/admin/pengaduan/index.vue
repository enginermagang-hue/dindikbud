<template>
  <div>
    <div class="flex flex-wrap items-center justify-between gap-3 mb-6">
      <div>
        <h1 class="text-[22px] lg:text-[26px] font-bold tracking-tight leading-tight">Pengaduan</h1>
        <p class="text-[12.5px] text-[var(--text-muted)] mt-0.5">{{ filtered.length }} pengaduan ditemukan</p>
      </div>
      <div class="flex items-center gap-2">
        <button v-if="selected.size" type="button" @click="removeSelected" class="h-9 px-3 rounded-xl bg-red-50 text-red-600 border border-red-200 text-[13px] font-medium flex items-center gap-1.5 hover:bg-red-100 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20 transition-colors shrink-0">
          Hapus ({{ selected.size }})
        </button>
        <select v-model="statusFilter" class="h-9 px-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all">
          <option value="">Semua Status</option>
          <option value="baru">Baru</option>
          <option value="diproses">Diproses</option>
          <option value="selesai">Selesai</option>
          <option value="ditolak">Ditolak</option>
        </select>
        <div class="relative">
          <input v-model="search" type="text" placeholder="Cari pengaduan..." class="h-9 pl-3 pr-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 focus:bg-[var(--surface)] transition-all w-full sm:w-60" />
        </div>
      </div>
    </div>

    <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
      <div class="overflow-x-auto max-w-full">
        <table class="min-w-[720px] w-full divide-y divide-[var(--border)]">
          <thead>
            <tr class="bg-[var(--surface-2)]/60">
              <th class="w-10 px-4 py-3">
                <input type="checkbox" class="w-4 h-4 rounded border-[var(--border)] text-blue-600 focus:ring-blue-600/20" :checked="allSelected" :indeterminate.prop="someSelected" @change="toggleAll" />
              </th>
              <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Ticket</th>
              <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Subjek</th>
              <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Pelapor</th>
              <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Status</th>
              <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Tanggal</th>
              <th class="px-4 py-3 text-right text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[var(--border)]">
            <tr v-for="row in paginated" :key="row.id" class="hover:bg-[var(--surface-2)]/50 cursor-pointer" @click="modal?.open(row)">
              <td class="px-4 py-3.5" @click.stop>
                <input type="checkbox" class="w-4 h-4 rounded border-[var(--border)] text-blue-600 focus:ring-blue-600/20" :checked="selected.has(row.id)" @change="toggleRow(row.id)" />
              </td>
              <td class="px-4 py-3.5 text-[12.5px] font-medium whitespace-nowrap">{{ row.ticketNo }}</td>
              <td class="px-4 py-3.5">
                <div class="font-medium text-[13.5px]">{{ row.subject }}</div>
                <div class="text-[12px] text-[var(--text-muted)] mt-0.5 truncate max-w-[260px]">{{ row.message }}</div>
              </td>
              <td class="px-4 py-3.5">
                <div class="text-[13px]">{{ row.name }}</div>
                <div class="text-[12px] text-[var(--text-muted)]">{{ row.email }}</div>
              </td>
              <td class="px-4 py-3.5">
                <span class="text-[11px] px-2 py-0.5 rounded-full border font-semibold" :class="statusClass(row.status)">{{ statusLabel(row.status) }}</span>
              </td>
              <td class="px-4 py-3.5 text-[12.5px] whitespace-nowrap text-[var(--text-muted)]">{{ formatDate(row.createdAt) }}</td>
              <td class="px-4 py-3.5" @click.stop>
                <div class="flex items-center justify-end gap-1">
                  <button type="button" @click="modal?.open(row)" class="inline-flex items-center justify-center w-8 h-8 rounded-xl border border-[var(--border)] hover:bg-[var(--surface-2)] bg-[var(--surface)] shadow-sm transition-colors" aria-label="Detail">
                    <svg class="w-4 h-4 text-[var(--text-muted)]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9" /><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z" /></svg>
                  </button>
                  <button type="button" @click="remove(row.id)" class="inline-flex items-center justify-center w-8 h-8 rounded-xl border border-[var(--border)] hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10 bg-[var(--surface)] shadow-sm transition-colors" aria-label="Hapus">
                    <svg class="w-4 h-4 text-[var(--text-muted)]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /></svg>
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="!paginated.length">
              <td colspan="7" class="px-4 py-6 text-center text-[var(--text-muted)] text-sm">
                {{ items.length ? 'Tidak ada hasil pencarian' : 'Belum ada pengaduan' }}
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
          <span class="text-[12.5px] text-[var(--text-muted)]">Halaman {{ page }} dari {{ totalPages }} · {{ filtered.length }} hasil</span>
        </div>
        <div class="flex items-center gap-1">
          <button type="button" @click="prevPage" :disabled="page <= 1" class="h-8 px-3 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] text-[12.5px] font-medium hover:bg-[var(--border)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors">Prev</button>
          <button v-for="p in pageNumbers" :key="p" type="button" @click="page = p" class="w-8 h-8 rounded-lg text-[12.5px] font-medium transition-colors" :class="p === page ? 'bg-blue-600 text-white shadow-sm' : 'bg-[var(--surface-2)] border border-[var(--border)] hover:bg-[var(--border)] text-[var(--text)]'">{{ p }}</button>
          <button type="button" @click="nextPage" :disabled="page >= totalPages" class="h-8 px-3 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] text-[12.5px] font-medium hover:bg-[var(--border)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors">Next</button>
        </div>
      </div>
    </div>

    <AdminPengaduanModal ref="modal" @saved="reload" />

    <ConfirmDeleteModal :open="confirmOpen" title="Hapus pengaduan?" :message="confirmMessage" confirm-text="Hapus" :loading="confirmLoading" @update:open="confirmOpen = $event" @confirm="onConfirmDelete" />
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'auth' })
const { data, refresh } = await useFetch<any[]>('/api/pengaduan')
const items = computed(() => data.value || [])
const modal = ref<any>(null)
async function reload() { await refresh() }

const search = ref('')
const statusFilter = ref('')
const pageSize = ref(10)
const page = ref(1)

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase()
  return items.value.filter((r: any) => {
    if (statusFilter.value && r.status !== statusFilter.value) return false
    if (!q) return true
    return [r?.subject, r?.name, r?.email, r?.ticketNo].some((v) => String(v ?? '').toLowerCase().includes(q))
  })
})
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

const selected = ref<Set<number>>(new Set())
const allSelected = computed(() => paginated.value.length > 0 && paginated.value.every((r: any) => selected.value.has(r.id)))
const someSelected = computed(() => paginated.value.some((r: any) => selected.value.has(r.id)) && !allSelected.value)
function toggleAll(e: Event) {
  const checked = (e.target as HTMLInputElement).checked
  const next = new Set(selected.value)
  for (const r of paginated.value) { if (checked) next.add(r.id); else next.delete(r.id) }
  selected.value = next
}
function toggleRow(id: number) {
  const next = new Set(selected.value)
  if (next.has(id)) next.delete(id); else next.add(id)
  selected.value = next
}
watch(items, (newItems) => {
  const ids = new Set((newItems || []).map((r: any) => r.id))
  const next = new Set(Array.from(selected.value).filter((id) => ids.has(id)))
  if (next.size !== selected.value.size) selected.value = next
})

const confirmOpen = ref(false)
const confirmIds = ref<number[]>([])
const confirmLoading = ref(false)
const confirmMessage = computed(() => confirmIds.value.length > 1 ? `Hapus ${confirmIds.value.length} pengaduan terpilih? Tindakan ini tidak dapat dibatalkan.` : 'Hapus pengaduan ini? Tindakan ini tidak dapat dibatalkan.')
function remove(id: number) { confirmIds.value = [id]; confirmOpen.value = true }
function removeSelected() { if (!selected.value.size) return; confirmIds.value = Array.from(selected.value); confirmOpen.value = true }
async function onConfirmDelete() {
  confirmLoading.value = true
  try {
    for (const id of confirmIds.value) await $fetch(`/api/pengaduan/${id}`, { method: 'DELETE' }).catch(() => {})
    const next = new Set(selected.value)
    for (const id of confirmIds.value) next.delete(id)
    selected.value = next
    confirmOpen.value = false
    confirmIds.value = []
    await refresh()
  } finally { confirmLoading.value = false }
}

function statusLabel(s: string) {
  const m: Record<string, string> = { baru: 'Baru', diproses: 'Diproses', selesai: 'Selesai', ditolak: 'Ditolak' }
  return m[s] || s
}
function statusClass(s: string) {
  const m: Record<string, string> = {
    baru: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20',
    diproses: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20',
    selesai: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20',
    ditolak: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20',
  }
  return m[s] || 'bg-gray-50 text-gray-700 border-gray-200'
}
function formatDate(input: any) {
  if (!input) return ''
  const d = new Date(input)
  if (Number.isNaN(d.getTime())) return input
  return d.toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}
</script>
