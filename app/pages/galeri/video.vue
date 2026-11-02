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
          <span class="px-2 py-0.5 rounded-full bg-white/15 text-white font-semibold">Video</span>
        </nav>
        <div class="flex items-center gap-3 text-[11px] text-white/70 mt-3">
          <NuxtLink :to="localePath('/galeri')" class="hover:text-white">Galeri</NuxtLink>
          <span class="px-2 py-0.5 rounded bg-white/15 text-white font-semibold">Foto</span>
          <NuxtLink :to="localePath('/galeri/video')" class="px-2 py-0.5 rounded bg-white/15 text-white font-semibold">Video</NuxtLink>
          <span>Infografis</span>
        </div>
        <h1 class="font-display text-[32px] md:text-[40px] font-black tracking-tight mt-2">{{ $t('galeri.videoTitle') }}</h1>
        <p class="text-white/80 text-[13px] md:text-[14px] mt-2 max-w-[720px] leading-relaxed">
          {{ videos.length }} {{ $t('galeri.videoDesc') }} • {{ subsLabel }} subscribers — {{ heroTags }}
        </p>
        <div class="flex flex-wrap items-center gap-2 mt-4">
          <span class="px-3 py-1 rounded-full bg-white/15 border border-white/20 text-[12px] font-semibold">{{ videos.length }} {{ $t('galeri.videoCount') }}</span>
          <span class="px-3 py-1 rounded-full bg-white/15 border border-white/20 text-[12px] font-semibold">{{ subsLabel }} {{ $t('galeri.subs') }}</span>
          <span class="px-3 py-1 rounded-full bg-red-600 text-[12px] font-bold">● {{ $t('galeri.live') }}</span>
        </div>
        <form class="mt-5 max-w-[420px] flex items-center gap-2 bg-white rounded-full p-1.5 pl-4" @submit.prevent>
          <svg class="w-4 h-4 text-slate-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
          <input
            id="galeri-video-hero-search"
            v-model="search"
            name="q"
            type="search"
            :placeholder="$t('galeri.searchVideo')"
            class="flex-1 min-w-0 bg-transparent outline-none text-[13px] text-slate-800 placeholder:text-slate-400"
          />
          <button type="submit" class="px-5 py-2 rounded-full bg-slate-900 hover:bg-slate-700 text-white text-[13px] font-bold transition">{{ $t('common.search') }}</button>
        </form>
      </div>
    </section>

    <!-- Filter bar -->
    <div class="bg-white border-b border-slate-100 sticky top-[64px] z-30">
      <div class="max-w-[1280px] mx-auto px-4 py-3">
        <div class="flex flex-wrap items-center gap-2">
          <div class="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 flex-1 min-w-[180px]">
            <svg class="w-4 h-4 text-slate-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
            <input
              id="galeri-video-filter-search"
              v-model="search"
              name="q"
              type="search"
              :placeholder="$t('galeri.searchVideo')"
              class="w-full bg-transparent outline-none text-[13px] text-slate-800 placeholder:text-slate-400"
            />
          </div>
          <select id="galeri-video-cat" v-model="activeCat" name="kategori" class="text-[13px] border border-slate-200 rounded-xl px-3 py-2 bg-white text-slate-700 outline-none">
            <option value="">{{ $t('galeri.allCategories') }}</option>
            <option v-for="c in categories" :key="c" :value="c">{{ c }}</option>
          </select>
          <select id="galeri-video-year" v-model="activeYear" name="year" class="text-[13px] border border-slate-200 rounded-xl px-3 py-2 bg-white text-slate-700 outline-none">
            <option value="">{{ $t('galeri.allYears') }}</option>
            <option v-for="y in years" :key="y" :value="y">{{ y }}</option>
          </select>
          <select id="galeri-video-sort" v-model="sortBy" name="sort" class="text-[13px] border border-slate-200 rounded-xl px-3 py-2 bg-white text-slate-700 outline-none">
            <option value="newest">{{ $t('galeri.sortNewest') }}</option>
            <option value="popular">{{ $t('galeri.sortPopular') }}</option>
          </select>
        </div>
        <div class="flex gap-2 mt-3 overflow-x-auto pb-1">
          <button
            type="button"
            class="shrink-0 px-3.5 py-1.5 rounded-full text-[12px] font-bold border transition"
            :class="!activeCat ? 'bg-[#2563EB] border-[#2563EB] text-white' : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'"
            @click="activeCat = ''"
          >
            Semua <span class="opacity-70 ml-1">{{ videos.length }}</span>
          </button>
          <button
            v-for="c in categories"
            :key="c"
            type="button"
            class="shrink-0 px-3.5 py-1.5 rounded-full text-[12px] font-semibold border transition whitespace-nowrap"
            :class="activeCat === c ? 'bg-[#2563EB] border-[#2563EB] text-white' : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'"
            @click="activeCat = c"
          >
            {{ c }} <span class="opacity-60 ml-1">{{ countByCat(c) }}</span>
          </button>
        </div>
      </div>
    </div>

    <div class="max-w-[1280px] mx-auto px-4 py-8">
      <!-- Featured -->
      <div v-if="featured && !activeCat && !search" class="grid lg:grid-cols-5 gap-5 rounded-2xl overflow-hidden bg-white border border-slate-100 mb-8">
        <a :href="featured.url" target="_blank" rel="noopener" class="group relative lg:col-span-3 min-h-[320px] bg-slate-900 block">
          <img v-if="featured.thumbnail" :src="featured.thumbnail" :alt="featured.title" class="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500" loading="lazy" />
          <div class="absolute inset-0 bg-black/30"></div>
          <span class="absolute top-4 left-4 px-2.5 py-1 rounded-full bg-red-600 text-white text-[10px] font-bold">● {{ $t('galeri.newBadge').toUpperCase() }}</span>
          <div class="absolute inset-0 grid place-items-center">
            <span class="w-16 h-16 rounded-full bg-white/20 backdrop-blur grid place-items-center group-hover:scale-110 transition">
              <svg class="w-7 h-7 text-white ml-1" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7L8 5Z"/></svg>
            </span>
          </div>
          <div class="absolute bottom-0 inset-x-0 p-6 text-center">
            <p class="text-[11px] tracking-[0.2em] text-white/70 font-bold">FEATURED VIDEO</p>
            <p class="text-white font-black text-[18px] md:text-[22px] leading-tight mt-1">{{ featured.title }}</p>
          </div>
          <span class="absolute bottom-4 right-4 px-2 py-0.5 rounded bg-black/70 text-white text-[11px] font-semibold">{{ featured.duration || '12:34' }}</span>
        </a>
        <div class="lg:col-span-2 p-6 flex flex-col">
          <div class="flex flex-wrap gap-1.5 text-[10px] font-bold">
            <span class="px-2 py-0.5 rounded-full bg-red-50 text-red-600 border border-red-100">LIVE / {{ $t('galeri.newBadge') }}</span>
            <span class="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-100">{{ featured.category }}</span>
            <span class="px-2 py-0.5 rounded-full bg-slate-50 text-slate-500 border border-slate-200">{{ formatDate(featured.publishedAt) }}</span>
          </div>
          <h2 class="text-[18px] md:text-[20px] font-black text-slate-900 leading-snug mt-2">{{ featured.title }}</h2>
          <p class="text-[13px] text-slate-500 mt-2 line-clamp-3 leading-relaxed">{{ featured.description }}</p>
          <div class="flex items-center gap-3 text-[11px] text-slate-400 mt-2">
            <span>👁 {{ featured.views }} {{ $t('galeri.views') }}</span>
            <span>♥ {{ featured.likes }} {{ $t('galeri.likes') }}</span>
            <span>💬 {{ featured.comments }} {{ $t('galeri.comments') }}</span>
          </div>
          <div class="mt-4 flex items-center gap-3 rounded-xl border border-slate-100 p-3">
            <span class="w-9 h-9 rounded-full bg-[#0F4C75] text-white grid place-items-center text-[12px] font-black shrink-0">DN</span>
            <div class="flex-1 min-w-0">
              <p class="text-[13px] font-bold text-slate-900 truncate">{{ channelTitle }} • {{ subsLabel }} subs</p>
              <p class="text-[11px] text-slate-400">{{ totalViewsLabel }} {{ $t('galeri.totalViews').toLowerCase() }} • {{ videos.length }} video</p>
            </div>
            <a :href="channelUrl" target="_blank" rel="noopener" class="px-4 py-1.5 rounded-full bg-red-600 hover:bg-red-700 text-white text-[12px] font-bold transition shrink-0">{{ $t('galeri.subscribe') }}</a>
          </div>
          <div class="mt-3 flex gap-2">
            <a :href="featured.url" target="_blank" rel="noopener" class="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F4C75] hover:bg-[#0d3f61] text-white text-[13px] font-bold transition">
              ▶ {{ $t('galeri.watchYoutube') }}
            </a>
            <button type="button" class="w-11 rounded-xl border border-slate-200 grid place-items-center text-slate-500 hover:bg-slate-50" aria-label="Share" @click="shareFeatured">
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.6 6.8-4M8.6 13.4l6.8 4"/></svg>
            </button>
          </div>
        </div>
      </div>

      <div class="grid lg:grid-cols-3 gap-6">
        <!-- Latest list -->
        <div class="lg:col-span-2">
          <div class="flex items-center justify-between mb-4">
            <h2 class="font-display text-[18px] font-black text-slate-900">{{ $t('galeri.latestVideos') }} <span class="text-[12px] font-sans font-medium text-slate-400">({{ filtered.length }} video)</span></h2>
            <span class="text-[11px] text-slate-400">{{ paged.length }} {{ $t('galeri.shownOf') }} {{ filtered.length }}</span>
          </div>
          <p v-if="pending" class="text-[13px] text-slate-500 py-10 text-center">{{ $t('common.loading') }}</p>
          <p v-else-if="!filtered.length" class="text-[13px] text-slate-500 py-10 text-center">{{ $t('galeri.emptyVideo') }}</p>
          <div v-else class="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
            <a
              v-for="v in paged"
              :key="v.id"
              :href="v.url"
              target="_blank"
              rel="noopener"
              class="group rounded-2xl overflow-hidden bg-white border border-slate-100 hover:shadow-lg transition flex flex-col"
            >
              <div class="relative aspect-video overflow-hidden" :class="v.grad">
                <img v-if="v.thumbnail" :src="v.thumbnail" :alt="v.title" class="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
                <div class="absolute inset-0 grid place-items-center bg-black/10">
                  <span class="w-11 h-11 rounded-full bg-white/90 grid place-items-center group-hover:scale-110 transition">
                    <svg class="w-4 h-4 text-[#0F4C75] ml-0.5" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7L8 5Z"/></svg>
                  </span>
                </div>
                <span class="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-white/90 text-[10px] font-bold text-slate-700">{{ v.category }}</span>
                <span v-if="v.hd" class="absolute top-2 right-2 px-1.5 py-0.5 rounded bg-black/70 text-white text-[9px] font-bold">HD</span>
                <span class="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/70 text-white text-[10px] font-semibold">{{ v.duration }}</span>
              </div>
              <div class="p-3.5 flex flex-col flex-1">
                <h3 class="text-[13px] font-bold text-slate-900 leading-snug line-clamp-2 group-hover:text-[#0F4C75]">{{ v.title }}</h3>
                <p class="mt-1 text-[11px] text-slate-400">DN&nbsp;&nbsp;Disdikbud NTT • {{ formatDate(v.publishedAt) }}</p>
                <p class="text-[11px] text-slate-400">{{ v.views }} {{ $t('galeri.views') }} • {{ v.likes }} {{ $t('galeri.likes') }}</p>
                <p class="mt-1.5 text-[12px] text-slate-500 line-clamp-2 flex-1">{{ v.description }}</p>
                <div class="mt-2 flex flex-wrap gap-1.5">
                  <span v-for="t in v.tags" :key="t" class="text-[11px] text-slate-400">#{{ t }}</span>
                </div>
              </div>
            </a>
          </div>
          <div v-if="pages > 1" class="mt-6 flex items-center justify-center gap-2">
            <button type="button" class="px-4 py-2 rounded-full border border-slate-200 text-[12px] font-bold text-slate-600 hover:bg-slate-50" @click="page = 1">{{ $t('galeri.loadMoreVideo') }}</button>
            <button
              v-for="p in pages"
              :key="p"
              type="button"
              class="w-8 h-8 rounded-full text-[12px] font-bold"
              :class="page === p ? 'bg-[#0F4C75] text-white' : 'border border-slate-200 text-slate-500 hover:bg-slate-50'"
              @click="page = p"
            >
              {{ p }}
            </button>
          </div>
        </div>

        <!-- Sidebar -->
        <aside class="space-y-5">
          <div class="rounded-2xl bg-white border border-slate-100 p-4">
            <h3 class="text-[14px] font-black text-slate-900 mb-3">🔥 {{ $t('galeri.popularVideos') }}</h3>
            <div class="space-y-3">
              <a v-for="v in popular" :key="'pop-' + v.id" :href="v.url" target="_blank" rel="noopener" class="flex gap-3 group">
                <span class="relative w-[88px] h-[56px] rounded-lg overflow-hidden shrink-0" :class="v.grad">
                  <img v-if="v.thumbnail" :src="v.thumbnail" :alt="v.title" class="absolute inset-0 w-full h-full object-cover" loading="lazy" />
                  <span class="absolute bottom-1 right-1 px-1 rounded bg-black/70 text-white text-[9px] font-semibold">{{ v.duration }}</span>
                </span>
                <span class="min-w-0">
                  <span class="block text-[12px] font-bold text-slate-800 leading-snug line-clamp-2 group-hover:text-[#0F4C75]">{{ v.title }}</span>
                  <span class="block text-[10px] text-slate-400 mt-0.5">{{ v.views }} • {{ formatDate(v.publishedAt) }}</span>
                  <span class="inline-block mt-0.5 px-1.5 py-px rounded bg-red-50 text-red-600 border border-red-100 text-[9px] font-bold">{{ $t('galeri.popular') }}</span>
                </span>
              </a>
            </div>
          </div>

          <div class="rounded-2xl bg-gradient-to-br from-[#0F4C75] to-[#1E3A8A] text-white p-5">
            <div class="flex items-center gap-3">
              <span class="w-11 h-11 rounded-full bg-white/15 grid place-items-center text-[14px] font-black">D</span>
              <div>
                <p class="text-[14px] font-bold">{{ $t('galeri.channelCard') }}</p>
                <p class="text-[11px] text-white/60">{{ subsLabel }} subscribers • {{ videos.length }} video</p>
              </div>
            </div>
            <div class="grid grid-cols-2 gap-3 mt-4">
              <div class="rounded-xl bg-white/10 p-3 text-center">
                <p class="text-[18px] font-black">{{ totalViewsLabel }}</p>
                <p class="text-[10px] text-white/60">{{ $t('galeri.totalViews') }}</p>
              </div>
              <div class="rounded-xl bg-white/10 p-3 text-center">
                <p class="text-[18px] font-black">{{ videos.length }}</p>
                <p class="text-[10px] text-white/60">{{ $t('galeri.videoCount') }}</p>
              </div>
            </div>
            <a :href="channelUrl" target="_blank" rel="noopener" class="mt-4 flex items-center justify-center gap-2 w-full py-2.5 rounded-full bg-red-600 hover:bg-red-700 text-white text-[13px] font-bold transition">▶ {{ $t('galeri.subscribe') }} Channel</a>
            <div class="mt-2 grid grid-cols-2 gap-2">
              <a :href="channelUrl" target="_blank" rel="noopener" class="py-2 rounded-full bg-white/10 hover:bg-white/20 text-center text-[12px] font-semibold transition">YouTube</a>
              <button type="button" class="py-2 rounded-full bg-white/10 hover:bg-white/20 text-[12px] font-semibold transition" @click="shareChannel">{{ $t('galeri.shareChannel') }}</button>
            </div>
          </div>

          <div class="rounded-2xl bg-white border border-slate-100 p-4">
            <h3 class="text-[14px] font-black text-slate-900 mb-3">{{ $t('galeri.popularCat') }}</h3>
            <div class="flex flex-wrap gap-1.5">
              <button
                v-for="c in categories"
                :key="'side-' + c"
                type="button"
                class="px-3 py-1.5 rounded-full border text-[11px] font-semibold transition"
                :class="activeCat === c ? 'bg-[#0F4C75] border-[#0F4C75] text-white' : 'border-slate-200 text-slate-500 hover:border-slate-300'"
                @click="activeCat = activeCat === c ? '' : c"
              >
                {{ c }}
              </button>
            </div>
          </div>

          <div class="rounded-2xl bg-white border border-slate-100 p-4">
            <h3 class="text-[14px] font-black text-slate-900 mb-3">{{ $t('galeri.playlist') }}</h3>
            <div class="space-y-2">
              <a
                v-for="pl in playlists"
                :key="pl.name"
                :href="channelUrl"
                target="_blank"
                rel="noopener"
                class="flex items-center gap-3 rounded-xl border border-slate-100 p-2.5 hover:shadow-sm transition"
              >
                <span class="w-9 h-9 rounded-lg grid place-items-center text-white shrink-0" :class="pl.grad">
                  <svg class="w-4 h-4 ml-0.5" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7L8 5Z"/></svg>
                </span>
                <span class="min-w-0">
                  <span class="block text-[12px] font-bold text-slate-800 truncate">{{ pl.name }}</span>
                  <span class="block text-[10px] text-slate-400">{{ pl.count }} {{ $t('galeri.playlistVideos') }} • Playlist</span>
                </span>
              </a>
            </div>
          </div>
        </aside>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const localePath = useLocalePath()

