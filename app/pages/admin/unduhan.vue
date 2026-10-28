<template>
  <div>
    <!-- Header -->
    <div class="flex flex-col lg:flex-row lg:items-start justify-between gap-6 mb-6">
      <div>
        <h1 class="text-[26px] lg:text-[30px] font-bold tracking-tight text-slate-900 dark:text-white">Dokumen & Unduhan</h1>
        <p class="text-[14px] text-slate-500 mt-1.5 max-w-[520px] leading-relaxed">
          Kelola {{ items.length }} dokumen unduhan — upload, kategorikan, dan pantau jumlah unduhan dari masyarakat.
        </p>
      </div>
      <button type="button" class="h-10 px-4 rounded-xl bg-[#2563eb] text-white text-[13px] font-semibold flex items-center gap-1.5 hover:bg-blue-700 shadow-sm shrink-0" @click="modal?.open()">
        <span class="text-[14px]">＋</span>
        <span class="hidden sm:inline">Upload Dokumen Baru</span>
        <span class="sm:hidden">Upload</span>
      </button>
    </div>

    <!-- Stats -->
    <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
      <div class="bg-white dark:bg-[var(--surface)] rounded-[16px] border border-slate-200 dark:border-[var(--border)] shadow-sm p-4">
        <div class="flex justify-between items-start">
          <div>
            <div class="text-[11px] font-semibold tracking-widest text-slate-500">TOTAL DOKUMEN</div>
            <div class="mt-1 text-[28px] font-bold tracking-tight text-slate-900 dark:text-white leading-none">
              {{ items.length }}<span class="text-[14px] font-medium text-slate-500 ml-1">file</span>
            </div>
          </div>
          <div class="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-500/15 text-blue-600 flex items-center justify-center text-[16px]">◫</div>
        </div>
        <div class="mt-4 flex flex-wrap gap-2 text-[11px]">
          <span v-for="(c, n) in countByMime" :key="n" class="px-2 py-1 rounded-full font-medium" :class="mimeBadgeClass(n)">{{ c }} {{ n }}</span>
        </div>
      </div>
      <div class="bg-white dark:bg-[var(--surface)] rounded-[16px] border border-slate-200 dark:border-[var(--border)] shadow-sm p-4">
        <div class="flex justify-between items-start">
          <div>
            <div class="text-[11px] font-semibold tracking-widest text-slate-500">TOTAL UKURAN</div>
            <div class="mt-1 text-[28px] font-bold tracking-tight text-slate-900 dark:text-white leading-none">
              {{ formatSize(storageUsage) }}<span class="text-[14px] font-medium text-slate-500 ml-1">/ {{ formatSize(storageLimit) }}</span>
            </div>
          </div>
          <div class="w-9 h-9 rounded-xl bg-violet-50 dark:bg-violet-500/15 text-violet-600 flex items-center justify-center text-[16px]">◧</div>
        </div>
        <div class="mt-4">
          <div class="h-2 rounded-full bg-slate-100 dark:bg-[var(--surface-2)] overflow-hidden">
            <div class="h-full bg-violet-500 rounded-full" :style="{ width: Math.min(100, storagePercent) + '%' }"></div>
          </div>
          <div class="mt-1 text-[11px] text-slate-500">{{ formatSize(storageFree) }} sisa</div>
        </div>
      </div>
      <div class="bg-white dark:bg-[var(--surface)] rounded-[16px] border border-slate-200 dark:border-[var(--border)] shadow-sm p-4">
        <div class="flex justify-between items-start">
          <div>
            <div class="text-[11px] font-semibold tracking-widest text-slate-500">TOTAL DOWNLOAD</div>
            <div class="mt-1 text-[28px] font-bold tracking-tight text-slate-900 dark:text-white leading-none">
              {{ formatViews(totalDownloads) }}
            </div>
          </div>
          <div class="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 flex items-center justify-center text-[16px]">↓</div>
        </div>
        <div class="mt-4 text-[11px] text-slate-500">Akumulasi seluruh dokumen</div>
      </div>
      <div class="bg-white dark:bg-[var(--surface)] rounded-[16px] border border-slate-200 dark:border-[var(--border)] shadow-sm p-4">
        <div class="flex justify-between items-start">
          <div>
            <div class="text-[11px] font-semibold tracking-widest text-slate-500">KATEGORI</div>
            <div class="mt-1 text-[28px] font-bold tracking-tight text-slate-900 dark:text-white leading-none">
              {{ categories.length }}
            </div>
          </div>
          <div class="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-500/15 text-amber-600 flex items-center justify-center text-[16px]">☰</div>
        </div>
        <div class="mt-4 text-[11px] text-slate-500 truncate">{{ categories.join(', ') || 'Belum ada' }}</div>
      </div>
    </div>

    <!-- Filters -->
    <div class="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] shadow-sm">
      <div class="p-4 lg:p-5 border-b border-slate-100 dark:border-[var(--border)] space-y-4">
        <div class="flex flex-col lg:flex-row gap-3">
          <div class="flex-1 relative">
            <svg class="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>
            <input v-model="search" type="text" placeholder="Cari dokumen, nomor peraturan, kata kunci..." class="w-full h-[42px] pl-10 pr-4 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-slate-50/60 dark:bg-[var(--surface-2)] focus:bg-white dark:focus:bg-[var(--surface)] focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none text-[14px] transition" />
          </div>
          <div class="flex items-center gap-2 flex-wrap">
            <select v-model="categoryFilter" class="h-[42px] px-3 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] text-[13px] font-medium outline-none focus:border-blue-500">
              <option value="Semua">Semua Kategori</option>
              <option v-for="c in categories" :key="c" :value="c">{{ c }}</option>
            </select>
            <select v-model="typeFilter" class="h-[42px] px-3 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] text-[13px] font-medium outline-none focus:border-blue-500">
              <option value="Semua">Semua Jenis</option>
              <option value="PDF">PDF</option>
              <option value="Word">Word</option>
              <option value="Excel">Excel</option>
              <option value="ZIP">ZIP</option>
              <option value="PPT">PPT</option>
              <option value="Lainnya">Lainnya</option>
            </select>
            <select v-model="statusFilter" class="h-[42px] px-3 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] text-[13px] font-medium outline-none focus:border-blue-500">
              <option value="Semua">Semua Status</option>
              <option value="aktif">Aktif</option>
              <option value="nonaktif">Nonaktif</option>
            </select>
          </div>
        </div>
        <div class="flex items-center justify-between">
          <div class="text-[12px] text-slate-500">{{ filtered.length }} dokumen ditemukan</div>
          <button v-if="search || categoryFilter !== 'Semua' || typeFilter !== 'Semua' || statusFilter !== 'Semua'" type="button" @click="resetFilters" class="text-[12px] text-blue-600 hover:underline">Bersihkan filter</button>
        </div>
      </div>

      <!-- Table -->
      <div class="overflow-x-auto">
        <table class="min-w-[880px] w-full">
          <thead>
            <tr class="border-b border-slate-100 dark:border-[var(--border)] bg-slate-50/60 dark:bg-[var(--surface-2)]/60">
              <th class="w-10 px-4 py-3">
                <input type="checkbox" class="w-4 h-4 rounded border-slate-200 text-blue-600" :checked="allSelected" :indeterminate.prop="someSelected" @change="toggleAll" />
              </th>
              <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-slate-500 uppercase">Dokumen</th>
              <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-slate-500 uppercase">Kategori</th>
              <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-slate-500 uppercase">Jenis</th>
              <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-slate-500 uppercase">Ukuran</th>
              <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-slate-500 uppercase">Download</th>
              <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-slate-500 uppercase">Tanggal</th>
              <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-slate-500 uppercase">Status</th>
              <th class="px-4 py-3 text-right text-[11px] font-semibold tracking-widest text-slate-500 uppercase">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 dark:divide-[var(--border)]">
            <tr v-for="row in paginated" :key="row.id" class="hover:bg-slate-50/50 dark:hover:bg-[var(--surface-2)]/40 transition-colors">
              <td class="px-4 py-3.5">
                <input type="checkbox" class="w-4 h-4 rounded border-slate-200 text-blue-600" :checked="selected.has(row.id)" @change="toggleRow(row.id)" />
              </td>
              <td class="px-4 py-3.5">
                <div class="flex items-center gap-2 min-w-0">
                  <span class="text-[18px] shrink-0">{{ fileIcon(row.mimeType, row.fileName) }}</span>
                  <div class="min-w-0">
                    <div class="font-medium text-[13.5px] text-slate-900 dark:text-white truncate max-w-[260px]">{{ row.title }}</div>
                    <div v-if="row.description" class="text-[11.5px] text-slate-500 truncate max-w-[260px]">{{ row.description }}</div>
                  </div>
                </div>
              </td>
              <td class="px-4 py-3.5 text-[13px] text-slate-600 dark:text-[var(--text-secondary)]">{{ row.category || '—' }}</td>
              <td class="px-4 py-3.5">
                <span class="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold border" :class="typeBadgeClass(row.mimeType, row.fileName)">{{ fileTypeLabel(row.mimeType, row.fileName) }}</span>
              </td>
              <td class="px-4 py-3.5 text-[13px] text-slate-500">{{ formatSize(row.size) }}</td>
              <td class="px-4 py-3.5 text-[13px] text-slate-500">{{ row.downloadsCount ?? 0 }}</td>
              <td class="px-4 py-3.5 text-[13px] text-slate-500">{{ formatDate(row.createdAt) }}</td>
              <td class="px-4 py-3.5">
                <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border" :class="row.status === 'aktif' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-100 text-slate-500 border-slate-200'">
                  <span class="w-1.5 h-1.5 rounded-full" :class="row.status === 'aktif' ? 'bg-emerald-500' : 'bg-slate-400'"></span>
                  {{ row.status === 'aktif' ? 'Aktif' : 'Nonaktif' }}
                </span>
              </td>
              <td class="px-4 py-3.5">
                <div class="flex items-center justify-end gap-1">
                  <a :href="`https://drive.google.com/uc?export=download&id=${row.driveFileId}`" target="_blank" class="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 dark:border-[var(--border)] hover:bg-slate-50 dark:hover:bg-[var(--surface-2)] bg-white dark:bg-[var(--surface)] transition-colors" aria-label="Unduh" @click="onDownload(row)">
                    <svg class="w-4 h-4 text-slate-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
                  </a>
                  <button type="button" @click="modal?.open(row)" class="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 dark:border-[var(--border)] hover:bg-slate-50 dark:hover:bg-[var(--surface-2)] bg-white dark:bg-[var(--surface)] transition-colors" aria-label="Edit">
                    <svg class="w-4 h-4 text-slate-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9" /><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z" /></svg>
                  </button>
                  <button type="button" @click="remove(row.id)" class="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 dark:border-[var(--border)] hover:bg-red-50 hover:text-red-600 hover:border-red-200 bg-white dark:bg-[var(--surface)] transition-colors" aria-label="Hapus">
                    <svg class="w-4 h-4 text-slate-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /></svg>
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="!filtered.length">
              <td colspan="9" class="px-4 py-10 text-center">
                <div class="flex flex-col items-center gap-2">
                  <div class="w-12 h-12 rounded-full bg-slate-100 dark:bg-[var(--surface-2)] flex items-center justify-center text-[22px]">◫</div>
                  <p class="text-[13px] text-slate-500">Tidak ada dokumen. Coba ubah filter atau pencarian.</p>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div class="p-4 border-t border-slate-100 dark:border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="flex items-center gap-2">
          <select v-model.number="pageSize" class="h-8 px-2 rounded-lg bg-slate-50 dark:bg-[var(--surface-2)] border border-slate-200 dark:border-[var(--border)] text-[12.5px] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all">
            <option :value="5">5</option>
            <option :value="10">10</option>
            <option :value="25">25</option>
          </select>
          <span class="text-[12.5px] text-slate-500">Halaman {{ page }} dari {{ totalPages }} · {{ filtered.length }} hasil</span>
        </div>
        <div class="flex items-center gap-1">
          <button type="button" @click="prevPage" :disabled="page <= 1" class="h-8 px-3 rounded-lg bg-slate-50 dark:bg-[var(--surface-2)] border border-slate-200 dark:border-[var(--border)] text-[12.5px] font-medium hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">Prev</button>
          <button v-for="p in pageNumbers" :key="p" type="button" @click="page = p" class="w-8 h-8 rounded-lg text-[12.5px] font-medium transition-colors" :class="p === page ? 'bg-[#2563eb] text-white shadow-sm' : 'bg-slate-50 dark:bg-[var(--surface-2)] border border-slate-200 dark:border-[var(--border)] hover:bg-slate-100 text-slate-700 dark:text-[var(--text)]'">{{ p }}</button>
          <button type="button" @click="nextPage" :disabled="page >= totalPages" class="h-8 px-3 rounded-lg bg-slate-50 dark:bg-[var(--surface-2)] border border-slate-200 dark:border-[var(--border)] text-[12.5px] font-medium hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">Next</button>
        </div>
      </div>

      <!-- Bulk delete -->
      <div v-if="selected.size" class="p-4 border-t border-slate-100 dark:border-[var(--border)] flex justify-end">
        <button type="button" @click="removeSelected" class="h-9 px-3 rounded-xl bg-red-50 text-red-600 border border-red-200 text-[13px] font-medium flex items-center gap-1.5 hover:bg-red-100 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20 transition-colors">
          Hapus ({{ selected.size }})
        </button>
      </div>
    </div>

    <AdminDownloadModal ref="modal" @saved="reload" />
    <ConfirmDeleteModal :open="confirmOpen" title="Hapus Dokumen?" :message="confirmMessage" confirm-text="Hapus" :loading="confirmLoading" @update:open="confirmOpen = $event" @confirm="onConfirmDelete" />
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'auth' })
const { data, refresh } = await useFetch<any[]>('/api/downloads')
const items = computed(() => data.value || [])
const modal = ref<any>(null)
async function reload() { await refresh() }

