<template>
  <div class="min-h-screen bg-slate-50">
    <!-- Hero -->
    <section class="relative overflow-hidden bg-gradient-to-br from-[#0F4C75] via-[#123e6b] to-[#1E3A8A] text-white">
      <div class="absolute inset-0 opacity-[0.08]" style="background-image:linear-gradient(rgba(255,255,255,.6) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.6) 1px,transparent 1px);background-size:32px 32px;"></div>
      <div class="relative max-w-[1280px] mx-auto px-4 py-10 md:py-12">
        <nav class="flex items-center gap-2 text-[12px] text-white/70" aria-label="Breadcrumb">
          <NuxtLink :to="localePath('/')" class="hover:text-white">Beranda</NuxtLink>
          <span>/</span>
          <NuxtLink :to="localePath('/galeri')" class="hover:text-white">Galeri</NuxtLink>
          <span>/</span>
          <span class="px-2 py-0.5 rounded-full bg-white/15 text-white font-semibold">Foto</span>
        </nav>
        <h1 class="font-display text-[32px] md:text-[40px] font-black tracking-tight mt-3">{{ $t('galeri.fotoTitle') }}</h1>
        <p class="text-white/80 text-[13px] md:text-[14px] mt-2 max-w-[720px] leading-relaxed">
          {{ totalPhotos }} {{ $t('galeri.fotoCount').toLowerCase() }} {{ $t('galeri.fotoDesc') }} — {{ metaLine }}
        </p>
        <div class="flex flex-wrap items-center gap-2 mt-4">
          <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-[12px] font-bold text-slate-800">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>{{ totalPhotos }} {{ $t('galeri.fotoCount') }}
          </span>
          <span class="px-3 py-1 rounded-full bg-white/15 border border-white/20 text-[12px] font-semibold">{{ totalAlbums }} {{ $t('galeri.albumCount') }}</span>
          <span class="px-3 py-1 rounded-full bg-blue-500 text-[12px] font-semibold">{{ $t('galeri.updateDaily') }}</span>
        </div>
        <form class="mt-5 max-w-[560px] flex items-center gap-2 bg-white rounded-full p-1.5 pl-4" @submit.prevent="applyHeroSearch">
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
        <div class="mt-3 flex items-center gap-2 text-[12px] text-white/60">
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

    <!-- Filter bar -->
    <div class="bg-white border-b border-slate-100 sticky top-[64px] z-30">
      <div class="max-w-[1280px] mx-auto px-4 py-3">
        <div class="flex flex-wrap items-center gap-2">
          <div class="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 flex-1 min-w-[180px]">
            <svg class="w-4 h-4 text-slate-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
            <input
              id="galeri-foto-filter-search"
              name="q"
              v-model="search"
              type="search"
              :placeholder="$t('galeri.searchFoto')"
              class="w-full bg-transparent outline-none text-[13px] text-slate-800 placeholder:text-slate-400"
            />
          </div>
          <select id="galeri-foto-album" v-model="activeAlbum" name="album" class="text-[13px] border border-slate-200 rounded-xl px-3 py-2 bg-white text-slate-700 outline-none">
            <option :value="null">{{ $t('galeri.allAlbums') }}</option>
            <option v-for="a in albums" :key="a.id" :value="a.id">{{ a.title }}</option>
          </select>
          <select id="galeri-foto-year" v-model="activeYear" name="year" class="text-[13px] border border-slate-200 rounded-xl px-3 py-2 bg-white text-slate-700 outline-none">
            <option value="">{{ $t('galeri.allYears') }}</option>
            <option v-for="y in years" :key="y" :value="y">{{ y }}</option>
          </select>
          <select id="galeri-foto-sort" v-model="sortBy" name="sort" class="text-[13px] border border-slate-200 rounded-xl px-3 py-2 bg-white text-slate-700 outline-none">
            <option value="newest">{{ $t('galeri.newest') }}</option>
            <option value="popular">{{ $t('galeri.popular') }}</option>
            <option value="name">{{ $t('galeri.byName') }}</option>
          </select>
          <div class="inline-flex rounded-xl border border-slate-200 p-0.5 text-[12px] font-semibold">
            <button type="button" class="px-3 py-1.5 rounded-lg" :class="layout === 'grid' ? 'bg-slate-900 text-white' : 'text-slate-500'" @click="layout = 'grid'">⊞ {{ $t('galeri.grid') }}</button>
            <button type="button" class="px-3 py-1.5 rounded-lg" :class="layout === 'masonry' ? 'bg-slate-900 text-white' : 'text-slate-500'" @click="layout = 'masonry'">{{ $t('galeri.masonry') }}</button>
          </div>
        </div>
        <div class="flex gap-2 mt-3 overflow-x-auto pb-1">
          <button
            type="button"
            class="shrink-0 px-3.5 py-1.5 rounded-full text-[12px] font-bold border transition"
            :class="!activeAlbum ? 'bg-[#2563EB] border-[#2563EB] text-white' : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'"
            @click="selectAlbum(null)"
          >
            Semua <span class="opacity-70 ml-1">{{ totalPhotos }}</span>
          </button>
          <button
            v-for="a in albums"
            :key="'chip-' + a.id"
            type="button"
            class="shrink-0 px-3.5 py-1.5 rounded-full text-[12px] font-semibold border transition whitespace-nowrap"
            :class="activeAlbum === a.id ? 'bg-[#2563EB] border-[#2563EB] text-white' : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'"
            @click="selectAlbum(a.id)"
          >
            {{ a.title }} <span class="opacity-60 ml-1">{{ a.photoCount }}</span>
          </button>
        </div>
      </div>
    </div>

    <div class="max-w-[1280px] mx-auto px-4 py-8">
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
  return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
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
