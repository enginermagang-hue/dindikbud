<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-[22px] lg:text-[26px] font-bold tracking-tight">Moderasi Komentar</h1>
    </div>

    <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
      <!-- Header: filter -->
      <div class="p-5 border-b border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 class="text-[14px] font-semibold">Daftar Komentar</h3>
          <p class="text-[12.5px] text-[var(--text-muted)] mt-0.5">{{ filtered.length }} komentar ditemukan</p>
        </div>
        <div class="flex items-center gap-2 w-full sm:w-auto">
          <select
            v-model="statusFilter"
            class="h-9 px-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all"
          >
            <option value="all">Semua Status</option>
            <option value="pending">Menunggu Persetujuan</option>
            <option value="approved">Disetujui</option>
            <option value="spam">Spam</option>
          </select>
          <div class="relative flex-1 sm:flex-none">
            <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[var(--text-muted)]">
              <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
            </div>
            <input
              v-model="search"
              type="text"
              placeholder="Cari komentar..."
              class="h-9 pl-9 pr-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 focus:bg-[var(--surface)] transition-all w-full sm:w-60"
            />
          </div>
        </div>
    <!-- Active filter badge -->
    <div
      v-if="beritaIdFromQuery"
      class="mt-3 flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/20 text-sm"
    >
      <span class="text-blue-700 dark:text-blue-300">
        Ditampilkan untuk: {{ filteredBeritaTitle }}
      </span>
      <button
        type="button"
        @click="clearBeritaFilter"
        class="text-blue-600 hover:text-blue-800 dark:text-blue-400 hover:dark:text-blue-300"
        aria-label="Hapus filter berita"
      >
        <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M18 6 6 18" />
          <path d="m6 6 12 12" />
        </svg>
      </button>
    </div>
  </div>
      <div
        v-if="selected.size"
        class="flex items-center gap-3 px-4 py-3 bg-[var(--surface-2)]/60 border-b border-[var(--border)]"
      >
        <span class="text-[13px]">{{ selected.size }} dipilih</span>
        <button
          type="button"
          @click="bulkAction('approved')"
          class="text-[12.5px] px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition"
        >Setujui</button>
        <button
          type="button"
          @click="bulkAction('spam')"
          class="text-[12.5px] px-3 py-1.5 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100 transition"
        >Tandai Spam</button>
        <button
          type="button"
          @click="bulkDelete"
          class="text-[12.5px] px-3 py-1.5 rounded-lg bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 transition"
        >Hapus</button>
        <button
          type="button"
          @click="selected.clear()"
          class="ml-auto text-[12.5px] text-[var(--text-muted)] hover:text-[var(--text)] transition"
        >Batal</button>
      </div>

      <!-- Table -->
      <div class="overflow-x-auto max-w-full">
        <table class="min-w-[800px] w-full divide-y divide-[var(--border)]">
          <thead>
            <tr class="bg-[var(--surface-2)]/60">
              <th class="w-10 px-4 py-3">
                <input
                  type="checkbox"
                  class="w-4 h-4 rounded border-[var(--border)] text-blue-600 focus:ring-blue-600/20"
                  :checked="allSelected"
                  :indeterminate.prop="someSelected"
                  @change="toggleAll"
                />
              </th>
              <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Berita</th>
              <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Komentar</th>
              <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Status</th>
              <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Tanggal</th>
              <th class="px-4 py-3 text-right text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[var(--border)]">
            <tr
              v-for="row in paginated"
              :key="row.id"
              class="hover:bg-[var(--surface-2)]/50 group"
            >
              <td class="px-4 py-3.5">
                <input
                  type="checkbox"
                  class="w-4 h-4 rounded border-[var(--border)] text-blue-600 focus:ring-blue-600/20"
                  :checked="selected.has(row.id)"
                  @change="toggleRow(row.id)"
                />
              </td>
              <td class="px-4 py-3.5 text-[13px]">
                <NuxtLink
                  v-if="row.beritaTitle"
                  :to="`/admin/berita/${row.beritaId}/edit`"
                  class="text-blue-600 hover:underline font-medium"
                >
                  {{ row.beritaTitle }}
                </NuxtLink>
                <span v-else class="text-[var(--text-muted)]">—</span>
              </td>
              <td class="px-4 py-3.5">
                <div class="text-[13px] text-gray-700 dark:text-gray-300 line-clamp-2">
                  <span class="font-medium">{{ row.authorName }}</span>: {{ row.content }}
                </div>
                <span v-if="row.parentId" class="text-[11px] text-gray-500">(balas komentar)</span>
              </td>
              <td class="px-4 py-3.5">
                <span class="inline-flex items-center text-[11px] font-semibold px-2.5 py-1 rounded-full border" :class="statusClass(row.status)">
                  {{ statusLabel(row.status) }}
                </span>
              </td>
              <td class="px-4 py-3.5 text-[13px] text-[var(--text-secondary)] whitespace-nowrap">
                {{ formatDate(row.createdAt) }}
              </td>
              <td class="px-4 py-3.5 text-right">
                <div class="hs-dropdown relative inline-flex [--scope:window] [--placement:bottom-right] [--auto-close:inside]">
                  <button
                    type="button"
                    class="hs-dropdown-toggle w-8 h-8 rounded-xl border border-[var(--border)] flex items-center justify-center hover:bg-[var(--surface-2)] bg-[var(--surface)] shadow-sm transition-colors"
                    aria-label="Aksi"
                  >
                    <svg class="w-4 h-4 text-[var(--text-muted)]" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <circle cx="12" cy="12" r="1" />
                      <circle cx="19" cy="12" r="1" />
                      <circle cx="5" cy="12" r="1" />
                    </svg>
                  </button>
                  <div
                    class="hs-dropdown-menu transition-[opacity,margin] duration hs-dropdown-open:opacity-100 opacity-0 hidden z-20 mt-2 min-w-40 bg-[var(--surface)] border border-[var(--border)] rounded-xl shadow-[0_16px_40px_-12px_rgba(0,0,0,0.25)] overflow-hidden"
                    role="menu"
                  >
                    <button
                      v-if="row.status !== 'approved'"
                      type="button"
                      @click="updateStatus(row, 'approved')"
                      class="hs-dropdown-close w-full flex items-center gap-2.5 px-3 py-2 text-[13px] font-medium hover:bg-[var(--surface-2)] text-left transition-colors"
                    >
                      <svg class="w-4 h-4 text-emerald-500" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M20 6 9 17l-5-5" />
                      </svg>
                      Setujui
                    </button>
                    <button
                      v-if="row.status !== 'spam'"
                      type="button"
                      @click="updateStatus(row, 'spam')"
                      class="hs-dropdown-close w-full flex items-center gap-2.5 px-3 py-2 text-[13px] font-medium hover:bg-[var(--surface-2)] text-left transition-colors"
                    >
                      <svg class="w-4 h-4 text-amber-500" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M21.75 16.75L16 22.5l-3.75-3.75-.75.75v4.5H8.75v-6h4.5l.75-.75z" />
                        <circle cx="12" cy="12" r="9" />
                      </svg>
                      Tandai Spam
                    </button>
                    <div class="h-px bg-[var(--border)]"></div>
                    <button
                      type="button"
                      @click="remove(row)"
                      class="hs-dropdown-close w-full flex items-center gap-2.5 px-3 py-2 text-[13px] font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 text-left transition-colors"
                    >
                      <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                        <path d="M10 11v6M14 11v6" />
                      </svg>
                      Hapus
                    </button>
                  </div>
                </div>
              </td>
            </tr>
            <tr v-if="!paginated.length">
              <td colspan="6" class="px-4 py-6 text-center text-[var(--text-muted)] text-sm">
                {{ items.length ? 'Tidak ada hasil pencarian' : 'Belum ada komentar' }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination footer -->
      <div class="p-4 border-t border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="flex items-center gap-2">
          <select
            v-model.number="pageSize"
            class="h-8 px-2 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] text-[12.5px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all"
          >
            <option :value="10">10</option>
            <option :value="25">25</option>
            <option :value="50">50</option>
          </select>
          <span class="text-[12.5px] text-[var(--text-muted)]">
            Halaman {{ page }} dari {{ totalPages }} · {{ filtered.length }} hasil
          </span>
        </div>
        <div class="flex items-center gap-1">
          <button
            type="button"
            @click="prevPage"
            :disabled="page <= 1"
            class="h-8 px-3 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] text-[12.5px] font-medium hover:bg-[var(--border)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Prev
          </button>
          <button
            v-for="p in pageNumbers"
            :key="p"
            type="button"
            @click="page = p"
            class="w-8 h-8 rounded-lg text-[12.5px] font-medium transition-colors"
            :class="p === page
              ? 'bg-blue-600 text-white shadow-sm'
              : 'bg-[var(--surface-2)] border border-[var(--border)] hover:bg-[var(--border)] text-[var(--text)]'"
          >
            {{ p }}
          </button>
          <button
            type="button"
            @click="nextPage"
            :disabled="page >= totalPages"
            class="h-8 px-3 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] text-[12.5px] font-medium hover:bg-[var(--border)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Next
          </button>
        </div>
      </div>
    </div>

    <p v-if="error" class="mt-3 text-sm text-red-600">{{ error }}</p>

    <ConfirmDeleteModal
      :open="confirmOpen"
      title="Hapus komentar?"
      :message="confirmMessage"
      confirm-text="Hapus"
      :loading="confirmLoading"
      @update:open="confirmOpen = $event"
      @confirm="onConfirmDelete"
    />
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'auth' })