const search = ref('')
const categoryFilter = ref('Semua')
const typeFilter = ref('Semua')
const statusFilter = ref('Semua')
const pageSize = ref(10)
const page = ref(1)
const selected = ref<Set<number>>(new Set())

const categories = computed(() => {
  const set = new Set<string>()
  items.value.forEach((r: any) => { if (r?.category) set.add(r.category) })
  return Array.from(set).sort()
})

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase()
  return items.value.filter((r: any) => {
    if (categoryFilter.value !== 'Semua' && r?.category !== categoryFilter.value) return false
    if (statusFilter.value !== 'Semua' && r?.status !== statusFilter.value) return false
    if (typeFilter.value !== 'Semua') {
      const t = fileTypeLabel(r?.mimeType, r?.fileName)
      if (t !== typeFilter.value) return false
    }
    if (!q) return true
    return [r?.title, r?.description, r?.category, r?.tags].some((v) => String(v ?? '').toLowerCase().includes(q))
  })
})

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / pageSize.value)))
const paginated = computed(() => {
  const start = (page.value - 1) * pageSize.value
  return filtered.value.slice(start, start + pageSize.value)
})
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
watch([search, categoryFilter, typeFilter, statusFilter, pageSize], () => { page.value = 1 })
watch(totalPages, (tp) => { if (page.value > tp) page.value = tp })

