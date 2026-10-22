<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="text-[22px] lg:text-[26px] font-bold tracking-tight leading-tight">Layanan</h1>
        <p class="text-[13px] text-[var(--text-muted)] mt-1">Kelola daftar layanan publik yang tampil di situs.</p>
      </div>
      <NuxtLink to="/admin/layanan/baru" class="h-9 px-4 rounded-xl bg-blue-600 text-white text-[13px] font-semibold flex items-center gap-1.5 hover:bg-blue-700 shadow-[0_4px_12px_-4px_rgba(37,99,235,0.5)]">
        + Baru
      </NuxtLink>
    </div>

    <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
      <div class="p-5 border-b border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 class="text-[14px] font-semibold">Daftar Layanan</h3>
          <p class="text-[12.5px] text-[var(--text-muted)] mt-0.5">{{ filtered.length }} layanan ditemukan</p>
        </div>
        <div class="flex items-center gap-2 w-full sm:w-auto">
          <button v-if="selected.size" type="button" @click="removeSelected" class="h-9 px-3 rounded-xl bg-red-50 text-red-600 border border-red-200 text-[13px] font-medium flex items-center gap-1.5 hover:bg-red-100 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20 transition-colors shrink-0">
            Hapus ({{ selected.size }})
          </button>
          <select v-model="statusFilter" class="h-9 px-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all">
            <option value="">Semua Status</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
          <div class="relative flex-1 sm:flex-none">
            <input v-model="search" type="text" placeholder="Cari layanan..." class="h-9 pl-3 pr-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 focus:bg-[var(--surface)] transition-all w-full sm:w-60" />
          </div>
        </div>
      </div>

      <div class="overflow-x-auto max-w-full">
        <table class="min-w-[720px] w-full divide-y divide-[var(--border)]">
          <thead>
            <tr class="bg-[var(--surface-2)]/60">
              <th class="w-10 px-4 py-3">
                <input type="checkbox" class="w-4 h-4 rounded border-[var(--border)] text-blue-600 focus:ring-blue-600/20" :checked="allSelected" :indeterminate.prop="someSelected" @change="toggleAll" />
              </th>
              <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Layanan</th>
              <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Slug</th>
              <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Urutan</th>
              <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Status</th>
              <th class="px-4 py-3 text-right text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[var(--border)]">
            <tr v-for="row in paginated" :key="row.id" class="hover:bg-[var(--surface-2)]/50">
              <td class="px-4 py-3.5">
                <input type="checkbox" class="w-4 h-4 rounded border-[var(--border)] text-blue-600 focus:ring-blue-600/20" :checked="selected.has(row.id)" @change="toggleRow(row.id)" />
              </td>
              <td class="px-4 py-3.5">
                <div class="flex items-center gap-3">
                  <div class="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center overflow-hidden shrink-0">
                    <img v-if="row.iconImageId" :src="`/api/media/${row.iconImageId}`" alt="" class="w-full h-full object-cover" />
                    <LayananIcon v-else :name="row.icon" class="w-5 h-5" />
                  </div>
                  <div class="min-w-0">
                    <p class="text-[13.5px] font-medium truncate">{{ row.title }}</p>
                    <p class="text-[12px] text-[var(--text-muted)] truncate max-w-[320px]">{{ row.description || '—' }}</p>
                  </div>
                </div>
              </td>
              <td class="px-4 py-3.5 text-[12.5px] text-[var(--text-muted)] font-mono">{{ row.slug }}</td>
              <td class="px-4 py-3.5">
                <div class="flex items-center gap-1">
                  <span class="w-8 text-center text-[12.5px] font-medium">{{ row.order ?? 0 }}</span>
                  <button type="button" class="w-6 h-6 rounded-md border border-[var(--border)] text-[var(--text-muted)] hover:bg-[var(--surface-2)] disabled:opacity-40" :disabled="isFirst(row)" aria-label="Naikkan" @click="move(row, -1)">↑</button>
                  <button type="button" class="w-6 h-6 rounded-md border border-[var(--border)] text-[var(--text-muted)] hover:bg-[var(--surface-2)] disabled:opacity-40" :disabled="isLast(row)" aria-label="Turunkan" @click="move(row, 1)">↓</button>
                </div>
              </td>
              <td class="px-4 py-3.5">
                <button type="button" class="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-[11.5px] font-semibold transition-colors"
                  :class="row.status === 'published' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400' : 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400'"
                  @click="toggleStatus(row)">
                  {{ row.status === 'published' ? 'Published' : 'Draft' }}
                </button>
              </td>
              <td class="px-4 py-3.5">
                <div class="flex items-center justify-end gap-2">
                  <a v-if="row.status === 'published'" :href="`/layanan/${row.slug}`" target="_blank" class="inline-flex items-center justify-center w-8 h-8 rounded-xl border border-[var(--border)] hover:bg-[var(--surface-2)] bg-[var(--surface)] shadow-sm transition-colors" aria-label="Lihat">
                    <svg class="w-4 h-4 text-[var(--text-muted)]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" /></svg>
                  </a>
                  <NuxtLink :to="`/admin/layanan/${row.id}/edit`" class="inline-flex items-center justify-center w-8 h-8 rounded-xl border border-[var(--border)] hover:bg-[var(--surface-2)] bg-[var(--surface)] shadow-sm transition-colors" aria-label="Edit">
                    <svg class="w-4 h-4 text-[var(--text-muted)]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M12 20h9" />
                      <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z" />
                    </svg>
                  </NuxtLink>
                  <button type="button" class="inline-flex items-center justify-center w-8 h-8 rounded-xl border border-red-200 text-red-500 hover:bg-red-50 transition-colors" aria-label="Hapus" @click="removeOne(row)">
                    <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="!paginated.length">
              <td colspan="6" class="px-4 py-6 text-center text-[var(--text-muted)] text-sm">
                {{ items.length ? 'Tidak ada hasil pencarian' : 'Belum ada layanan' }}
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
          <button type="button" class="h-8 px-2.5 rounded-lg border border-[var(--border)] text-[12.5px] disabled:opacity-40 hover:bg-[var(--surface-2)]" :disabled="page === 1" @click="prevPage">Sebelumnya</button>
          <button v-for="p in pageNumbers" :key="p" type="button" class="h-8 min-w-8 px-2 rounded-lg text-[12.5px] font-medium border transition-colors"
            :class="p === page ? 'bg-blue-600 text-white border-blue-600' : 'border-[var(--border)] hover:bg-[var(--surface-2)]'"
            @click="page = p">{{ p }}</button>
          <button type="button" class="h-8 px-2.5 rounded-lg border border-[var(--border)] text-[12.5px] disabled:opacity-40 hover:bg-[var(--surface-2)]" :disabled="page === totalPages" @click="nextPage">Berikutnya</button>
        </div>
      </div>
    </div>

    <div v-if="error" class="mt-4 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-[13px] text-red-700">{{ error }}</div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'auth' })

