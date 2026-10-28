<template>
  <div>
    <div class="flex flex-col lg:flex-row lg:items-start justify-between gap-6 mb-6">
      <div>
        <h1 class="text-[26px] lg:text-[30px] font-bold tracking-tight text-slate-900 dark:text-white">Newsletter</h1>
        <p class="text-[14px] text-slate-500 mt-1.5 max-w-[520px] leading-relaxed">
          Daftar email pelanggan yang mendaftar melalui formulir newsletter di website publik.
        </p>
      </div>
      <div class="flex items-center gap-2">
        <button type="button" class="h-10 px-4 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] text-[13px] font-semibold hover:bg-slate-50 disabled:opacity-50" :disabled="!filtered.length" @click="exportCsv">
          Ekspor CSV
        </button>
        <button type="button" class="h-10 px-4 rounded-xl bg-[#2563eb] text-white text-[13px] font-semibold hover:bg-blue-700" :disabled="loading" @click="load">
          Muat Ulang
        </button>
      </div>
    </div>

    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <div class="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] p-4 lg:p-5">
        <div class="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">Total Pelanggan</div>
        <div class="text-[22px] font-bold text-slate-900 dark:text-white mt-1">{{ items.length }}</div>
      </div>
      <div class="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] p-4 lg:p-5">
        <div class="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">Aktif</div>
        <div class="text-[22px] font-bold text-emerald-600 mt-1">{{ activeCount }}</div>
      </div>
      <div class="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] p-4 lg:p-5">
        <div class="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">Bulan Ini</div>
        <div class="text-[22px] font-bold text-slate-900 dark:text-white mt-1">{{ thisMonthCount }}</div>
      </div>
      <div class="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] p-4 lg:p-5">
        <div class="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">Sumber</div>
        <div class="text-[22px] font-bold text-slate-900 dark:text-white mt-1">{{ sourceCount }}</div>
      </div>
    </div>

    <div class="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] shadow-sm overflow-hidden">
      <div class="p-4 lg:p-5 border-b border-slate-100 dark:border-[var(--border)] flex flex-col sm:flex-row sm:items-center gap-3">
        <div class="relative flex-1 max-w-[360px]">
          <input v-model="search" type="search" placeholder="Cari email atau nama..." class="w-full h-9 pl-9 pr-3 rounded-xl bg-slate-50 dark:bg-[var(--surface-2)] border border-slate-200 dark:border-[var(--border)] text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" />
          <svg class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
        </div>
        <select v-model="statusFilter" class="h-9 px-3 rounded-xl bg-slate-50 dark:bg-[var(--surface-2)] border border-slate-200 dark:border-[var(--border)] text-[13px] focus:outline-none">
          <option value="Semua">Semua Status</option>
          <option value="aktif">Aktif</option>
          <option value="nonaktif">Nonaktif</option>
        </select>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-left">
          <thead>
            <tr class="text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-100 dark:border-[var(--border)]">
              <th class="px-4 py-3 font-semibold">Email</th>
              <th class="px-4 py-3 font-semibold">Nama</th>
              <th class="px-4 py-3 font-semibold">Status</th>
              <th class="px-4 py-3 font-semibold">Sumber</th>
              <th class="px-4 py-3 font-semibold">Terdaftar</th>
              <th class="px-4 py-3 font-semibold text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 dark:divide-[var(--border)] text-[13px]">
            <tr v-for="row in filtered" :key="row.id" class="hover:bg-slate-50/60 dark:hover:bg-[var(--surface-2)]">
              <td class="px-4 py-3 font-medium text-slate-900 dark:text-white">{{ row.email }}</td>
              <td class="px-4 py-3 text-slate-600 dark:text-[var(--text-secondary)]">{{ row.name || '-' }}</td>
              <td class="px-4 py-3">
                <span class="inline-flex px-2 py-0.5 rounded-full text-[11px] font-semibold" :class="row.status === 'aktif' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'">
                  {{ row.status === 'aktif' ? 'Aktif' : 'Nonaktif' }}
                </span>
              </td>
              <td class="px-4 py-3 text-slate-500">{{ row.source || '-' }}</td>
              <td class="px-4 py-3 text-slate-500 whitespace-nowrap">{{ formatDate(row.createdAt) }}</td>
              <td class="px-4 py-3 text-right">
                <button type="button" class="w-8 h-8 rounded-lg text-red-600 hover:bg-red-50 inline-grid place-items-center" title="Hapus" @click="remove(row)">
                  <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                </button>
              </td>
            </tr>
            <tr v-if="!filtered.length">
              <td colspan="6" class="px-4 py-10 text-center text-slate-500">
                {{ loading ? 'Memuat data...' : 'Belum ada pelanggan newsletter.' }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'auth' })

const { data, refresh, pending: loading } = await useFetch<any[]>('/api/admin/newsletter')
const items = computed(() => data.value || [])
const search = ref('')
const statusFilter = ref('Semua')

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase()
  return items.value.filter((r: any) => {
    if (statusFilter.value !== 'Semua' && r.status !== statusFilter.value) return false
    if (!q) return true
    return String(r.email || '').toLowerCase().includes(q) || String(r.name || '').toLowerCase().includes(q)
  })
})

const activeCount = computed(() => items.value.filter((r: any) => r.status === 'aktif').length)
const thisMonthCount = computed(() => {
  const now = new Date()
  return items.value.filter((r: any) => {
    const d = new Date(r.createdAt)
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth()
  }).length
})
const sourceCount = computed(() => new Set(items.value.map((r: any) => r.source || 'website')).size)

async function load() {
  await refresh()
}

async function remove(row: any) {
  if (!confirm(`Hapus pelanggan ${row.email}?`)) return
  try {
    await $fetch(`/api/admin/newsletter/${row.id}`, { method: 'DELETE' })
    await refresh()
  } catch (e: any) {
    alert(e?.data?.statusMessage || 'Gagal menghapus')
  }
}

function exportCsv() {
  const header = ['Email', 'Nama', 'Status', 'Sumber', 'Terdaftar']
  const lines = filtered.value.map((r: any) => [
    r.email || '',
    r.name || '',
    r.status || '',
    r.source || '',
    r.createdAt || '',
  ])
  const csv = [header, ...lines]
    .map((row) => row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
    .join('\r\n')
  const blob = new Blob([`\ufeff${csv}`], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `newsletter-${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

function formatDate(input: any) {
  if (!input) return '-'
  const d = new Date(input)
  if (Number.isNaN(d.getTime())) return String(input)
  return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
}
</script>
