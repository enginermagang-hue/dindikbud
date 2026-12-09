<template>
  <section class="container-page mt-12 md:mt-16">
    <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
      <div class="min-w-0">
        <h2 class="font-display text-[26px] md:text-[28px] font-black tracking-tight text-[var(--text)]">{{ $t('home.latestNews') }}</h2>
        <p class="text-[13px] text-[var(--text-secondary)] mt-1">{{ $t('home.latestNewsSubtitle') }}</p>
      </div>
      <div class="flex items-center gap-3">
        <div class="flex items-center gap-1 overflow-x-auto pb-1 max-w-full">
          <button
            v-for="tab in tabs"
            :key="tab"
            type="button"
            class="px-3.5 py-1.5 rounded-full text-[12px] font-semibold transition shrink-0"
            :class="activeTab === tab ? 'bg-brand-700 text-white shadow' : 'text-[var(--text-secondary)] hover:text-[var(--text)] hover:bg-[var(--surface-2)]'"
            @click="activeTab = tab"
          >
            {{ tab === ALL_TAB ? $t('common.all') : tab }}
          </button>
        </div>
        <NuxtLink :to="localePath('/berita')" class="hidden md:flex items-center gap-1 text-[13px] font-semibold text-brand-700 hover:gap-2 transition-all shrink-0">
          {{ $t('home.viewAll') }}
          <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
        </NuxtLink>
      </div>
    </div>

    <div v-if="items.length" class="grid lg:grid-cols-[1fr_400px] gap-6 min-w-0">
      <!-- Featured -->
      <NuxtLink v-if="featured" :to="localePath('/berita/' + featured.slug)" class="group block min-w-0">
        <div class="relative rounded-2xl overflow-hidden aspect-[16/9] bg-[var(--surface-2)]">
          <img
            v-if="featured.coverImageId"
            :src="`/api/media/${featured.coverImageId}`"
            :alt="featured.title"
            class="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
            loading="lazy"
          />
          <div v-else class="w-full h-full bg-gradient-to-br from-brand-700 to-indigo-800 grid place-items-center text-white/30 text-7xl font-black">
            {{ (featured.categoryName || 'B').charAt(0) }}
          </div>
          <div class="absolute inset-x-0 top-0 p-4 flex items-center justify-between">
            <span v-if="featured.categoryName" class="px-2.5 py-1 rounded-full bg-white text-[11px] font-bold text-brand-700">{{ featured.categoryName }}</span>
            <span class="px-2.5 py-1 rounded-full bg-black/30 backdrop-blur text-[11px] font-medium text-white border border-white/20">{{ formatDate(featured.publishedAt || featured.createdAt) }}</span>
          </div>
        </div>
        <h3 class="mt-4 text-[20px] md:text-[24px] font-bold leading-tight text-[var(--text)] group-hover:text-brand-700 transition">
          {{ featured.title }}
        </h3>
        <p v-if="featured.excerpt" class="mt-2 text-[14px] leading-relaxed text-[var(--text-secondary)] line-clamp-2">{{ featured.excerpt }}</p>
        <div class="mt-4 flex items-center gap-3 text-[12px] text-[var(--text-secondary)]">
          <span class="flex items-center gap-2">
            <span class="w-6 h-6 rounded-full bg-[var(--surface-2)] grid place-items-center text-[10px] font-bold text-[var(--text-secondary)]">{{ initials(featured.authorName || 'Admin') }}</span>
            {{ featured.authorName || 'Admin' }}
          </span>
          <span class="opacity-40">•</span>
          <span class="flex items-center gap-1">
            <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>
            {{ formatViews(featured.views) }} {{ $t('galeri.views') }}
          </span>
        </div>
      </NuxtLink>

      <!-- Side list -->
      <div class="min-w-0 flex flex-col">
        <div class="space-y-3">
          <NuxtLink
            v-for="(row, i) in sideNews"
            :key="row.id"
            :to="localePath('/berita/' + row.slug)"
            class="group flex gap-3 p-2 -m-2 rounded-xl hover:bg-[var(--surface-2)] transition"
          >
            <div class="w-[80px] h-[80px] rounded-2xl overflow-hidden shrink-0">
              <img v-if="row.coverImageId" :src="`/api/media/${row.coverImageId}`" :alt="row.title" class="w-full h-full object-cover" loading="lazy" />
              <div v-else class="w-full h-full grid place-items-center text-white text-2xl font-black" :class="gradientClass(i)">
                {{ (row.categoryName || 'B').charAt(0) }}
              </div>
            </div>
            <div class="min-w-0">
              <div class="flex items-center gap-2">
                <span v-if="row.categoryName" class="text-[10px] font-bold tracking-widest px-2 py-0.5 rounded-full bg-[var(--surface-2)] text-[var(--text-secondary)]">{{ row.categoryName }}</span>
                <span class="text-[11px] text-[var(--text-muted)]">{{ formatDate(row.publishedAt || row.createdAt) }}</span>
              </div>
              <h4 class="mt-1 text-[14.5px] font-bold leading-snug text-[var(--text)] line-clamp-2 group-hover:text-brand-700 transition">{{ row.title }}</h4>
            </div>
          </NuxtLink>
        </div>

        <a href="#newsletter" class="mt-auto pt-4">
          <span class="h-11 rounded-full bg-ink text-white text-[13px] font-semibold flex items-center justify-center gap-2 hover:bg-slate-800 transition">
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></svg>
            {{ $t('home.subscribeNews') }}
          </span>
        </a>
      </div>
    </div>

    <p v-else class="text-[13px] text-[var(--text-secondary)] py-10 text-center">{{ $t('common.noData') }}</p>
  </section>
</template>

<script setup lang="ts">
const localePath = useLocalePath()
const { data: newsData } = await useFetch<any[]>('/api/berita?limit=12')
const { data: kategoriData } = await useFetch<any[]>('/api/kategori')

const ALL_TAB = '__all__'
const activeTab = ref(ALL_TAB)

const tabs = computed(() => {
  const cats = (kategoriData.value || [])
    .filter((k: any) => (k.status || 'Aktif') === 'Aktif')
    .slice(0, 4)
    .map((k: any) => k.name)
  return [ALL_TAB, ...cats]
})

const items = computed<any[]>(() => {
  const rows = newsData.value || []
  if (activeTab.value === ALL_TAB) return rows
  const filtered = rows.filter((r: any) => r.categoryName === activeTab.value)
  return filtered.length ? filtered : rows
})

const featured = computed(() => items.value[0] || null)
const sideNews = computed(() => items.value.slice(1, 4))

function formatDate(input: any) {
  if (!input) return ''
  const d = new Date(input)
  if (Number.isNaN(d.getTime())) return String(input)
  return d.toLocaleDateString(dateLocaleTag(), { day: '2-digit', month: 'short', year: 'numeric' })
}

function formatViews(n: any) {
  const v = Number(n) || 0
  if (v >= 1000) return (v / 1000).toFixed(1).replace('.0', '') + 'K'
  return String(v)
}

function initials(name: string) {
  return (name || 'A')
    .split(/\s+/)
    .map((w) => w.charAt(0))
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

function gradientClass(i: number) {
  return [
    'bg-gradient-to-br from-[#2563EB] to-[#06b6d4]',
    'bg-gradient-to-br from-[#F59E0B] to-[#ef4444]',
    'bg-gradient-to-br from-[#10b981] to-[#0F4C75]',
  ][i % 3]
}
</script>