const { data, refresh } = await useFetch<any[]>('/api/layanan?status=all&limit=500')
const items = computed(() => data.value || [])
const error = ref('')

const search = ref('')
const statusFilter = ref('')
const pageSize = ref(10)
const page = ref(1)

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase()
  return items.value.filter((r: any) => {
    if (statusFilter.value && r.status !== statusFilter.value) return false
    if (!q) return true
    return [r?.title, r?.slug, r?.description].some((v) => String(v ?? '').toLowerCase().includes(q))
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
const someSelected = computed(() => selected.value.size > 0 && !allSelected.value)
function toggleAll() {
  if (allSelected.value) paginated.value.forEach((r: any) => selected.value.delete(r.id))
  else paginated.value.forEach((r: any) => selected.value.add(r.id))
}
function toggleRow(id: number) {
  if (selected.value.has(id)) selected.value.delete(id)
  else selected.value.add(id)
}

function orderedList() {
  return [...items.value].sort((a: any, b: any) => (a.order ?? 0) - (b.order ?? 0) || String(a.title).localeCompare(String(b.title)))
}
function isFirst(row: any) { return orderedList()[0]?.id === row.id }
function isLast(row: any) { const list = orderedList(); return list[list.length - 1]?.id === row.id }

async function move(row: any, dir: number) {
  const list = orderedList()
  const idx = list.findIndex((r: any) => r.id === row.id)
  const swap = list[idx + dir]
  if (!swap) return
  const a = idx + dir + 1
  const b = idx + 1
  try {
    await $fetch('/api/layanan/reorder', { method: 'PUT', body: { items: [{ id: row.id, order: a }, { id: swap.id, order: b }] } })
    await refresh()
  } catch (e: any) {
    error.value = e?.data?.statusMessage || 'Gagal mengubah urutan'
  }
}

async function toggleStatus(row: any) {
  const status = row.status === 'published' ? 'draft' : 'published'
  try {
    const full: any = await $fetch('/api/layanan/:id', { params: { id: row.id } })
    await $fetch('/api/layanan/:id', {
      method: 'PUT',
      params: { id: row.id },
      body: {
        ...full,
        status,
        procedure: Array.isArray(full?.procedure) ? full.procedure : [],
        attachments: full?.attachments || [],
      },
    })
    await refresh()
  } catch (e: any) {
    error.value = e?.data?.statusMessage || 'Gagal mengubah status'
  }
}

async function removeOne(row: any) {
  if (!confirm(`Hapus layanan "${row.title}"?`)) return
  try {
    await $fetch('/api/layanan/:id', { method: 'DELETE', params: { id: row.id } })
    await refresh()
  } catch (e: any) {
    error.value = e?.data?.statusMessage || 'Gagal menghapus'
  }
}

async function removeSelected() {
  if (!confirm(`Hapus ${selected.value.size} layanan terpilih?`)) return
  try {
    await Promise.all([...selected.value].map((id) => $fetch('/api/layanan/:id', { method: 'DELETE', params: { id } }).catch(() => {})))
    selected.value.clear()
    await refresh()
  } catch (e: any) {
    error.value = e?.data?.statusMessage || 'Gagal menghapus'
  }
}
</script>