const totalSize = computed(() => items.value.reduce((s: number, r: any) => s + (Number(r?.size) || 0), 0))

const storage = ref<{ source: string; limit: number | null; usage: number | null; free: number | null; percent: number | null } | null>(null)
async function loadStorage() { try { storage.value = await $fetch<any>('/api/admin/storage') } catch (e) { storage.value = null } }
const storageLimit = computed(() => storage.value?.limit ?? (5 * 1024 * 1024 * 1024))
const storageUsage = computed(() => storage.value?.usage ?? totalSize.value)
const storagePercent = computed(() => storage.value?.percent ?? Math.min(100, (totalSize.value / storageLimit.value) * 100))
const storageFree = computed(() => storage.value?.free ?? (storageLimit.value - totalSize.value))
onMounted(() => { loadStorage() })
const totalDownloads = computed(() => items.value.reduce((s: number, r: any) => s + (Number(r?.downloadsCount) || 0), 0))

const countByMime = computed(() => {
  const map: Record<string, number> = {}
  items.value.forEach((r: any) => {
    const t = fileTypeLabel(r?.mimeType, r?.fileName)
    map[t] = (map[t] || 0) + 1
  })
  return map
})

function fileIcon(mime: string, name: string) {
  const t = fileTypeLabel(mime, name)
  const icons: Record<string, string> = { PDF: '📕', Word: '📘', Excel: '📗', PPT: '📙', ZIP: '🗜️', Lainnya: '📄' }
  return icons[t] || '📄'
}
function fileTypeLabel(mime: string, name: string) {
  const m = (mime || '').toLowerCase()
  const n = (name || '').toLowerCase()
  if (m.includes('pdf') || n.endsWith('.pdf')) return 'PDF'
  if (m.includes('word') || n.endsWith('.doc') || n.endsWith('.docx')) return 'Word'
  if (m.includes('excel') || m.includes('spreadsheet') || n.endsWith('.xls') || n.endsWith('.xlsx')) return 'Excel'
  if (m.includes('powerpoint') || m.includes('presentation') || n.endsWith('.ppt') || n.endsWith('.pptx')) return 'PPT'
  if (m.includes('zip') || n.endsWith('.zip') || n.endsWith('.rar')) return 'ZIP'
  return 'Lainnya'
}
function typeBadgeClass(mime: string, name: string) {
  const t = fileTypeLabel(mime, name)
  const map: Record<string, string> = {
    PDF: 'bg-red-50 text-red-700 border-red-200',
    Word: 'bg-blue-50 text-blue-700 border-blue-200',
    Excel: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    PPT: 'bg-orange-50 text-orange-700 border-orange-200',
    ZIP: 'bg-amber-50 text-amber-700 border-amber-200',
    Lainnya: 'bg-slate-100 text-slate-600 border-slate-200',
  }
  return map[t] || 'bg-slate-100 text-slate-600 border-slate-200'
}
function mimeBadgeClass(n: string) {
  const map: Record<string, string> = {
    PDF: 'bg-red-50 text-red-600',
    Word: 'bg-blue-50 text-blue-600',
    Excel: 'bg-green-50 text-green-700',
    PPT: 'bg-orange-50 text-orange-600',
    ZIP: 'bg-amber-50 text-amber-600',
    Lainnya: 'bg-slate-100 text-slate-600',
  }
  return map[n] || 'bg-slate-100 text-slate-600'
}
function formatSize(bytes: any) {
  const b = Number(bytes) || 0
  if (!b) return '—'
  if (b < 1024) return b + ' B'
  if (b < 1024 * 1024) return (b / 1024).toFixed(1) + ' KB'
  if (b < 1024 * 1024 * 1024) return (b / (1024 * 1024)).toFixed(1) + ' MB'
  return (b / (1024 * 1024 * 1024)).toFixed(1) + ' GB'
}
function formatViews(v: any) {
  const n = Number(v) || 0
  if (n >= 1000) return (n / 1000).toFixed(1) + 'K'
  return String(n)
}
function formatDate(d: any) {
  if (!d) return '—'
  try { return new Date(d).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) } catch { return String(d) }
}