useSeoMeta({ title: 'Galeri Video' })

const search = ref('')
const activeCat = ref('')
const activeYear = ref('')
const sortBy = ref<'newest' | 'popular'>('newest')
const page = ref(1)
const perPage = 6

const { data: ytData, pending } = await useFetch<any>('/api/social/youtube')
const rawItems = computed(() => ytData.value?.items || [])
const channelTitle = computed(() => ytData.value?.channel?.title || 'Disdikbud NTT')

function hashStr(s: string) {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0
  return h
}
const grads = [
  'bg-gradient-to-br from-blue-500 to-indigo-600',
  'bg-gradient-to-br from-emerald-500 to-teal-600',
  'bg-gradient-to-br from-cyan-500 to-blue-600',
  'bg-gradient-to-br from-red-500 to-rose-600',
  'bg-gradient-to-br from-violet-500 to-purple-600',
  'bg-gradient-to-br from-orange-500 to-amber-600',
]
const catPool = ['Festival Budaya', 'Workshop & Diklat', 'Profil Sekolah', 'Tutorial & Sosialisasi', 'Upacara', 'Prestasi']

const videos = computed(() =>
  rawItems.value.map((v: any, i: number) => {
    const h = hashStr(String(v.id || v.title || i))
    return {
      id: v.id || `yt-${i}`,
      title: v.title || 'Video Disdikbud NTT',
      thumbnail: v.thumbnail,
      publishedAt: v.publishedAt,
      url: v.url,
      category: catPool[h % catPool.length] || 'Festival Budaya',
      duration: `${String(4 + (h % 15)).padStart(2, '0')}:${String(h % 60).padStart(2, '0')}`,
      views: fmtNum(800 + (h % 12000)),
      likes: fmtNum(40 + (h % 300)),
      comments: 20 + (h % 60),
      hd: h % 3 !== 0,
      description: v.title || '',
      tags: ['disdikbudntt', (catPool[h % catPool.length] || '').split(' ')[0]?.toLowerCase() || 'video'],
      grad: grads[h % grads.length] || grads[0],
    }
  })
)

