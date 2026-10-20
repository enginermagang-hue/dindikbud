<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-[22px] lg:text-[26px] font-bold tracking-tight leading-tight">Kategori Berita</h1>
      <button type="button" @click="openCreate" data-hs-overlay="#hs-kategori-modal" class="h-9 px-4 rounded-xl bg-blue-600 text-white text-[13px] font-semibold flex items-center gap-1.5 hover:bg-blue-700 shadow-[0_4px_12px_-4px_rgba(37,99,235,0.5)]">
        + Tambah
      </button>
    </div>

    <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
      <!-- Card header: title + search + page size -->
      <div class="p-5 border-b border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 class="text-[14px] font-semibold">Daftar Kategori</h3>
          <p class="text-[12.5px] text-[var(--text-muted)] mt-0.5">{{ filtered.length }} kategori ditemukan</p>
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
              placeholder="Cari kategori..."
              class="h-9 pl-9 pr-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 focus:bg-[var(--surface)] transition-all w-full sm:w-72"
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
              <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Nama (ID)</th>
              <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Nama (EN)</th>
              <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Slug</th>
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
              <td class="px-4 py-3.5 text-[13px] font-medium">{{ row.nameId }}</td>
              <td class="px-4 py-3.5 text-[13px] whitespace-nowrap">{{ row.nameEn }}</td>
              <td class="px-4 py-3.5 text-[13px] text-[var(--text-secondary)] whitespace-nowrap">{{ row.slug }}</td>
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
                      type="button"
                      class="hs-dropdown-close w-full flex items-center gap-2.5 px-3 py-2 text-[13px] font-medium hover:bg-[var(--surface-2)] text-left transition-colors"
                      data-hs-overlay="#hs-kategori-modal"
                      @click="openEdit(row)"
                    >
                      <svg class="w-4 h-4 text-[var(--text-muted)]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M12 20h9" />
                        <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z" />
                      </svg>
                      Edit
                    </button>
                    <div class="h-px bg-[var(--border)]"></div>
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
                {{ items.length ? 'Tidak ada hasil pencarian' : 'Belum ada kategori' }}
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
      title="Hapus kategori?"
      :message="confirmMessage"
      confirm-text="Hapus"
      :loading="confirmLoading"
      @update:open="confirmOpen = $event"
      @confirm="onConfirmDelete"
    />

    <!-- Preline Modal -->
    <div id="hs-kategori-modal" class="hs-overlay hidden size-full fixed top-0 start-0 z-[80] overflow-x-hidden overflow-y-auto pointer-events-none hs-overlay-backdrop-open:bg-black/50">
      <div class="hs-overlay-open:mt-7 hs-overlay-open:opacity-100 hs-overlay-open:duration-500 mt-0 opacity-0 ease-out transition-all sm:max-w-lg sm:w-full m-3 sm:mx-auto min-h-[calc(100%-3.5rem)] flex items-center">
        <div class="w-full flex flex-col bg-[var(--surface)] border border-[var(--border)] shadow-[0_16px_40px_-12px_rgba(0,0,0,0.25)] rounded-2xl pointer-events-auto">
          <div class="flex justify-between items-center py-3 px-5 border-b border-[var(--border)]">
            <h3 class="text-[15px] font-semibold text-[var(--text)]">{{ editingId ? 'Edit Kategori' : 'Tambah Kategori' }}</h3>
            <button type="button" class="text-[var(--text-muted)] hover:text-[var(--text)]" data-hs-overlay="#hs-kategori-modal" aria-label="Close">
              <svg class="shrink-0 w-4 h-4" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </button>
          </div>
          <div class="p-5 space-y-4">
            <div>
              <label class="block text-[13px] font-medium mb-1 text-[var(--text)]">Nama (ID)</label>
              <input v-model="form.nameId" required class="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all" />
            </div>
            <div>
              <label class="block text-[13px] font-medium mb-1 text-[var(--text)]">Nama (EN)</label>
              <input v-model="form.nameEn" class="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all" />
            </div>
            <div>
              <label class="block text-[13px] font-medium mb-1 text-[var(--text)]">Slug (opsional)</label>
              <input v-model="form.slug" class="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all" />
            </div>
            <p v-if="error" class="text-sm text-red-600">{{ error }}</p>
          </div>
          <div class="flex justify-end items-center gap-x-2 py-3 px-5 border-t border-[var(--border)]">
            <button type="button" class="px-4 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] hover:bg-[var(--border)] text-[13px] font-medium transition-colors" data-hs-overlay="#hs-kategori-modal">Batal</button>
            <button type="button" @click="save" :disabled="loading" class="px-4 py-2 rounded-xl bg-blue-600 text-white text-[13px] font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors inline-flex items-center gap-2">
              <svg v-if="loading" class="w-4 h-4 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4z"></path>
              </svg>
              {{ loading ? 'Menyimpan...' : 'Simpan' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'auth' })
