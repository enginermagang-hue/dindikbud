<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-[22px] lg:text-[26px] font-bold tracking-tight leading-tight">Berita</h1>
      <NuxtLink to="/admin/berita/baru" class="h-9 px-4 rounded-xl bg-blue-600 text-white text-[13px] font-semibold flex items-center gap-1.5 hover:bg-blue-700 shadow-[0_4px_12px_-4px_rgba(37,99,235,0.5)]">
        + Baru
      </NuxtLink>
    </div>

    <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
      <!-- Card header -->
      <div class="p-5 border-b border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 class="text-[14px] font-semibold">Daftar Berita</h3>
          <p class="text-[12.5px] text-[var(--text-muted)] mt-0.5">{{ filtered.length }} berita ditemukan</p>
        </div>
        <div class="flex items-center gap-2 w-full sm:w-auto">
          <button
            v-if="selected.size"
            type="button"
            @click="removeSelected"
            class="h-9 px-3 rounded-xl bg-red-50 text-red-600 border border-red-200 text-[13px] font-medium flex items-center gap-1.5 hover:bg-red-100 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20 transition-colors shrink-0"
          >
            <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
            </svg>
            Hapus ({{ selected.size }})
          </button>
          <select
            v-model="statusFilter"
            class="h-9 px-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all"
          >
            <option value="">Semua Status</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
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
              placeholder="Cari berita..."
              class="h-9 pl-9 pr-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 focus:bg-[var(--surface)] transition-all w-full sm:w-60"
            />
          </div>
        </div>
      </div>

      <div class="overflow-x-auto max-w-full">
        <table class="min-w-[640px] w-full divide-y divide-[var(--border)]">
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
               <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Judul</th>
               <th class="px-4 py-3 text-center text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Komentar</th>
               <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Status</th>
              <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Tanggal</th>
              <th class="px-4 py-3 text-right text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[var(--border)]">
            <tr v-for="row in paginated" :key="row.id" class="hover:bg-[var(--surface-2)]/50 group">
              <td class="px-4 py-3.5">
                <input
                  type="checkbox"
                  class="w-4 h-4 rounded border-[var(--border)] text-blue-600 focus:ring-blue-600/20"
                  :checked="selected.has(row.id)"
                  @change="toggleRow(row.id)"
                />
              </td>
               <td class="px-4 py-3.5 text-[13px] font-medium max-w-[320px]">
                <div class="flex items-center gap-2">
                  <span class="truncate">{{ row.title }}</span>
                  <span v-if="row.isHeadline" class="shrink-0 text-[10.5px] font-semibold px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">Headline</span>
                  <span v-if="row.visibility === 'private'" class="shrink-0 text-[10.5px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">Private</span>
                </div>
              </td>
              <td class="px-4 py-3.5">
                <button
                  v-if="(row.komentarCount || 0) > 0"
                  type="button"
                  @click="navigateToComments(row)"
                  class="inline-flex items-center justify-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[12px] font-medium hover:bg-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20 transition-colors"
                >
                  {{ row.komentarCount || 0 }} komentar
                </button>
                <span
                  v-else
                  class="text-[12px] text-[var(--text-muted)]"
                >0</span>
              </td>
              <td class="px-4 py-3.5">
                <span class="inline-flex items-center text-[11px] font-semibold px-2.5 py-1 rounded-full border" :class="statusClass(row.status)">
                  <span class="w-1.5 h-1.5 rounded-full mr-1.5" :class="statusDot(row.status)"></span>
                  {{ statusLabel(row.status) }}
                </span>
              </td>
              <td class="px-4 py-3.5 text-[13px] text-[var(--text-secondary)] whitespace-nowrap">{{ formatDate(row.publishedAt || row.createdAt) }}</td>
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
                     <NuxtLink
                      :to="`/admin/berita/${row.id}/edit`"
                      class="hs-dropdown-close w-full flex items-center gap-2.5 px-3 py-2 text-[13px] font-medium hover:bg-[var(--surface-2)] text-left transition-colors"
                    >
                      <svg class="w-4 h-4 text-[var(--text-muted)]" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M12 20h9" />
                        <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z" />
                      </svg>
                      Edit
                    </NuxtLink>
                    <div class="h-px bg-[var(--border)]"></div>
                    <button
                      type="button"
                      @click="toggleComments(row)"
                      class="hs-dropdown-close w-full flex items-center gap-2.5 px-3 py-2 text-[13px] font-medium hover:bg-[var(--surface-2)] text-left transition-colors"
                    >
                      <svg v-if="row.allowComments" class="w-4 h-4 text-emerald-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M20 10a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2.5a2 2 0 0 1-.8-.4l-.9-1.2A2 2 0 0 0 15 3h-2a2 2 0 0 0-2 2v5a2 2 0 0 0 2 2Z" />
                        <path d="M2 8v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-9" />
                        <path d="M5 19l7-7 7 7" />
                      </svg>
                      <svg v-else class="w-4 h-4 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M20 10a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2.5a2 2 0 0 1-.8-.4l-.9-1.2A2 2 0 0 0 15 3h-2a2 2 0 0 0-2 2v5a2 2 0 0 0 2 2Z" />
                        <path d="M2 8v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-9" />
                        <line x1="12" y1="12" x2="12" y2="19" />
                      </svg>
                      {{ row.allowComments ? 'Block Komentar' : 'Allow Komentar' }}
                    </button>

                    <button
                      type="button"
                      class="hs-dropdown-close w-full flex items-center gap-2.5 px-3 py-2 text-[13px] font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 text-left transition-colors"
                      @click="remove(row.id)"
                    >
                      <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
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
              <td colspan="5" class="px-4 py-6 text-center text-[var(--text-muted)] text-sm">
                {{ items.length ? 'Tidak ada hasil pencarian' : 'Belum ada berita' }}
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
            <option :value="5">5</option>
            <option :value="10">10</option>
            <option :value="25">25</option>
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
      title="Hapus berita?"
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
const { data, refresh } = await useFetch<any[]>('/api/berita?status=all&limit=100')
const items = computed(() => data.value || [])
const loading = ref(false)
const error = ref('')

