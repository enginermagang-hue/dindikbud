<template>
  <div class="min-h-screen bg-[var(--bg)]">
    <!-- Hero -->
    <PublikPageHero
      :title="t('nav.services')"
      :crumbs="[{ label: 'Beranda', to: '/' }, { label: 'Layanan' }]"
    >
      <template #badge>
        <span class="ml-1 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-300/40 text-[10px] font-bold tracking-widest uppercase text-emerald-100">
          <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
          Sistem Online
        </span>
      </template>
      <template #subtitle>
        <p class="mt-3 text-[13.5px] md:text-[14.5px] leading-6 text-blue-100/90 font-medium">
          {{ all.length }} layanan online {{ shortDinas }} &mdash; legalisir ijazah, mutasi siswa, pendirian sekolah, PPID,
          pengaduan, beasiswa &mdash; dalam {{ categories.length }} kategori layanan.
        </p>
      </template>

      <div class="mt-4 flex flex-wrap items-center gap-2.5 text-[11.5px]">
        <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-[#0F172A] font-bold shadow-sm">
          <span class="w-5 h-5 rounded-full bg-[#0F4C75] text-white grid place-items-center text-[10px] font-black">{{ all.length }}</span>
          Layanan Online
        </span>
        <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-white/90 font-medium">
          <span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>Live &middot; {{ all.length }} layanan
        </span>
        <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-white/90 font-medium">
          Rata-rata {{ avgServiceTime }}
        </span>
      </div>

      <form class="mt-4 max-w-[560px]" @submit.prevent="submitSearch">
        <div class="flex items-center gap-2 bg-white rounded-full p-1.5 pl-4">
          <svg class="w-4 h-4 text-[var(--text-muted)] shrink-0" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" />
          </svg>
          <input
            v-model="search"
            type="search"
            aria-label="Cari layanan"
            placeholder="Cari layanan... mis. legalisir, mutasi, beasiswa"
            class="flex-1 min-w-0 bg-transparent outline-none text-[13px] text-[var(--text)] placeholder:text-[var(--text-muted)]"
          />
          <button type="submit" class="px-5 py-2 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[13px] font-bold transition">
            Cari
          </button>
        </div>
      </form>

      <div v-if="terms.length" class="mt-3 flex flex-wrap items-center gap-2 text-[11.5px]">
        <span class="text-blue-200/80 font-semibold">Populer:</span>
        <button
          v-for="term in terms"
          :key="term"
          type="button"
          class="px-2.5 py-1 rounded-md bg-white/10 border border-white/15 text-blue-100 hover:bg-white/20 hover:text-white transition"
          @click="search = term"
        >
          {{ term }}
        </button>
      </div>
    </PublikPageHero>

    <!-- Filter bar (sticky saat scroll, pola Unduhan) -->
    <div ref="sentinel" class="h-px w-full" aria-hidden="true"></div>
    <div
      :class="[
        'sticky top-[var(--header-h)] z-20',
        stuck
          ? 'w-full bg-[var(--surface)]/95 backdrop-blur-xl border-b border-[var(--border)] shadow-[0_2px_20px_rgba(0,0,0,0.03)]'
          : 'container-page'
      ]"
    >
      <div
        :class="stuck
          ? 'container-page py-2.5 flex flex-col md:flex-row md:items-center gap-2.5'
          : '-mt-6 bg-[var(--surface)] rounded-2xl border border-[var(--border)] shadow-[0_16px_40px_-20px_rgba(15,23,42,0.35)] p-2.5 flex flex-col md:flex-row md:items-center gap-2.5'"
      >
        <div class="relative flex-1 min-w-0">
          <svg class="absolute left-3.5 top-1/2 -translate-y-1/2" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></svg>
          <input
            v-model="search"
            type="search"
            aria-label="Cari layanan publik"
            placeholder="Cari layanan publik..."
            class="w-full h-11 pl-10 pr-4 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[13.5px] text-[var(--text)] placeholder:text-[var(--text-muted)] outline-none focus:bg-[var(--surface)] focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 transition"
          />
        </div>
        <div class="flex items-center gap-2 flex-wrap">
          <span class="shrink-0 h-9 px-3 rounded-lg bg-[#0F172A] text-white text-[12px] font-bold grid place-items-center whitespace-nowrap">
            {{ filtered.length }} hasil
          </span>
          <select v-model="category" aria-label="Filter kategori" class="h-9 pl-3 pr-8 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[12.5px] font-medium text-[var(--text-secondary)] outline-none focus:border-blue-400 cursor-pointer">
            <option value="">Semua Kategori</option>
            <option v-for="cat in categories" :key="cat.name" :value="cat.name">{{ cat.name }}</option>
          </select>
          <select v-model="sort" aria-label="Urutkan" class="h-9 pl-3 pr-8 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[12.5px] font-medium text-[var(--text-secondary)] outline-none focus:border-blue-400 cursor-pointer">
            <option value="popular">Populer</option>
            <option value="newest">Terbaru</option>
            <option value="az">A - Z</option>
          </select>
          <div class="hidden sm:flex items-center bg-[var(--surface-2)] rounded-lg p-0.5">
            <button type="button" aria-label="Tampilan grid" class="w-9 h-9 rounded-md grid place-items-center transition" :class="view === 'grid' ? 'bg-[var(--surface)] shadow-sm text-[var(--text)]' : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'" @click="view = 'grid'">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></svg>
            </button>
            <button type="button" aria-label="Tampilan daftar" class="w-9 h-9 rounded-md grid place-items-center transition" :class="view === 'list' ? 'bg-[var(--surface)] shadow-sm text-[var(--text)]' : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'" @click="view = 'list'">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" /></svg>
            </button>
          </div>
        </div>
      </div>
    </div>

    <main class="container-page py-6 space-y-6">
      <!-- Category chips -->
      <div class="flex items-center gap-2 overflow-x-auto pb-1">
        <span class="shrink-0 text-[11px] font-black tracking-widest uppercase text-[var(--text-muted)] mr-1">Kategori:</span>
        <button
          type="button"
          class="shrink-0 h-8 px-3.5 rounded-full text-[12px] font-bold transition"
          :class="!category ? 'bg-[#2563EB] text-white shadow-md shadow-blue-600/20' : 'bg-[var(--surface-2)] text-[var(--text-secondary)] hover:bg-[var(--border)]'"
          @click="category = ''"
        >
          Semua <span class="opacity-70">{{ all.length }}</span>
        </button>
        <button
          v-for="cat in categories"
          :key="cat.name"
          type="button"
          class="shrink-0 h-8 px-3.5 rounded-full text-[12px] font-bold transition whitespace-nowrap"
          :class="category === cat.name ? 'bg-[#2563EB] text-white shadow-md shadow-blue-600/20' : 'bg-[var(--surface-2)] text-[var(--text-secondary)] hover:bg-[var(--border)]'"
          @click="category = cat.name"
        >
          {{ cat.name }} <span class="opacity-70">{{ cat.count }}</span>
        </button>
        <button
          v-if="isFiltered"
          type="button"
          class="shrink-0 h-8 px-3.5 rounded-full bg-[var(--surface-2)] text-[var(--text-secondary)] text-[12px] font-semibold hover:bg-[var(--border)] transition"
          @click="resetFilters"
        >
          Reset filter
        </button>
      </div>

      <!-- Stat strip -->
      <div class="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[var(--border)] rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
        <div v-for="stat in stats" :key="stat.label" class="flex items-start gap-3 p-4">
          <span class="w-9 h-9 rounded-xl grid place-items-center shrink-0 text-[15px]" :class="stat.tone">{{ stat.icon }}</span>
          <div class="min-w-0">
            <div class="text-[10px] font-black tracking-[0.12em] text-[var(--text-muted)] uppercase">{{ stat.label }}</div>
            <div class="mt-1 text-[20px] font-black leading-none text-[var(--text)]">{{ stat.value }}</div>
            <div class="mt-1 text-[11px] font-medium text-[var(--text-secondary)]">{{ stat.hint }}</div>
          </div>
        </div>
      </div>

      <!-- Cards -->
      <div v-if="pending" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        <div v-for="i in 6" :key="i" class="h-64 rounded-[20px] bg-[var(--surface-2)] animate-pulse"></div>
      </div>

      <div v-else-if="filtered.length" class="grid gap-5" :class="view === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'">
        <article
          v-for="row in filtered"
          :key="row.id"
          class="group relative flex flex-col rounded-[20px] bg-[var(--surface)] border border-[var(--border)] p-5 hover:border-[#93C5FD] hover:shadow-lg hover:shadow-[#0F4C75]/5 transition"
          :class="view === 'list' ? 'md:flex-row md:items-center md:gap-5' : ''"
        >
          <div class="flex items-start justify-between gap-3" :class="view === 'list' ? 'md:w-auto' : ''">
            <div
              class="w-12 h-12 rounded-2xl grid place-items-center text-white text-[13px] font-black shadow-md shrink-0 bg-gradient-to-br"
              :class="gradientFor(row.slug || row.id)"
            >
              <img v-if="row.iconImageId" :src="`/api/media/${row.iconImageId}`" alt="" class="w-full h-full object-cover rounded-2xl" />
              <template v-else>{{ serviceInitials(row.title) }}</template>
            </div>
            <span class="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-100 text-[10px] font-black tracking-wider text-emerald-600 uppercase">
              {{ freeBadge(metaOf(row), row.cost) }}
            </span>
          </div>

          <div class="min-w-0 flex-1">
            <div class="mt-3 text-[10px] font-black tracking-[0.12em] text-[var(--text-muted)] uppercase">
              {{ serviceCategoryLabel(metaOf(row)) }}
            </div>
            <h3 class="mt-1.5 text-[15.5px] font-bold leading-snug text-[var(--text)] group-hover:text-[#2563EB] transition-colors">
              {{ row.title }}
            </h3>
            <p class="mt-1.5 text-[12.5px] leading-5 text-[var(--text-secondary)] line-clamp-3">{{ row.description }}</p>

            <div class="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11.5px] text-[var(--text-secondary)]">
              <span class="inline-flex items-center gap-1.5">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="text-[var(--text-muted)]"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
                {{ row.serviceTime || 'Menyesuaikan' }}
              </span>
              <span class="inline-flex items-center gap-1.5">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="text-[var(--text-muted)]"><rect x="3" y="6" width="18" height="12" rx="2" /><circle cx="12" cy="12" r="3" /></svg>
                {{ row.cost || 'Gratis' }}
              </span>
              <span v-if="metaOf(row).rating" class="inline-flex items-center gap-1 font-semibold text-[#B45309]">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" /></svg>
                {{ metaOf(row).rating!.toFixed(1) }}
              </span>
            </div>
          </div>

          <div class="mt-4 flex items-center justify-between gap-3 border-t border-[var(--border)] pt-3" :class="view === 'list' ? 'md:mt-0 md:border-0 md:pt-0 md:flex-col md:items-end' : ''">
            <div class="flex items-center gap-1.5 text-[11.5px] text-[var(--text-secondary)]">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="text-[var(--text-muted)]"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /></svg>
              <strong class="text-[var(--text)]">{{ metaOf(row).applicants || 0 }}</strong>
              <span>pemohon</span>
              <span class="text-[var(--text-muted)]">&middot;</span>
              <span class="font-semibold text-emerald-600">Online</span>
            </div>
            <NuxtLink
              :to="localePath('/layanan/' + row.slug)"
              class="h-8 px-4 rounded-full bg-[#0F172A] text-white text-[12px] font-bold inline-flex items-center gap-1.5 hover:bg-[#2563EB] transition shrink-0"
            >
              Lihat Detail
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </NuxtLink>
          </div>
        </article>
      </div>

      <div v-else class="rounded-[24px] border border-dashed border-[var(--border)] bg-[var(--bg)] py-16 text-center">
        <div class="mx-auto w-12 h-12 rounded-full bg-[var(--surface)] border border-[var(--border)] grid place-items-center text-[var(--text-muted)] text-lg">?</div>
        <p class="mt-3 text-[14px] font-semibold text-[var(--text)]">{{ all.length ? 'Tidak ada layanan yang cocok' : 'Belum ada layanan' }}</p>
        <p class="mt-1 text-[12.5px] text-[var(--text-secondary)]">{{ all.length ? 'Coba kata kunci lain atau reset filter.' : 'Layanan akan tampil setelah ditambahkan dari admin.' }}</p>
        <button v-if="isFiltered" type="button" class="mt-4 h-9 px-4 rounded-full bg-[#2563EB] text-white text-[12.5px] font-bold hover:bg-[#1D4ED8] transition" @click="resetFilters">
          Reset filter
        </button>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import {
  freeBadge,
  gradientFor,
  normalizeMeta,
  popularTerms,
  serviceCategoryLabel,
  serviceInitials,
  type LayananMetaView,
} from '~/utils/layanan-display'