function resetFilters() {
  search.value = ''
  categoryFilter.value = 'Semua'
  typeFilter.value = 'Semua'
  statusFilter.value = 'Semua'
}

async function onDownload(row: any) {
  try { await $fetch(`/api/downloads/${row.id}/hit`, { method: 'POST' }) } catch (e) {}
  await refresh()
}

// selection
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

// delete
const confirmOpen = ref(false)
const confirmIds = ref<number[]>([])
const confirmLoading = ref(false)
const confirmMessage = computed(() => confirmIds.value.length > 1 ? `Hapus ${confirmIds.value.length} dokumen terpilih? Tindakan ini tidak dapat dibatalkan.` : 'Hapus dokumen ini? Tindakan ini tidak dapat dibatalkan.')
function remove(id: number) { confirmIds.value = [id]; confirmOpen.value = true }
function removeSelected() { if (!selected.value.size) return; confirmIds.value = Array.from(selected.value); confirmOpen.value = true }
async function onConfirmDelete() {
  confirmLoading.value = true
  try {
    for (const id of confirmIds.value) await $fetch(`/api/downloads/${id}`, { method: 'DELETE' }).catch(() => {})
    const next = new Set(selected.value)
    for (const id of confirmIds.value) next.delete(id)
    selected.value = next
    confirmOpen.value = false
    confirmIds.value = []
    await refresh()
  } finally { confirmLoading.value = false }
}
</script>