// Search + filter + pagination
const search = ref('')
const statusFilter = ref('')
const pageSize = ref(10)
const page = ref(1)

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase()
  return items.value.filter((r: any) => {
    if (statusFilter.value && r.status !== statusFilter.value) return false
    if (!q) return true
    return [r?.title, r?.slug, r?.status].some((v) => String(v ?? '').toLowerCase().includes(q))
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

// Confirm delete
const confirmOpen = ref(false)
const confirmIds = ref<number[]>([])
const confirmLoading = ref(false)
const confirmMessage = computed(() => {
  if (confirmIds.value.length > 1) return `Hapus ${confirmIds.value.length} berita terpilih? Tindakan ini tidak dapat dibatalkan.`
  return 'Hapus berita ini? Tindakan ini tidak dapat dibatalkan.'
})

function navigateToComments(row: any) {
  navigateTo(`/admin/komentar?beritaId=${row.id}`)
}

async function remove(id: number) {
  confirmIds.value = [id]
  confirmOpen.value = true
}

async function toggleComments(row: any) {
  try {
    await $fetch(`/api/berita/${row.id}`, {
      method: 'PUT',
      body: { allowComments: !row.allowComments },
    })
    row.allowComments = !row.allowComments
  } catch (e: any) {
    error.value = e?.data?.statusMessage || 'Gagal memperbarui'
  }
}

function removeSelected() {
  if (!selected.value.size) return
  confirmIds.value = Array.from(selected.value)
  confirmOpen.value = true
}

async function onConfirmDelete() {
  confirmLoading.value = true
  try {
    for (const id of confirmIds.value) {
      await $fetch(`/api/berita/${id}`, { method: 'DELETE' }).catch(() => {})
    }
    const next = new Set(selected.value)
    for (const id of confirmIds.value) next.delete(id)
    selected.value = next
    confirmOpen.value = false
    confirmIds.value = []
    await refresh()
    initPreline()
  } finally {
    confirmLoading.value = false
  }
}

// Helpers
function statusLabel(s: string) {
  const map: Record<string, string> = { draft: 'Draft', published: 'Published' }
  return map[s] || s
}
function statusClass(s: string) {
  if (s === 'published') return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20'
  return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20'
}
function statusDot(s: string) {
  return s === 'published' ? 'bg-emerald-500' : 'bg-amber-500'
}
function formatDate(input: any) {
  if (!input) return ''
  const d = new Date(input)
  return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
}

// Preline init
onMounted(() => {
  // @ts-ignore
  window.HSStaticMethods?.autoInit?.()
  // @ts-ignore
  window.HSOverlay?.autoInit?.()
  // @ts-ignore
  window.HSDropdown?.autoInit?.()
})
function initPreline() {
  // @ts-ignore
  window.HSStaticMethods?.autoInit?.()
}
</script>