const localePath = useLocalePath()
const route = useRoute()
const router = useRouter()
const { t, locale } = useI18n()

const { data, pending } = await useFetch<any[]>('/api/layanan', { query: { limit: 200 } })
const all = computed(() => data.value || [])

const metaCache = new WeakMap<object, LayananMetaView>()
function metaOf(row: any): LayananMetaView {
  if (!row || typeof row !== 'object') return normalizeMeta({})
  let cached = metaCache.get(row)
  if (!cached) {
    cached = normalizeMeta(row.meta)
    metaCache.set(row, cached)
  }
  return cached
}

const search = ref(String(route.query.q || ''))
const category = ref(String(route.query.kategori || ''))
const sort = ref<'popular' | 'newest' | 'az'>('popular')
const view = ref<'grid' | 'list'>('grid')
const { stuck, sentinel } = useStickyToolbar()

const terms = computed(() => popularTerms(all.value.map((r: any) => r.title)))

const categories = computed(() => {
  const map = new Map<string, number>()
  for (const row of all.value) {
    const name = serviceCategoryLabel(metaOf(row))
    map.set(name, (map.get(name) || 0) + 1)
  }
  return [...map.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
})

const isFiltered = computed(() => Boolean(search.value.trim() || category.value))
const totalApplicants = computed(() => all.value.reduce((sum, r: any) => sum + (metaOf(r).applicants || 0), 0))
const { data: settingsData } = await useFetch<any>('/api/settings')
const shortDinas = computed(() => settingsData.value?.nama_resmi || settingsData.value?.nama_dinas || 'Dinas Pendidikan dan Kebudayaan NTT')

const avgServiceTime = computed(() => {
  const days: number[] = []
  for (const row of all.value) {
    const nums = String(row.serviceTime || '').match(/\d+/g)
    if (!nums?.length) continue
    const vals = nums.map(Number).filter((n) => n > 0)
    if (!vals.length) continue
    days.push(vals.reduce((a, b) => a + b, 0) / vals.length)
  }
  if (!days.length) return '2.3 hari'
  const avg = days.reduce((a, b) => a + b, 0) / days.length
  return `${avg.toFixed(1).replace('.', ',')} hari`
})

const stats = computed(() => [
  { icon: '01', label: 'Total Layanan', value: String(all.value.length), hint: 'Aktif online', tone: 'bg-blue-50 text-[#2563EB]' },
  { icon: '02', label: 'Total Pengajuan', value: totalApplicants.value.toLocaleString(dateLocaleTag()), hint: 'Tercatat sistem', tone: 'bg-violet-50 text-violet-600' },
  { icon: '03', label: 'Kategori Layanan', value: String(categories.value.length), hint: 'Kelompok layanan', tone: 'bg-emerald-50 text-emerald-600' },
  { icon: '04', label: 'Rata-rata Waktu', value: avgServiceTime.value, hint: 'Waktu proses', tone: 'bg-amber-50 text-amber-600' },
])

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase()
  const cat = category.value
  const list = all.value.filter((row: any) => {
    if (cat && serviceCategoryLabel(metaOf(row)) !== cat) return false
    if (!q) return true
    return [row.title, row.description, serviceCategoryLabel(metaOf(row))]
      .some((v) => String(v ?? '').toLowerCase().includes(q))
  })
  const sorted = [...list]
  if (sort.value === 'newest') {
    sorted.sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')))
  } else if (sort.value === 'az') {
    sorted.sort((a, b) => String(a.title).localeCompare(String(b.title)))
  } else {
    sorted.sort((a, b) => (metaOf(b).applicants || 0) - (metaOf(a).applicants || 0) || (a.order ?? 0) - (b.order ?? 0))
  }
  return sorted
})

function submitSearch() {
  const el = document.querySelector<HTMLInputElement>('input[type="search"]')
  el?.blur()
}

function resetFilters() {
  search.value = ''
  category.value = ''
}

watch([search, category], () => {
  const query: Record<string, string> = {}
  if (search.value.trim()) query.q = search.value.trim()
  if (category.value) query.kategori = category.value
  router.replace({ query })
})

useSeoMeta({
  title: () => `${t('nav.services')} - ${t('site.name')}`,
  description: () => `Daftar layanan publik ${shortDinas.value}: persyaratan, prosedur, biaya, dan waktu proses.`,
  ogLocale: () => (locale.value === 'id' ? 'id_ID' : 'en_US'),
})
</script>