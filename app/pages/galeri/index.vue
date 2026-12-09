<template>
  <div class="min-h-screen bg-slate-50">
    <!-- Hero -->
    <section class="relative min-h-[480px] overflow-hidden bg-gradient-to-br flex items-center justify-center from-[#0F4C75] via-[#144d7a] to-[#1E3A8A] text-white">
      <div class="absolute inset-0 tenun-pattern"></div>
      <div class="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,rgba(37,99,235,0.35),transparent_60%)]"></div>
      <div class="absolute -right-24 -bottom-24 w-[520px] h-[520px] rounded-full bg-white/[0.06]"></div>
      <div class="absolute -left-20 -top-12 w-72 h-72 rounded-full border border-white/10"></div>

      <div class="relative w-full max-w-[1280px] px-4 md:px-6 py-7">
        <div class="flex items-center gap-2 text-[12px] font-medium text-blue-200/90" aria-label="Breadcrumb">
          <NuxtLink :to="localePath('/')" class="hover:text-white">Beranda</NuxtLink>
          <span class="opacity-50">/</span>
          <NuxtLink :to="localePath('/galeri')" class="hover:text-white">Galeri</NuxtLink>
          <span class="opacity-50">/</span>
          <span class="text-white">Foto</span>
          <span class="ml-1 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-300/40 text-[10px] font-bold tracking-widest uppercase text-emerald-100">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            {{ $t('galeri.updateDaily') }}
          </span>
        </div>
        <h1 class="mt-3 font-display font-black text-white text-[28px] md:text-[38px] leading-[1.1] tracking-tight max-w-[620px]">{{ $t('galeri.fotoTitle') }}</h1>
        <p class="mt-3 max-w-[620px] text-[13.5px] md:text-[14.5px] leading-6 text-blue-100/90 font-medium">
          {{ totalPhotos }} {{ $t('galeri.fotoCount').toLowerCase() }} {{ $t('galeri.fotoDesc') }} — {{ metaLine }}
        </p>
        <div class="mt-4 flex flex-wrap items-center gap-2.5 text-[11.5px]">
          <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-[#0F4C75] font-bold shadow-sm">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>{{ totalPhotos }} {{ $t('galeri.fotoCount') }}
          </span>
          <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-white/90 font-medium">{{ totalAlbums }} {{ $t('galeri.albumCount') }}</span>
        </div>
        <form class="mt-4 max-w-[560px] flex items-center gap-2 bg-white rounded-full p-1.5 pl-4" @submit.prevent="applyHeroSearch">
          <svg class="w-4 h-4 text-slate-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
          <input
            id="galeri-foto-hero-search"
            name="q"
            v-model="heroQuery"
            type="search"
            :placeholder="$t('galeri.searchFoto')"
            class="flex-1 min-w-0 bg-transparent outline-none text-[13px] text-slate-800 placeholder:text-slate-400"
          />
          <button type="submit" class="px-5 py-2 rounded-full bg-[#2563EB] hover:bg-blue-700 text-white text-[13px] font-bold transition">{{ $t('common.search') }}</button>
        </form>
        <div class="mt-3 flex items-center gap-2 text-[12px] text-blue-200/80">
          <span>Populer:</span>
          <button
            v-for="tag in popularTags"
            :key="tag"
            type="button"
            class="hover:text-white underline decoration-white/30 underline-offset-4"
            @click="applyTag(tag)"
          >
            {{ tag }}
          </button>
        </div>
      </div>
    </section>

    <!-- Filter bar (sticky saat scroll, pola Unduhan) -->
    <div ref="sentinel" class="h-px w-full" aria-hidden="true"></div>
    <div
      :class="[
        'sticky top-[64px] md:top-[110px] z-20',
        stuck
          ? 'w-full bg-white/95 backdrop-blur-xl border-b border-slate-200 shadow-[0_2px_20px_rgba(0,0,0,0.03)]'
          : 'max-w-[1280px] mx-auto px-4 md:px-6'
      ]"
    >
      <div
        :class="stuck
          ? 'max-w-[1280px] mx-auto px-4 md:px-6 py-2.5 flex flex-col md:flex-row md:items-center gap-2.5'
          : '-mt-6 bg-white rounded-2xl border border-slate-200 shadow-[0_16px_40px_-20px_rgba(15,23,42,0.35)] p-2.5 flex flex-col md:flex-row md:items-center gap-2.5'"
      >
        <div class="relative flex-1 min-w-0">
          <svg class="absolute left-3.5 top-1/2 -translate-y-1/2" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="2">
            <circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" />
          </svg>
          <input
            id="galeri-foto-filter-search"
            name="q"
            v-model="search"
            type="search"
            :placeholder="$t('galeri.searchFoto')"
            aria-label="Cari foto"
            class="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-200 bg-slate-50/70 text-[13.5px] text-slate-700 placeholder:text-slate-400 outline-none focus:bg-white focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 transition"
          />
        </div>
        <div class="flex items-center gap-2 flex-wrap">
          <span class="shrink-0 h-9 px-3 rounded-lg bg-[#0F172A] text-white text-[12px] font-bold grid place-items-center whitespace-nowrap">
            {{ sortedPhotos.length }} hasil
          </span>
          <select id="galeri-foto-album" v-model="activeAlbum" name="album" aria-label="Filter album" class="h-9 pl-3 pr-8 rounded-lg border border-slate-200 bg-white text-[12.5px] font-medium text-slate-600 outline-none focus:border-blue-400 cursor-pointer">
            <option :value="null">{{ $t('galeri.allAlbums') }}</option>
            <option v-for="a in albums" :key="a.id" :value="a.id">{{ a.title }}</option>
          </select>
          <select id="galeri-foto-year" v-model="activeYear" name="year" aria-label="Filter tahun" class="h-9 pl-3 pr-8 rounded-lg border border-slate-200 bg-white text-[12.5px] font-medium text-slate-600 outline-none focus:border-blue-400 cursor-pointer">
            <option value="">{{ $t('galeri.allYears') }}</option>
            <option v-for="y in years" :key="y" :value="y">{{ y }}</option>
          </select>
          <select id="galeri-foto-sort" v-model="sortBy" name="sort" aria-label="Urutkan" class="h-9 pl-3 pr-8 rounded-lg border border-slate-200 bg-white text-[12.5px] font-medium text-slate-600 outline-none focus:border-blue-400 cursor-pointer">
            <option value="newest">{{ $t('galeri.newest') }}</option>
            <option value="popular">{{ $t('galeri.popular') }}</option>
            <option value="name">{{ $t('galeri.byName') }}</option>
          </select>
          <div class="flex items-center bg-slate-100 rounded-lg p-0.5 text-[12px] font-semibold">
            <button type="button" class="h-8 px-3 rounded-md transition" :class="layout === 'grid' ? 'bg-white shadow-sm text-[#0F172A]' : 'text-slate-400'" @click="layout = 'grid'">⊞ {{ $t('galeri.grid') }}</button>
            <button type="button" class="h-8 px-3 rounded-md transition" :class="layout === 'masonry' ? 'bg-white shadow-sm text-[#0F172A]' : 'text-slate-400'" @click="layout = 'masonry'">{{ $t('galeri.masonry') }}</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Album chips -->
    <div class="max-w-[1280px] mx-auto px-4 md:px-6 mt-5">
      <div class="flex items-center gap-2 overflow-x-auto pb-1">
        <span class="shrink-0 text-[11px] font-black tracking-widest uppercase text-slate-400 mr-1">Album:</span>
        <button
          type="button"
          class="shrink-0 h-8 px-3.5 rounded-full text-[12px] font-bold transition"
          :class="!activeAlbum ? 'bg-[#2563EB] text-white shadow-md shadow-blue-600/20' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'"
          @click="selectAlbum(null)"
        >
          Semua <span class="opacity-70">{{ totalPhotos }}</span>
        </button>
        <button
          v-for="a in albums"
          :key="'chip-' + a.id"
          type="button"
          class="shrink-0 h-8 px-3.5 rounded-full text-[12px] font-semibold transition whitespace-nowrap"
          :class="activeAlbum === a.id ? 'bg-[#2563EB] text-white shadow-md shadow-blue-600/20' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'"
          @click="selectAlbum(a.id)"
        >
          {{ a.title }} <span class="opacity-70">{{ a.photoCount }}</span>
        </button>
      </div>
    </div>

    <div class="max-w-[1280px] mx-auto px-4 md:px-6 py-8">
      <!-- Albums -->
      <div v-if="!activeAlbum && !search">
        <div class="flex items-end justify-between mb-4">
          <h2 class="font-display text-[20px] font-black text-slate-900">{{ $t('galeri.albums') }} <span class="text-[12px] font-sans font-medium text-slate-400">{{ albums.length }} album</span></h2>
          <p class="text-[12px] text-slate-400 hidden sm:block">{{ $t('galeri.albumHint') }}</p>
        </div>
        <p v-if="!albums.length" class="text-[13px] text-slate-500 py-8 text-center">{{ $t('galeri.emptyAlbum') }}</p>
        <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <button
            v-for="(a, i) in albums"
            :key="a.id"
            type="button"
            class="group text-left rounded-2xl overflow-hidden bg-white border border-slate-100 hover:shadow-lg hover:-translate-y-0.5 transition"
            @click="selectAlbum(a.id)"
          >
            <div class="relative h-40 bg-gradient-to-br overflow-hidden" :class="albumGrads[i % albumGrads.length]">
              <div class="absolute inset-0 opacity-20" style="background-image:linear-gradient(rgba(255,255,255,.5) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.5) 1px,transparent 1px);background-size:24px 24px;"></div>
              <img v-if="a.coverImageId" :src="`/api/media/${a.coverImageId}`" :alt="a.title" class="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
              <span v-if="i === 0" class="absolute top-3 left-3 px-2 py-0.5 rounded-full bg-emerald-400 text-[10px] font-bold text-slate-900">{{ $t('galeri.newBadge') }}</span>
              <span v-else-if="i === 2" class="absolute top-3 left-3 px-2 py-0.5 rounded-full bg-amber-400 text-[10px] font-bold text-slate-900">{{ $t('galeri.popular') }}</span>
              <div class="absolute inset-0 grid place-items-center pointer-events-none">
                <div class="text-center px-4">
                  <div class="text-white/90 text-lg font-black tracking-tight leading-tight drop-shadow">{{ shortAlbumLabel(a.title) }}</div>
                </div>
              </div>
              <div class="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white text-[11px]">
                <span class="px-2 py-0.5 rounded-full bg-black/30 backdrop-blur">📸 {{ a.photoCount }}</span>
                <span class="opacity-90">{{ formatDate(latestByAlbum(a.id)) }}</span>
              </div>
            </div>
            <div class="p-4">
              <h3 class="text-[14px] font-bold text-slate-900 leading-snug line-clamp-2 group-hover:text-[#2563EB]">{{ a.title }}</h3>
              <p v-if="a.description" class="text-[12px] text-slate-500 mt-1 line-clamp-2">{{ a.description }}</p>
              <div class="mt-3 flex items-center justify-between text-[11px] text-slate-400">
                <span>📸 {{ a.photoCount }} {{ $t('galeri.photos') }}</span>
                <span class="px-2 py-0.5 rounded-full border border-slate-200">{{ formatDate(latestByAlbum(a.id)) }}</span>
              </div>
            </div>
          </button>
        </div>
      </div>

      <!-- Latest photos -->
      <div class="mt-8">
        <div class="flex items-center justify-between mb-4">
          <h2 class="font-display text-[20px] font-black text-slate-900">{{ $t('galeri.latest') }}</h2>
          <button v-if="activeAlbum || search" type="button" class="text-[13px] font-semibold text-[#2563EB] hover:underline" @click="resetFilter">
            {{ $t('galeri.viewAll', { count: totalPhotos }) }} →
          </button>
          <span v-else class="text-[13px] font-semibold text-[#2563EB]">{{ $t('galeri.viewAll', { count: totalPhotos }) }} →</span>
        </div>
        <p v-if="pending" class="text-[13px] text-slate-500 py-10 text-center">{{ $t('common.loading') }}</p>
        <p v-else-if="!sortedPhotos.length" class="text-[13px] text-slate-500 py-10 text-center">{{ $t('galeri.empty') }}</p>
        <div v-else-if="layout === 'grid'" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <button
            v-for="(p, i) in sortedPhotos"
            :key="p.id"
            type="button"
            class="group text-left rounded-2xl overflow-hidden bg-white border border-slate-100 hover:shadow-lg transition"
            @click="openLightbox(i)"
          >
            <div class="relative aspect-[16/10] overflow-hidden" :class="photoGrads[i % photoGrads.length]">
              <img :src="`/api/media/${p.driveFileId}`" :alt="p.altText || p.title || p.caption || ''" class="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
              <span v-if="p.albumTitle" class="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/35 backdrop-blur text-white text-[10px] font-bold">{{ p.albumTitle }}</span>
            </div>
            <div class="p-4">
              <h3 class="text-[13.5px] font-bold text-slate-900 leading-snug line-clamp-2">{{ p.title || p.caption || p.albumTitle }}</h3>
              <div class="mt-1.5 flex items-center gap-1.5 text-[11px] text-slate-400">
                <span>{{ formatDate(p.photoDate || p.createdAt) }}</span>
                <span>•</span>
                <span>{{ initials(p.photographer) }}</span>
                <span>•</span>
                <span>👁 {{ formatViews(p.views) }} {{ $t('galeri.views') }}</span>
              </div>
            </div>
          </button>
        </div>
        <div v-else class="columns-1 sm:columns-2 lg:columns-3 gap-5 [column-fill:_balance]">
          <button
            v-for="(p, i) in sortedPhotos"
            :key="'m-' + p.id"
            type="button"
            class="group text-left w-full rounded-2xl overflow-hidden bg-white border border-slate-100 hover:shadow-lg transition mb-5 break-inside-avoid"
            @click="openLightbox(i)"
          >
            <div class="relative overflow-hidden" :class="photoGrads[i % photoGrads.length]">
              <img :src="`/api/media/${p.driveFileId}`" :alt="p.altText || p.title || p.caption || ''" class="w-full object-cover group-hover:scale-[1.02] transition-transform duration-500" loading="lazy" />
              <span v-if="p.albumTitle" class="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/35 backdrop-blur text-white text-[10px] font-bold">{{ p.albumTitle }}</span>
            </div>
            <div class="p-4">
              <h3 class="text-[13.5px] font-bold text-slate-900 leading-snug line-clamp-2">{{ p.title || p.caption || p.albumTitle }}</h3>
              <div class="mt-1.5 flex items-center gap-1.5 text-[11px] text-slate-400">
                <span>{{ formatDate(p.photoDate || p.createdAt) }}</span>
                <span>•</span>
                <span>{{ initials(p.photographer) }}</span>
                <span>•</span>
                <span>👁 {{ formatViews(p.views) }} {{ $t('galeri.views') }}</span>
              </div>
            </div>
          </button>
        </div>
      </div>
    </div>

    <!-- Lightbox -->
    <div
      v-if="lightbox.open"
      class="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center p-4"
      @click.self="closeLightbox"
    >
      <button type="button" class="absolute top-5 right-5 w-11 h-11 rounded-full bg-white/10 text-white hover:bg-white/20 grid place-items-center" :aria-label="$t('galeri.close')" @click="closeLightbox">
        <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
      </button>
      <button v-if="sortedPhotos.length > 1" type="button" class="absolute left-3 sm:left-6 w-11 h-11 rounded-full bg-white/10 text-white hover:bg-white/20 grid place-items-center" :aria-label="$t('galeri.prev')" @click.stop="prevPhoto">
        <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m15 18-6-6 6-6" /></svg>
      </button>
      <figure class="max-w-5xl w-full" @click.stop>
        <img :src="`/api/media/${currentPhoto?.driveFileId}`" :alt="currentPhoto?.caption || ''" class="w-full max-h-[82vh] object-contain rounded-lg" />
        <figcaption v-if="currentPhoto?.caption || currentPhoto?.albumTitle" class="text-center text-white/90 text-sm mt-3">
          {{ currentPhoto?.caption }}
          <span v-if="currentPhoto?.albumTitle" class="block text-white/50 text-xs mt-1">{{ currentPhoto.albumTitle }}</span>
        </figcaption>
      </figure>
      <button v-if="sortedPhotos.length > 1" type="button" class="absolute right-3 sm:right-6 w-11 h-11 rounded-full bg-white/10 text-white hover:bg-white/20 grid place-items-center" :aria-label="$t('galeri.next')" @click.stop="nextPhoto">
        <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m9 18 6-6-6-6" /></svg>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const router = useRouter()
