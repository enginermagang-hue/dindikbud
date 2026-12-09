<template>
  <div>
    <div class="flex flex-col lg:flex-row lg:items-start justify-between gap-6 mb-6">
      <div>
        <h1 class="text-[26px] lg:text-[30px] font-bold tracking-tight text-slate-900 dark:text-white">Terjemahan Inggris</h1>
        <p class="text-[14px] text-slate-500 mt-1.5 max-w-[560px] leading-relaxed">
          Isi versi bahasa Inggris untuk konten website. Selama sebuah kolom masih kosong, halaman /en otomatis
          memakai teks Indonesia aslinya.
        </p>
      </div>
      <div class="flex items-center gap-2 text-[12px] font-medium px-3 py-2 rounded-xl bg-blue-50 text-blue-700 border border-blue-100 shrink-0">
        <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10" /><path d="M12 16v-4" /><path d="M12 8h.01" /></svg>
        <span>Hanya field teks yang dapat diterjemahkan</span>
      </div>
    </div>

    <!-- Entity tabs -->
    <div class="flex gap-1.5 overflow-x-auto pb-2 mb-5 -mx-1 px-1">
      <button
        v-for="entity in ENTITIES"
        :key="entity.key"
        type="button"
        class="shrink-0 h-9 px-3.5 rounded-xl text-[13px] font-semibold border transition-colors"
        :class="active === entity.key
          ? 'bg-[#2563eb] text-white border-[#2563eb] shadow-sm'
          : 'bg-white dark:bg-[var(--surface)] text-slate-600 dark:text-[var(--text-secondary)] border-slate-200 dark:border-[var(--border)] hover:border-blue-300'"
        @click="selectEntity(entity.key)"
      >
        {{ entity.label }}
      </button>
    </div>

    <div class="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] overflow-hidden">
      <div class="p-4 border-b border-slate-100 dark:border-[var(--border)] flex flex-col sm:flex-row gap-3 sm:items-center">
        <div class="relative flex-1">
          <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>
          <input
            v-model="search"
            type="search"
            placeholder="Cari konten…"
            class="w-full h-10 pl-9 pr-3 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-transparent text-[13.5px] focus:outline-none focus:ring-2 focus:ring-blue-600/15 focus:border-blue-500"
          />
        </div>
        <div class="text-[12.5px] text-slate-500">{{ filtered.length }} konten</div>
      </div>

      <div v-if="loading" class="p-10 flex items-center justify-center gap-2 text-[13px] text-slate-500">
        <span class="w-4 h-4 rounded-full border-2 border-blue-600 border-t-transparent animate-spin" />
        Memuat daftar…
      </div>

      <div v-else-if="error" class="p-6 text-[13px] text-red-600">{{ error }}</div>

      <div v-else-if="!filtered.length" class="p-10 text-center text-[13px] text-slate-500">
        Tidak ada konten yang cocok.
      </div>

      <ul v-else class="divide-y divide-slate-100 dark:divide-[var(--border)]">
        <li v-for="item in filtered" :key="item.id" class="px-4 py-3 flex items-center gap-3 hover:bg-slate-50/70 dark:hover:bg-white/[0.03]">
          <div class="min-w-0 flex-1">
            <div class="text-[13.5px] font-semibold text-slate-800 dark:text-white truncate">{{ item.title || '(tanpa judul)' }}</div>
            <div class="text-[11.5px] text-slate-400 truncate">{{ item.sub || item.id }}</div>
          </div>
          <button
            type="button"
            class="shrink-0 h-8 px-3 rounded-lg border border-slate-200 dark:border-[var(--border)] text-[12.5px] font-semibold text-slate-700 dark:text-[var(--text-secondary)] hover:border-blue-400 hover:text-blue-600 inline-flex items-center gap-1.5"
            @click="openPanel(item)"
          >
            <svg class="w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 8 6 6" /><path d="m4 14 6-6 2-3" /><path d="M2 5h12" /><path d="M7 2h1" /><path d="m22 22-5-10-5 10" /><path d="M14 18h6" /></svg>
            Terjemahkan
          </button>
        </li>
      </ul>
    </div>

    <AdminTranslationPanel
      :open="panel.open"
      :entity="panel.entity"
      :entity-id="panel.id"
      :label="panel.label"
      :source="panel.source"
      @close="panel.open = false"
    />
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'auth' })

