<template>
  <div>
    <div class="flex flex-wrap items-center justify-between gap-3 mb-6">
      <div>
        <h1 class="text-[22px] lg:text-[26px] font-bold tracking-tight leading-tight">Daftar Informasi Publik (PPID)</h1>
        <p class="text-[12.5px] text-[var(--text-muted)] mt-0.5">{{ filtered.length }} dokumen</p>
      </div>
      <div class="flex items-center gap-2">
        <button type="button" @click="kontenModal?.open(profilData)" class="h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] font-medium hover:bg-[var(--border)] transition-colors">
          Kelola Konten
        </button>
        <button type="button" @click="modal?.open()" class="h-9 px-4 rounded-xl bg-blue-600 text-white text-[13px] font-semibold hover:bg-blue-700 flex items-center gap-1.5 shadow-sm transition-colors">
          <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>
          Tambah Dokumen
        </button>
      </div>
    </div>

    <div class="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
      <div v-for="k in kategoriOptions" :key="k.slug" class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-4">
        <div class="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">{{ k.short }}</div>
        <div class="text-[22px] font-bold mt-1">{{ countByKategori(k.slug) }}</div>
      </div>
    </div>

    <div class="flex flex-wrap items-center gap-2 mb-4">
      <select v-model="kategoriFilter" class="h-9 px-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
        <option value="">Semua Kategori</option>
        <option v-for="k in kategoriOptions" :key="k.slug" :value="k.slug">{{ k.label }}</option>
      </select>
      <input v-model="search" type="text" placeholder="Cari dokumen..." class="h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 w-full sm:w-64" />
    </div>

    <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
      <div class="overflow-x-auto max-w-full">
        <table class="min-w-[760px] w-full divide-y divide-[var(--border)]">
          <thead>
            <tr class="bg-[var(--surface-2)]/60">
              <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Dokumen</th>
              <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Kategori</th>
              <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Grup</th>
              <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Tahun</th>
              <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Status</th>
              <th class="px-4 py-3 text-right text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[var(--border)]">
            <tr v-for="row in filtered" :key="row.id" class="hover:bg-[var(--surface-2)]/50">
              <td class="px-4 py-3.5">
                <div class="font-medium text-[13.5px]">{{ row.title }}</div>
                <div class="text-[11.5px] text-[var(--text-muted)] mt-0.5">{{ row.fileName || row.externalUrl || 'Tanpa file' }} · {{ row.downloadsCount }} unduhan</div>
              </td>
              <td class="px-4 py-3.5"><span class="text-[11px] px-2 py-0.5 rounded-full border border-slate-200 bg-slate-50 font-semibold">{{ kategoriLabel(row.kategori) }}</span></td>
              <td class="px-4 py-3.5 text-[12.5px] text-[var(--text-muted)]">{{ row.grup || '—' }}<span v-if="row.subGrup"> / {{ row.subGrup }}</span></td>
              <td class="px-4 py-3.5 text-[12.5px]">{{ row.tahun || '—' }}</td>
              <td class="px-4 py-3.5">
                <span class="text-[11px] px-2 py-0.5 rounded-full border font-semibold" :class="row.status === 'published' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'">
                  {{ row.status === 'published' ? 'Terbit' : 'Draft' }}
                </span>
              </td>
              <td class="px-4 py-3.5">
                <div class="flex items-center justify-end gap-1">
                  <button type="button" @click="modal?.open(row)" class="inline-flex items-center justify-center w-8 h-8 rounded-xl border border-[var(--border)] hover:bg-[var(--surface-2)] bg-[var(--surface)] shadow-sm" aria-label="Edit">
                    <svg class="w-4 h-4 text-[var(--text-muted)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
                  </button>
                  <button type="button" @click="remove(row.id)" class="inline-flex items-center justify-center w-8 h-8 rounded-xl border border-[var(--border)] hover:bg-red-50 hover:text-red-600 bg-[var(--surface)] shadow-sm" aria-label="Hapus">
                    <svg class="w-4 h-4 text-[var(--text-muted)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="!filtered.length">
              <td colspan="6" class="px-4 py-8 text-center text-[var(--text-muted)] text-sm">{{ items.length ? 'Tidak ada hasil pencarian' : 'Belum ada dokumen' }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <AdminPpidDokumenModal ref="modal" @saved="reload" />
    <AdminPpidKontenModal ref="kontenModal" @saved="reloadProfil" />
    <ConfirmDeleteModal :open="confirmOpen" title="Hapus dokumen?" message="Dokumen ini akan dihapus permanen." confirm-text="Hapus" :loading="confirmLoading" @update:open="confirmOpen = $event" @confirm="onConfirmDelete" />
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'auth' })

const kategoriOptions = [
  { slug: 'berkala', label: 'Informasi Berkala', short: 'Berkala' },
  { slug: 'serta-merta', label: 'Informasi Serta Merta', short: 'Serta Merta' },
  { slug: 'setiap-saat', label: 'Informasi Setiap Saat', short: 'Setiap Saat' },
  { slug: 'pengadaan', label: 'Pengadaan Barang dan Jasa', short: 'Pengadaan' },
]

const { data, refresh } = await useFetch<any[]>('/api/ppid/dokumen?status=all&limit=500')
const { data: profilData, refresh: refreshProfil } = await useFetch<Record<string, any>>('/api/profil')
const items = computed(() => data.value || [])
const modal = ref<any>(null)
const kontenModal = ref<any>(null)

const search = ref('')
const kategoriFilter = ref('')

function reload() { return refresh() }
function reloadProfil() { return refreshProfil() }

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase()
  return items.value.filter((r: any) => {
    if (kategoriFilter.value && r.kategori !== kategoriFilter.value) return false
    if (!q) return true
    return [r?.title, r?.grup, r?.subGrup, r?.tahun].some((v) => String(v ?? '').toLowerCase().includes(q))
  })
})

function countByKategori(slug: string) {
  return items.value.filter((r: any) => r.kategori === slug).length
}
function kategoriLabel(slug: string) {
  return kategoriOptions.find((k) => k.slug === slug)?.short || slug
}

const confirmOpen = ref(false)
const confirmIds = ref<number[]>([])
const confirmLoading = ref(false)
function remove(id: number) { confirmIds.value = [id]; confirmOpen.value = true }
async function onConfirmDelete() {
  confirmLoading.value = true
  try {
    for (const id of confirmIds.value) await $fetch(`/api/ppid/dokumen/${id}`, { method: 'DELETE' }).catch(() => {})
    confirmOpen.value = false
    confirmIds.value = []
    await refresh()
  } finally { confirmLoading.value = false }
}
</script>