const { data, refresh } = await useFetch<any[]>('/api/kategori')

onMounted(() => {
  // @ts-ignore
  window.HSStaticMethods?.autoInit?.()
  // @ts-ignore
  window.HSOverlay?.autoInit?.()
})
// Re-init Preline after data refresh helpers
function initPreline() {
  // @ts-ignore
  window.HSStaticMethods?.autoInit?.()
}
const items = computed(() => data.value || [])
const loading = ref(false)
const error = ref('')
const form = reactive({ nameId: '', nameEn: '', slug: '' })

// Modal state
const modalOpen = ref(false)
const editingId = ref<number | null>(null)

// Confirm delete state
const confirmOpen = ref(false)
const confirmIds = ref<number[]>([])
const confirmLoading = ref(false)
const confirmMessage = computed(() => {
  if (confirmIds.value.length > 1) return `Hapus ${confirmIds.value.length} kategori terpilih? Tindakan ini tidak dapat dibatalkan.`
  return 'Hapus kategori ini? Tindakan ini tidak dapat dibatalkan.'
})

// (Preline handles dropdown open/close)

// Search + pagination state
const search = ref('')
const pageSize = ref(10)
const page = ref(1)

// Row selection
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
function removeSelected() {
  if (!selected.value.size) return
  confirmIds.value = Array.from(selected.value)
  confirmOpen.value = true
}

// Drop stale selections when data changes
watch(items, (newItems) => {
  const ids = new Set((newItems || []).map((r: any) => r.id))
  const next = new Set(Array.from(selected.value).filter((id) => ids.has(id)))
  if (next.size !== selected.value.size) selected.value = next
})

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase()
  if (!q) return items.value
  return items.value.filter((r: any) =>
    [r?.nameId, r?.nameEn, r?.slug].some((v) => String(v ?? '').toLowerCase().includes(q))
  )
})

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / pageSize.value)))

const paginated = computed(() => {
  const start = (page.value - 1) * pageSize.value
  return filtered.value.slice(start, start + pageSize.value)
})

watch([search, pageSize], () => { page.value = 1 })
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

function openCreate() {
  editingId.value = null
  form.nameId = ''
  form.nameEn = ''
  form.slug = ''
  error.value = ''
  // @ts-ignore
  window.HSOverlay?.open?.('#hs-kategori-modal')
}

function openEdit(row: any) {
  editingId.value = row.id
  form.nameId = row.nameId || ''
  form.nameEn = row.nameEn || ''
  form.slug = row.slug || ''
  error.value = ''
  // @ts-ignore
  window.HSOverlay?.open?.('#hs-kategori-modal')
}

function closeModal() {
  // @ts-ignore
  window.HSOverlay?.close?.('#hs-kategori-modal')
}

async function save() {
  loading.value = true
  error.value = ''
  try {
    if (editingId.value) {
      await $fetch(`/api/kategori/${editingId.value}`, { method: 'PUT', body: { ...form } })
    } else {
      await $fetch('/api/kategori', { method: 'POST', body: { ...form } })
    }
    // @ts-ignore
    window.HSOverlay?.close?.('#hs-kategori-modal')
    // Fallback manual close
    const modalEl = document.getElementById('hs-kategori-modal')
    if (modalEl) {
      modalEl.classList.remove('open', 'opened')
      modalEl.classList.add('hidden')
      modalEl.setAttribute('aria-hidden', 'true')
    }
    const backdrop = document.getElementById('hs-kategori-modal-backdrop')
    if (backdrop) backdrop.remove()
    document.body.style.overflow = ''
    await refresh()
    initPreline()
  } catch (e: any) {
    error.value = e?.data?.statusMessage || 'Gagal menyimpan'
  } finally {
    loading.value = false
  }
}

function remove(id: number) {
  confirmIds.value = [id]
  confirmOpen.value = true
}

async function onConfirmDelete() {
  confirmLoading.value = true
  try {
    for (const id of confirmIds.value) {
      await $fetch(`/api/kategori/${id}`, { method: 'DELETE' }).catch(() => {})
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
</script>