const PROFIL_LABELS: Record<string, string> = {
  visi: 'Visi',
  misi: 'Misi',
  sejarah: 'Sejarah',
  struktur: 'Struktur Organisasi',
  tugas_fungsi: 'Tugas & Fungsi',
  ppid_tentang: 'PPID — Tentang',
  ppid_kontak: 'PPID — Kontak',
}

interface EntityDef {
  key: string
  label: string
  url: string
  query?: Record<string, unknown>
  title: string
  sub?: string
}

const ENTITIES: EntityDef[] = [
  { key: 'berita', label: 'Berita', url: '/api/berita', query: { status: 'all', limit: 200 }, title: 'title', sub: 'slug' },
  { key: 'pengumuman', label: 'Pengumuman', url: '/api/pengumuman', query: { status: 'all', limit: 200 }, title: 'title' },
  { key: 'layanan', label: 'Layanan', url: '/api/layanan', query: { status: 'all', limit: 200 }, title: 'title', sub: 'slug' },
  { key: 'agenda', label: 'Agenda', url: '/api/agenda', query: { limit: 200 }, title: 'title', sub: 'location' },
  { key: 'faq', label: 'FAQ', url: '/api/faq', title: 'question', sub: 'category' },
  { key: 'downloads', label: 'Unduhan', url: '/api/downloads', title: 'title', sub: 'category' },
  { key: 'ppid_dokumen', label: 'PPID', url: '/api/ppid/dokumen', query: { limit: 300 }, title: 'title', sub: 'grup' },
  { key: 'slider', label: 'Slider', url: '/api/slider', query: { limit: 100 }, title: 'title' },
  { key: 'galeri_albums', label: 'Album Galeri', url: '/api/galeri/albums', title: 'title' },
  { key: 'galeri_fotos', label: 'Foto Galeri', url: '/api/galeri', query: { limit: 300 }, title: 'title', sub: 'caption' },
  { key: 'profil', label: 'Profil Dinas', url: '/api/profil', title: 'title', sub: 'id' },
]

const active = ref('berita')
const loading = ref(false)
const error = ref('')
const search = ref('')
const items = ref<Array<{ id: string | number; title: string; sub?: string; source: Record<string, any> }>>([])

const panel = reactive<{ open: boolean; entity: string; id: string | number | null; label: string; source: Record<string, any> | null }>({
  open: false,
  entity: 'berita',
  id: null,
  label: '',
  source: null,
})

const filtered = computed(() => {
  const keyword = search.value.trim().toLowerCase()
  if (!keyword) return items.value
  return items.value.filter((item) => `${item.title} ${item.sub || ''}`.toLowerCase().includes(keyword))
})

async function loadList() {
  loading.value = true
  error.value = ''
  items.value = []
  try {
    if (active.value === 'profil') {
      const data = await $fetch<Record<string, string | null>>('/api/profil')
      items.value = Object.entries(data || {}).map(([key, value]) => ({
        id: key,
        title: PROFIL_LABELS[key] || key,
        sub: key,
        source: { value: value || '' },
      }))
      return
    }
    const def = ENTITIES.find((entity) => entity.key === active.value)
    if (!def) return
    const data = await $fetch<any[]>(def.url, { query: def.query || {} })
    items.value = (Array.isArray(data) ? data : []).map((row: any) => ({
      id: row.id,
      title: String(row[def.title] || ''),
      sub: def.sub ? String(row[def.sub] || '') : String(row.id),
      source: row,
    }))
  } catch (err: any) {
    error.value = err?.data?.statusMessage || err?.message || 'Gagal memuat daftar konten'
  } finally {
    loading.value = false
  }
}

function selectEntity(key: string) {
  active.value = key
  search.value = ''
  loadList()
}

function openPanel(item: { id: string | number; title: string; source: Record<string, any> }) {
  panel.entity = active.value
  panel.id = item.id
  panel.label = item.title || String(item.id)
  panel.source = item.source
  panel.open = true
}

onMounted(loadList)
</script>