const route = useRoute()
const router = useRouter()
const beritaIdFromQuery = computed(() => Number(route.query.beritaId) || null)

const { data, refresh } = await useFetch<any[]>('/api/admin/komentar', {
  query: computed(() => ({
    status: 'all',
    limit: 200,
    ...(beritaIdFromQuery.value ? { beritaId: beritaIdFromQuery.value } : {}),
  })),
})
const items = computed(() => data.value || [])
const loading = ref(false)
const error = ref('')

const search = ref('')
const statusFilter = ref('all')
const pageSize = ref(10)
const page = ref(1)

async function fetchBeritaTitle(id: number): Promise<string> {
  try {
    const res = await $fetch<any>(`/api/berita/${id}`)
    return res?.title || ''
  } catch {
    return ''
  }
}

const filteredBeritaTitle = await (async () => {
  if (!beritaIdFromQuery.value) return ''
  return await fetchBeritaTitle(beritaIdFromQuery.value)
})()

async function clearBeritaFilter() {
  await router.replace({ query: { ...route.query, beritaId: undefined } })
  await refresh()
}

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase()
  return items.value.filter((r: any) => {
    if (statusFilter.value !== 'all' && r.status !== statusFilter.value) return false
    if (!q) return true
    return [r?.authorName, r?.content, r?.beritaTitle].some((v: string) =>
      String(v ?? '').toLowerCase().includes(q)
    )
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

// Selection
const selected = ref<Set<number>>(new Set())
const allSelected = computed(() => paginated.value.length > 0 && paginated.value.every((r: any) => selected.value.has(r.id)))
const someSelected = computed(() => paginated.value.some((r: any) => selected.value.has(r.id)) && !allSelected.value)

function toggleAll(e: Event) {
  const checked = (e.target as HTMLInputElement).checked
  const next = new Set(selected.value)
  for (const r of paginated.value) {
    if (checked) next.add(r.id); else next.delete(r.id)
  }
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

// Actions
async function updateStatus(row: any, newStatus: string) {
  try {
    await $fetch(`/api/admin/komentar/${row.id}`, { method: 'PUT', body: { status: newStatus } })
    await refresh()
  } catch (e: any) {
    error.value = e?.data?.statusMessage || 'Gagal memperbarui status'
  }
}

async function bulkAction(newStatus: string) {
  for (const id of Array.from(selected.value)) {
    await $fetch(`/api/admin/komentar/${id}`, { method: 'PUT', body: { status: newStatus } }).catch(() => {})
  }
  selected.value.clear()
  await refresh()
}

async function bulkDelete() {
  await $fetch('/api/admin/komentar/' + Array.from(selected.value)[0], { method: 'DELETE', body: { ids: Array.from(selected.value) } }).catch(() => {})
  selected.value.clear()
  await refresh()
}

const confirmOpen = ref(false)
const confirmIds = ref<number[]>([])
const confirmLoading = ref(false)
const confirmMessage = computed(() => {
  if (confirmIds.value.length > 1)
    return `Hapus ${confirmIds.value.length} komentar? Tindakan ini tidak dapat dibatalkan.`
  return 'Hapus komentar ini? Tindakan ini tidak dapat dibatalkan.'
})

function remove(row: any) {
  confirmIds.value = [row.id]
  confirmOpen.value = true
}

async function onConfirmDelete() {
  confirmLoading.value = true
  try {
    await $fetch('/api/admin/komentar/' + confirmIds.value[0], {
      method: 'DELETE',
      body: { ids: confirmIds.value },
    }).catch(() => {})
    selected.value.clear()
    confirmOpen.value = false
    confirmIds.value = []
    await refresh()
  } finally {
    confirmLoading.value = false
  }
}

// Helpers
function statusLabel(s: string) {
  const map: Record<string, string> = { pending: 'Menunggu', approved: 'Disetujui', spam: 'Spam' }
  return map[s] || s
}
function statusClass(s: string) {
  if (s === 'approved') return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20'
  if (s === 'spam') return 'bg-red-50 text-red-700 border-red-200 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20'
  return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20'
}
function formatDate(input: any) {
  if (!input) return ''
  const d = new Date(input)
  return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
}

onMounted(() => {
  // @ts-ignore
  window.HSStaticMethods?.autoInit?.()
  // @ts-ignore
  window.HSDropdown?.autoInit?.()
})
</script>
