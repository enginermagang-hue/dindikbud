<template>
  <div class="min-h-screen bg-[#F8FAFC] dark:bg-neutral-950">
    <!-- Hero -->
    <section class="relative min-h-[480px] overflow-hidden bg-gradient-to-br flex items-center justify-center from-[#0F4C75] via-[#144d7a] to-[#1E3A8A]">
      <div class="absolute inset-0 tenun-pattern"></div>
      <div class="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,rgba(37,99,235,0.35),transparent_60%)]"></div>
      <div class="absolute -right-24 -bottom-24 w-[520px] h-[520px] rounded-full bg-white/[0.06]"></div>
      <div class="absolute -left-20 -top-12 w-72 h-72 rounded-full border border-white/10"></div>

      <div class="relative w-full max-w-[1280px] px-4 md:px-6 py-7">
        <div class="flex items-center gap-2 text-[12px] font-medium text-blue-200/90">
          <NuxtLink :to="localePath('/')" class="hover:text-white">Beranda</NuxtLink>
          <span class="opacity-50">/</span>
          <span class="text-white">{{ $t('nav.announcements') }}</span>
          <span class="ml-1 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-300/40 text-[10px] font-bold tracking-widest uppercase text-emerald-100">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            Info Resmi
          </span>
        </div>

        <h1 class="mt-3 font-display font-black text-white text-[28px] md:text-[38px] leading-[1.1] tracking-tight max-w-[620px]">
          {{ $t('nav.announcements') }}
        </h1>
        <p class="mt-3 max-w-[620px] text-[13.5px] md:text-[14.5px] leading-6 text-blue-100/90 font-medium">
          {{ $t('pengumuman.subtitle') }}
        </p>

        <div class="mt-4 flex flex-wrap items-center gap-2.5 text-[11.5px]">
          <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-[#0F4C75] font-bold shadow-sm">
            {{ $t('pengumuman.results', { count: filtered.length }) }}
          </span>
          <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-white/90 font-medium">
            {{ $t('pengumuman.announcements') }}
          </span>
        </div>
      </div>
    </section>

    <!-- Search + filter bar (sticky saat scroll, pola Unduhan) -->
    <div ref="sentinel" class="h-px w-full" aria-hidden="true"></div>
    <div
      :class="[
        'sticky top-[64px] md:top-[116px] z-20',
        stuck
          ? 'w-full bg-white/95 backdrop-blur-xl border-b border-slate-200 shadow-[0_2px_20px_rgba(0,0,0,0.03)] dark:bg-neutral-900/95 dark:border-neutral-800'
          : 'max-w-[1280px] mx-auto px-4 md:px-6'
      ]"
    >
      <div
        :class="stuck
          ? 'max-w-[1280px] mx-auto px-4 md:px-6 py-2.5 flex flex-col md:flex-row md:items-center gap-2.5'
          : '-mt-6 bg-white rounded-2xl border border-slate-200 shadow-[0_16px_40px_-20px_rgba(15,23,42,0.35)] p-2.5 flex flex-col md:flex-row md:items-center gap-2.5 dark:bg-neutral-900 dark:border-neutral-800'"
      >
        <div class="relative flex-1 min-w-0">
          <svg class="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 w-[18px] h-[18px] text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
          <input
            v-model="searchInput"
            type="search"
            :placeholder="$t('pengumuman.searchPlaceholder')"
            :aria-label="$t('pengumuman.searchPlaceholder')"
            class="w-full h-11 pl-10 pr-9 rounded-xl bg-slate-50/70 border border-slate-200 text-[13.5px] text-slate-800 placeholder:text-slate-400 outline-none focus:bg-white focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 transition dark:bg-neutral-800 dark:border-neutral-700 dark:text-slate-100 dark:focus:bg-neutral-900"
          />
          <button
            v-if="searchInput"
            type="button"
            :aria-label="$t('common.search')"
            class="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 grid place-items-center rounded-full text-slate-400 hover:bg-slate-100 dark:hover:bg-neutral-800"
            @click="searchInput = ''"
          >
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18M6 6l12 12" /></svg>
          </button>
        </div>
        <div class="flex items-center gap-2 flex-wrap">
          <span role="status" class="shrink-0 min-h-9 px-3 py-1.5 rounded-lg bg-[#0F172A] text-white text-[12px] font-bold grid place-items-center whitespace-nowrap dark:bg-white dark:text-slate-900">
            {{ $t('pengumuman.results', { count: filtered.length }) }}
          </span>
          <label class="sr-only" for="pengumuman-jenis">{{ $t('pengumuman.filterType') }}</label>
          <select
            id="pengumuman-jenis"
            v-model="jenis"
            class="h-9 pl-3 pr-8 rounded-lg bg-white border border-slate-200 text-[12.5px] font-medium text-slate-600 outline-none focus:border-blue-400 cursor-pointer dark:bg-neutral-900 dark:border-neutral-700 dark:text-slate-200"
          >
            <option value="">{{ $t('pengumuman.allTypes') }}</option>
            <option v-for="j in jenisOptions" :key="j" :value="j">{{ j }}</option>
          </select>
        </div>
      </div>
    </div>

    <!-- Priority pills -->
    <div class="max-w-[1280px] mx-auto px-4 md:px-6 mt-5">
      <div class="flex items-center gap-1.5 overflow-x-auto pb-1" role="group" :aria-label="$t('pengumuman.filterPriority')">
        <span class="shrink-0 text-[11px] font-black tracking-widest uppercase text-slate-400 mr-1">{{ $t('pengumuman.filterPriority') }}:</span>
        <button
          v-for="opt in priorityOptions"
          :key="opt.value"
          type="button"
          :aria-pressed="priority === opt.value"
          class="shrink-0 h-8 px-3.5 rounded-full text-[12px] font-semibold transition whitespace-nowrap"
          :class="priority === opt.value
            ? 'bg-[#2563EB] text-white shadow-md shadow-blue-600/20'
            : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-neutral-900 dark:text-slate-300 dark:border dark:border-neutral-700'"
          @click="priority = opt.value"
        >
          {{ opt.label }}
        </button>
      </div>
    </div>

    <div class="max-w-[1280px] mx-auto px-4 md:px-6 py-6 md:py-7">

    <!-- Loading -->
    <div v-if="pending" class="space-y-3" aria-hidden="true">
      <div v-for="i in 4" :key="i" class="p-5 bg-white rounded-xl border border-slate-200 dark:bg-neutral-900 dark:border-neutral-800 animate-pulse">
        <div class="h-3 w-24 rounded bg-slate-200 dark:bg-neutral-700"></div>
        <div class="mt-2 h-4 w-3/4 rounded bg-slate-200 dark:bg-neutral-700"></div>
        <div class="mt-2 h-3 w-1/2 rounded bg-slate-100 dark:bg-neutral-800"></div>
      </div>
    </div>

    <!-- List -->
    <ul v-else-if="pageItems.length" class="space-y-3">
      <li
        v-for="row in pageItems"
        :key="row.id"
        class="bg-white rounded-xl border border-slate-200 dark:bg-neutral-900 dark:border-neutral-800 overflow-hidden hover:border-slate-300 dark:hover:border-neutral-600 transition"
      >
        <NuxtLink :to="localePath('/pengumuman/' + row.id)" class="block p-4 sm:p-5 min-h-[44px]">
          <div class="flex flex-wrap items-center gap-1.5 mb-1.5">
            <span
              v-if="row.prioritas && row.prioritas !== 'BIASA'"
              class="text-[10px] font-bold px-2 py-0.5 rounded-full border"
              :class="row.prioritas === 'MENDESAK'
                ? 'bg-red-50 text-red-700 border-red-200 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20'
                : 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20'"
            >
              {{ priorityLabel(row.prioritas) }}
            </span>
            <span
              v-if="row.jenis"
              class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-100 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20"
            >
              {{ row.jenis }}
            </span>
            <span v-if="row.nomor" class="text-[10.5px] font-mono text-slate-400 truncate">{{ row.nomor }}</span>
          </div>
          <h3 class="font-semibold text-[15px] sm:text-base text-slate-900 dark:text-slate-100 leading-snug">{{ row.title }}</h3>
          <p v-if="row.excerpt" class="text-[13px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">{{ row.excerpt }}</p>
          <p class="text-[12px] text-slate-400 dark:text-slate-500 mt-2">{{ validityLabel(row) }}</p>
        </NuxtLink>
      </li>
    </ul>

    <!-- Empty -->
    <div v-else class="text-center py-14 px-4">
      <div class="mx-auto w-12 h-12 rounded-2xl bg-slate-100 dark:bg-neutral-800 grid place-items-center text-slate-400">
        <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m3 11 18-5v12L3 13v-2Z" /><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6" /></svg>
      </div>
      <p class="mt-3 text-[14px] font-medium text-slate-600 dark:text-slate-300">{{ $t('pengumuman.empty') }}</p>
      <button
        v-if="hasActiveFilter"
        type="button"
        class="mt-3 h-10 px-5 rounded-full bg-slate-900 text-white text-[13px] font-semibold hover:bg-slate-700 dark:bg-white dark:text-slate-900"
        @click="resetFilters"
      >
        {{ $t('pengumuman.reset') }}
      </button>
    </div>

    <!-- Pagination -->
    <nav v-if="totalPages > 1" class="mt-6 flex items-center justify-center gap-2" :aria-label="$t('pengumuman.pageOf', { page: page, total: totalPages })">
      <button
        type="button"
        :disabled="page <= 1"
        class="h-11 min-w-[44px] px-3 rounded-xl border border-slate-200 bg-white text-[13px] font-semibold text-slate-700 disabled:opacity-40 hover:border-slate-300 dark:bg-neutral-900 dark:border-neutral-700 dark:text-slate-200"
        @click="goToPage(page - 1)"
      >
        {{ $t('pengumuman.prev') }}
      </button>
      <div class="hidden sm:flex items-center gap-1.5">
        <button
          v-for="p in pageNumbers"
          :key="p"
          type="button"
          :aria-current="p === page ? 'page' : undefined"
          class="h-11 min-w-[44px] px-3 rounded-xl border text-[13px] font-semibold transition"
          :class="p === page
            ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-900 dark:border-white'
            : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 dark:bg-neutral-900 dark:border-neutral-700 dark:text-slate-300'"
          @click="goToPage(p)"
        >
          {{ p }}
        </button>
      </div>
      <span class="sm:hidden text-[12.5px] text-slate-500 px-1">{{ $t('pengumuman.pageOf', { page: page, total: totalPages }) }}</span>
      <button
        type="button"
        :disabled="page >= totalPages"
        class="h-11 min-w-[44px] px-3 rounded-xl border border-slate-200 bg-white text-[13px] font-semibold text-slate-700 disabled:opacity-40 hover:border-slate-300 dark:bg-neutral-900 dark:border-neutral-700 dark:text-slate-200"
        @click="goToPage(page + 1)"
      >
        {{ $t('pengumuman.next') }}
      </button>
    </nav>
    </div>
  </div>