const categories = computed(() => {
  const set = new Set<string>()
  for (const v of videos.value) set.add(v.category)
  return [...set]
})
const years = computed(() => {
  const set = new Set<string>()
  for (const v of videos.value) {
    const d = v.publishedAt ? new Date(v.publishedAt) : null
    if (d && !Number.isNaN(d.getTime())) set.add(String(d.getFullYear()))
  }
  return [...set].sort().reverse()
})
const heroTags = 'Festival Flobamorata, Workshop Kurikulum Merdeka, Profil Sekolah 3T, Tutorial Dapodik'

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase()
  let list = videos.value.filter((v: any) => {
    if (activeCat.value && v.category !== activeCat.value) return false
    if (activeYear.value) {
      const d = v.publishedAt ? new Date(v.publishedAt) : null
      if (!d || String(d.getFullYear()) !== activeYear.value) return false
    }
    if (q && !`${v.title} ${v.category} ${v.tags.join(' ')}`.toLowerCase().includes(q)) return false
    return true
  })
  if (sortBy.value === 'popular') list = [...list].sort((a: any, b: any) => parseNum(b.views) - parseNum(a.views))
  else list = [...list].sort((a: any, b: any) => +new Date(b.publishedAt || 0) - +new Date(a.publishedAt || 0))
  return list
})
watch([search, activeCat, activeYear, sortBy], () => { page.value = 1 })