const localePath = useLocalePath()

useSeoMeta({ title: 'Galeri Foto' })

const activeAlbum = ref<number | null>(null)
const activeYear = ref('')
const sortBy = ref<'newest' | 'popular' | 'name'>('newest')
const layout = ref<'grid' | 'masonry'>('grid')
const search = ref('')
const heroQuery = ref('')
const debouncedSearch = ref('')
const { stuck, sentinel } = useStickyToolbar()
const lightbox = reactive({ open: false, index: 0 })

let timer: ReturnType<typeof setTimeout> | null = null
watch(search, (v) => {
  if (timer) clearTimeout(timer)
  timer = setTimeout(() => { debouncedSearch.value = v.trim() }, 400)
})

const { data: albumData } = await useFetch<any[]>('/api/galeri/albums')
const albums = computed(() => albumData.value || [])
const totalPhotos = computed(() => albums.value.reduce((s: number, a: any) => s + (Number(a.photoCount) || 0), 0))
const totalAlbums = computed(() => albums.value.length)

const { data: allPhotoData, pending: allPending } = await useFetch<any[]>('/api/galeri', {
  query: { limit: 500 },
})
const allPhotos = computed(() => allPhotoData.value || [])

const { data: photoData, pending } = await useFetch<any[]>('/api/galeri', {
  query: computed(() => ({
    albumId: activeAlbum.value || undefined,
    q: debouncedSearch.value || undefined,
    limit: 60,
  })),
  watch: [activeAlbum, debouncedSearch],
})
const photos = computed(() => photoData.value || [])