</template>

<script setup lang="ts">
const { t } = useI18n()
const localePath = useLocalePath()

useSeoMeta({
  title: () => `${t('nav.announcements')} — Disdikbud NTT`,
  description: () => t('pengumuman.subtitle'),
})

const PAGE_SIZE = 10

const { data, pending } = await useFetch<any[]>('/api/pengumuman?status=Aktif&limit=100')

const searchInput = ref('')
const search = ref('')
const priority = ref('') // '' | MENDESAK | PENTING | BIASA
const jenis = ref('')
const page = ref(1)
const { stuck, sentinel } = useStickyToolbar()

// Debounce search agar ringan di mobile
let searchTimer: ReturnType<typeof setTimeout> | null = null
watch(searchInput, (v) => {
  if (searchTimer) clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    search.value = v.trim().toLowerCase()
    page.value = 1
  }, 300)
})

watch([priority, jenis], () => { page.value = 1 })

const priorityOptions = computed(() => [
  { value: '', label: t('pengumuman.filterAll') },
  { value: 'MENDESAK', label: t('pengumuman.urgent') },
  { value: 'PENTING', label: t('pengumuman.important') },
  { value: 'BIASA', label: t('pengumuman.normal') },
])

// Opsi jenis diambil dari data aktual agar selalu akurat
const jenisOptions = computed(() => {
  const set = new Set<string>()
  for (const r of (data.value || [])) {
    if (r?.hidePublic) continue
    if (r?.jenis) set.add(r.jenis)
  }
  return [...set].sort((a, b) => a.localeCompare(b, 'id'))
})