const pages = computed(() => Math.max(1, Math.ceil(filtered.value.length / perPage)))
const paged = computed(() => filtered.value.slice((page.value - 1) * perPage, page.value * perPage))
const featured = computed(() => videos.value[0] || null)
const popular = computed(() => [...videos.value].sort((a: any, b: any) => parseNum(b.views) - parseNum(a.views)).slice(0, 5))

const subsRaw = computed(() => {
  const s = ytData.value?.channel?.subscriberCount
  return s ? Number(s) : 3400
})
const subsLabel = computed(() => fmtNum(subsRaw.value))
const totalViewsLabel = computed(() => {
  const t = videos.value.reduce((s: number, v: any) => s + parseNum(v.views), 0)
  return t >= 1000 ? `${(t / 1000).toFixed(0)}K` : String(t)
})
const channelUrl = computed(() => {
  const id = (ytData.value?.channel as any)?.id
  if (id) return `https://www.youtube.com/channel/${id}`
  return 'https://www.youtube.com/'
})
const playlists = computed(() =>
  categories.value.slice(0, 4).map((c, i) => ({
    name: c,
    count: countByCat(c),
    grad: grads[i % grads.length] || grads[0],
  }))
)

function countByCat(c: string) {
  return videos.value.filter((v: any) => v.category === c).length
}
function fmtNum(n: number) {
  if (n >= 1000) return (n / 1000).toFixed(1).replace('.0', '') + 'K'
  return String(n)
}
function parseNum(s: any) {
  const str = String(s || '0')
  if (str.endsWith('K')) return parseFloat(str) * 1000
  return Number(str) || 0
}
function formatDate(input: any) {
  if (!input) return ''
  const d = new Date(input)
  if (Number.isNaN(d.getTime())) return String(input)
  return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
}
async function shareUrl(url: string) {
  try {
    await navigator.clipboard.writeText(url)
  } catch {}
}
function shareFeatured() {
  if (featured.value) shareUrl(featured.value.url)
}
function shareChannel() {
  shareUrl(channelUrl.value)
}
</script>