const years = computed(() => {
  const set = new Set<string>()
  for (const p of allPhotos.value) {
    const d = p.photoDate || p.createdAt
    if (d) {
      const y = String(new Date(d).getFullYear())
      if (y !== 'NaN') set.add(y)
    }
  }
  return [...set].sort().reverse()
})

const sortedPhotos = computed(() => {
  let list = [...photos.value]
  if (activeYear.value) {
    list = list.filter((p: any) => String(new Date(p.photoDate || p.createdAt).getFullYear()) === activeYear.value)
  }
  if (sortBy.value === 'popular') list.sort((a: any, b: any) => (Number(b.views) || 0) - (Number(a.views) || 0))
  else if (sortBy.value === 'name') list.sort((a: any, b: any) => String(a.title || a.caption || '').localeCompare(String(b.title || b.caption || '')))
  return activeAlbum.value || debouncedSearch.value ? list : list.slice(0, 6)
})

const metaLine = computed(() => {
  const names = albums.value.slice(0, 4).map((a: any) => a.title).join(', ')
  const latest = allPhotos.value[0]
  return `${names}${albums.value.length > 4 ? ', ...' : ''} - update ${formatDate(latest?.photoDate || latest?.createdAt)}`
})

const popularTags = computed(() => {
  const words = new Set<string>()
  for (const a of albums.value) {
    const t = String(a.title || '').split(/[\s&]+/).filter(Boolean).slice(0, 2).join(' ')
    if (t && words.size < 3) words.add(t)
  }
  return [...words]
})