const filtered = computed(() => {
  const q = search.value
  return (data.value || []).filter((r: any) => {
    if (r?.hidePublic) return false // kadaluarsa disembunyikan dari publik
    if (priority.value && r?.prioritas !== priority.value) return false
    if (jenis.value && r?.jenis !== jenis.value) return false
    if (q) {
      const hay = `${r?.title || ''} ${r?.nomor || ''}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })
})

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / PAGE_SIZE)))
const pageItems = computed(() => {
  const p = Math.min(page.value, totalPages.value)
  return filtered.value.slice((p - 1) * PAGE_SIZE, p * PAGE_SIZE)
})

const pageNumbers = computed(() => {
  const total = totalPages.value
  const cur = Math.min(page.value, total)
  const start = Math.max(1, Math.min(cur - 2, total - 4))
  const nums: number[] = []
  for (let i = start; i <= Math.min(total, start + 4); i++) nums.push(i)
  return nums
})

const hasActiveFilter = computed(() => !!(searchInput.value || priority.value || jenis.value))

function resetFilters() {
  searchInput.value = ''
  search.value = ''
  priority.value = ''
  jenis.value = ''
  page.value = 1
}

function goToPage(p: number) {
  page.value = Math.min(Math.max(1, p), totalPages.value)
  if (import.meta.client) window.scrollTo({ top: 0, behavior: 'smooth' })
}

function priorityLabel(p: string) {
  if (p === 'MENDESAK') return t('pengumuman.urgent')
  if (p === 'PENTING') return t('pengumuman.important')
  return p
}

function formatDate(input: any) {
  if (!input) return ''
  const d = new Date(input)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString(dateLocaleTag(), { day: '2-digit', month: 'short', year: 'numeric' })
}

function validityLabel(row: any) {
  if (row?.masaSampai && !row?.permanen) {
    const f = formatDate(row.masaSampai)
    if (f) return t('pengumuman.validUntil', { date: f })
  }
  const base = row?.publishedAt || row?.createdAt
  return base ? t('pengumuman.published', { date: formatDate(base) }) : ''
}
</script>