const albumGrads = [
  'from-amber-500 via-orange-600 to-amber-700',
  'from-blue-500 via-indigo-600 to-blue-700',
  'from-emerald-500 via-teal-600 to-emerald-700',
  'from-rose-500 via-red-600 to-rose-700',
  'from-violet-500 via-purple-600 to-violet-700',
  'from-cyan-500 via-sky-600 to-cyan-700',
  'from-orange-500 via-amber-600 to-orange-700',
  'from-slate-600 via-gray-700 to-slate-800',
]
const photoGrads = [
  'bg-gradient-to-br from-orange-400 to-amber-600',
  'bg-gradient-to-br from-red-400 to-orange-600',
  'bg-gradient-to-br from-blue-500 to-indigo-600',
  'bg-gradient-to-br from-emerald-400 to-teal-600',
  'bg-gradient-to-br from-teal-500 to-emerald-700',
  'bg-gradient-to-br from-rose-500 to-red-600',
]

function shortAlbumLabel(title: string) {
  return String(title || '').split(' ').slice(0, 2).join(' ').toUpperCase()
}
function latestByAlbum(albumId: number) {
  const list = allPhotos.value.filter((p: any) => p.albumId === albumId)
  return list[0]?.photoDate || list[0]?.createdAt || ''
}
function formatViews(n: any) {
  const v = Number(n) || 0
  if (v >= 1000) return (v / 1000).toFixed(1).replace('.0', '') + 'K'
  return String(v)
}
function formatDate(input: any) {
  if (!input) return ''
  const d = new Date(input)
  if (Number.isNaN(d.getTime())) return String(input)
  return d.toLocaleDateString(dateLocaleTag(), { day: '2-digit', month: 'short', year: 'numeric' })
}
function initials(name: any) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return 'DN'
  const first = parts[0] || ''
  const second = parts[1]?.[0] || ''
  return (first[0] + second).toUpperCase() || 'DN'
}
function selectAlbum(id: number | null) {
  activeAlbum.value = id
  router.replace({ query: id ? { album: String(id) } : {} })
}
function applyHeroSearch() {
  search.value = heroQuery.value.trim()
  debouncedSearch.value = heroQuery.value.trim()
}
function applyTag(tag: string) {
  search.value = tag
  debouncedSearch.value = tag
}
function resetFilter() {
  activeAlbum.value = null
  activeYear.value = ''
  search.value = ''
  heroQuery.value = ''
  debouncedSearch.value = ''
  router.replace({ query: {} })
}

const currentPhoto = computed(() => sortedPhotos.value[lightbox.index] || null)
function openLightbox(i: number) {
  lightbox.index = i
  lightbox.open = true
}
function closeLightbox() {
  lightbox.open = false
}
function prevPhoto() {
  lightbox.index = (lightbox.index - 1 + sortedPhotos.value.length) % sortedPhotos.value.length
}
function nextPhoto() {
  lightbox.index = (lightbox.index + 1) % sortedPhotos.value.length
}
function onKeydown(e: KeyboardEvent) {
  if (!lightbox.open) return
  if (e.key === 'Escape') closeLightbox()
  else if (e.key === 'ArrowLeft') prevPhoto()
  else if (e.key === 'ArrowRight') nextPhoto()
}

onMounted(() => {
  const q = Number(route.query.album)
  if (q) activeAlbum.value = q
  window.addEventListener('keydown', onKeydown)
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  if (timer) clearTimeout(timer)
})
</script>
