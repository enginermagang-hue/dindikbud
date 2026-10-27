<template>
  <section>
    <!-- Hero / Slider -->
    <div v-if="heroSliders.length" class="relative overflow-hidden text-white">
      <div v-if="heroWidthMode === 'fullwidth'" class="slider-wrapper relative overflow-hidden w-full" :style="{ '--slider-h-mobile': heroHeightMobile + 'px', '--slider-h-desktop': heroHeightDesktop + 'px', '--slider-title-mobile': (Number(siteSettings.value?.slider_title_font_size_mobile) || 20) + 'px', '--slider-title-desktop': (Number(siteSettings.value?.slider_title_font_size_desktop) || 32) + 'px', '--slider-desc-mobile': (Number(siteSettings.value?.slider_desc_font_size_mobile) || 13) + 'px', '--slider-desc-desktop': (Number(siteSettings.value?.slider_desc_font_size_desktop) || 16) + 'px', '--anim-duration': heroAnimDuration }">
        <Transition :name="heroTransitionName" mode="out-in">
          <div :key="heroIndex" class="absolute inset-0">
            <img v-if="currentHero?.imageId" :src="`/api/media/${currentHero.imageId}`" :alt="currentHero.altText || currentHero.title" class="absolute inset-0 w-full h-full object-cover" :class="heroZoomEnabled ? 'slider-kenburns' : ''" />
            <div class="absolute inset-0" :style="{ background: `rgba(0,0,0,${(currentHero?.overlay ?? 40)/100})` }"></div>
            <div class="relative max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center" :class="alignClass(currentHero?.textPosition)">
              <div class="max-w-2xl">
                <h1 class="slider-title font-bold mb-4 leading-tight">{{ currentHero?.title }}</h1>
                <p v-if="currentHero?.description" class="slider-desc opacity-90 mb-6">{{ currentHero.description }}</p>
                <a v-if="currentHero?.linkUrl" :href="currentHero.linkUrl" :target="currentHero.linkNewTab ? '_blank' : '_self'" rel="noopener" class="inline-block bg-white text-slate-900 font-semibold px-6 py-3 rounded-lg hover:bg-gray-100" @click="trackClick(currentHero.id)">
                  {{ currentHero.buttonText || 'Lihat Selengkapnya' }} →
                </a>
              </div>
            </div>
          </div>
        </Transition>
        <button v-if="heroSliders.length > 1" type="button" class="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/20 hover:bg-white/40 flex items-center justify-center z-10" @click="prevHero">‹</button>
        <button v-if="heroSliders.length > 1" type="button" class="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/20 hover:bg-white/40 flex items-center justify-center z-10" @click="nextHero">›</button>
        <div v-if="heroSliders.length > 1" class="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-10">
          <button v-for="(s, i) in heroSliders" :key="s.id" type="button" class="h-2.5 rounded-full transition-all duration-300" :class="heroIndex === i ? 'w-6 bg-white' : 'w-2.5 bg-white/40'" @click="heroIndex = i"></button>
        </div>
      </div>
      <div v-else class="max-w-7xl mx-auto px-4 md:px-8">
        <div class="slider-wrapper relative overflow-hidden rounded-2xl my-4 shadow-lg" :style="{ '--slider-h-mobile': heroHeightMobile + 'px', '--slider-h-desktop': heroHeightDesktop + 'px', '--slider-title-mobile': (Number(siteSettings.value?.slider_title_font_size_mobile) || 20) + 'px', '--slider-title-desktop': (Number(siteSettings.value?.slider_title_font_size_desktop) || 32) + 'px', '--slider-desc-mobile': (Number(siteSettings.value?.slider_desc_font_size_mobile) || 13) + 'px', '--slider-desc-desktop': (Number(siteSettings.value?.slider_desc_font_size_desktop) || 16) + 'px', '--anim-duration': heroAnimDuration }">
          <Transition :name="heroTransitionName" mode="out-in">
            <div :key="heroIndex" class="absolute inset-0">
              <img v-if="currentHero?.imageId" :src="`/api/media/${currentHero.imageId}`" :alt="currentHero.altText || currentHero.title" class="absolute inset-0 w-full h-full object-cover" :class="heroZoomEnabled ? 'slider-kenburns' : ''" />
              <div class="absolute inset-0" :style="{ background: `rgba(0,0,0,${(currentHero?.overlay ?? 40)/100})` }"></div>
              <div class="relative max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center" :class="alignClass(currentHero?.textPosition)">
                <div class="max-w-2xl">
                  <h1 class="slider-title font-bold mb-4 leading-tight">{{ currentHero?.title }}</h1>
                  <p v-if="currentHero?.description" class="slider-desc opacity-90 mb-6">{{ currentHero.description }}</p>
                  <a v-if="currentHero?.linkUrl" :href="currentHero.linkUrl" :target="currentHero.linkNewTab ? '_blank' : '_self'" rel="noopener" class="inline-block bg-white text-slate-900 font-semibold px-6 py-3 rounded-lg hover:bg-gray-100" @click="trackClick(currentHero.id)">
                    {{ currentHero.buttonText || 'Lihat Selengkapnya' }} →
                  </a>
                </div>
              </div>
            </div>
          </Transition>
          <button v-if="heroSliders.length > 1" type="button" class="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/20 hover:bg-white/40 flex items-center justify-center z-10" @click="prevHero">‹</button>
          <button v-if="heroSliders.length > 1" type="button" class="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/20 hover:bg-white/40 flex items-center justify-center z-10" @click="nextHero">›</button>
          <div v-if="heroSliders.length > 1" class="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-10">
            <button v-for="(s, i) in heroSliders" :key="s.id" type="button" class="h-2.5 rounded-full transition-all duration-300" :class="heroIndex === i ? 'w-6 bg-white' : 'w-2.5 bg-white/40'" @click="heroIndex = i"></button>
          </div>
        </div>
      </div>
    </div>
    <div v-else class="bg-gradient-to-r from-primary-600 to-primary-800 text-white">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <h1 class="text-4xl md:text-5xl font-bold mb-4">{{ $t('home.heroTitle') }}</h1>
        <p class="text-lg md:text-xl opacity-90 mb-8">{{ $t('home.heroSubtitle') }}</p>
        <NuxtLink :to="localePath('/visi-misi')" class="inline-block bg-white text-primary-700 font-semibold px-6 py-3 rounded-lg hover:bg-gray-100">
          {{ $t('common.readMore') }}
        </NuxtLink>
      </div>
    </div>

    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <!-- Pengumuman penting -->
      <div v-if="importantPengumuman.length">
        <div v-for="row in importantPengumuman" :key="row.id" class="mb-3 p-4 rounded-xl border flex items-start gap-3" :class="row.prioritas === 'MENDESAK' ? 'bg-red-50 border-red-200 dark:bg-red-500/10 dark:border-red-500/20' : 'bg-amber-50 border-amber-200 dark:bg-amber-500/10 dark:border-amber-500/20'">
          <span class="shrink-0 text-[11px] font-bold px-2 py-1 rounded-full" :class="row.prioritas === 'MENDESAK' ? 'bg-red-600 text-white' : 'bg-amber-600 text-white'">{{ row.prioritas }}</span>
          <NuxtLink :to="localePath('/pengumuman/' + row.id)" class="text-sm font-semibold hover:underline leading-snug">{{ row.title }}</NuxtLink>
        </div>
      </div>

      <!-- Latest news -->
      <div>
        <h2 class="text-2xl font-bold mb-6">{{ $t('home.latestNews') }}</h2>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <article v-for="row in latestNews" :key="row.id" class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden dark:bg-gray-800 dark:border-gray-700">
            <img v-if="row.coverImageId" :src="`/api/media/${row.coverImageId}`" alt="" class="h-40 w-full object-cover" />
            <div v-else class="h-40 bg-gray-200 dark:bg-gray-700"></div>
            <div class="p-5">
              <h3 class="font-semibold mb-2">{{ row.title }}</h3>
              <p class="text-sm text-gray-600 dark:text-gray-400">{{ row.excerpt }}</p>
              <NuxtLink :to="localePath('/berita/' + row.slug)" class="inline-block mt-3 text-primary-600 text-sm font-medium">{{ $t('common.readMore') }} →</NuxtLink>
            </div>
          </article>
        </div>
        <p v-if="!latestNews.length" class="text-gray-500">{{ $t('common.noData') }}</p>
      </div>

      <!-- Agenda -->
      <div>
        <h2 class="text-2xl font-bold mb-6">{{ $t('home.upcomingAgenda') }}</h2>
        <ul class="space-y-3">
          <li v-for="row in upcomingAgenda.slice(0, 3)" :key="row.id" class="flex items-center gap-4 p-4 bg-white rounded-lg border border-gray-200 dark:bg-gray-800 dark:border-gray-700">
            <div class="w-14 h-14 rounded-lg bg-primary-100 text-primary-700 flex flex-col items-center justify-center font-bold shrink-0">
              <span class="text-xs">{{ monthLabel(row.startAt) }}</span>
              <span class="text-lg">{{ dayOf(row.startAt) }}</span>
            </div>
            <div class="min-w-0">
              <h3 class="font-semibold truncate">{{ row.title }}</h3>
              <p class="text-sm text-gray-500 truncate">{{ row.location || formatDateTime(row.startAt) }}</p>
            </div>
          </li>
        </ul>
        <NuxtLink :to="localePath('/agenda')" class="inline-block mt-3 text-primary-600 text-sm font-medium">{{ $t('common.readMore') }} →</NuxtLink>
      </div>

      <!-- Social media -->
      <div>
        <h2 class="text-2xl font-bold mb-6">{{ $t('home.socialMedia') }}</h2>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div class="p-5 bg-white rounded-xl border border-gray-200 dark:bg-gray-800 dark:border-gray-700">
            <h3 class="font-semibold mb-3">Instagram</h3>
            <div v-if="igProfile" class="flex items-center gap-3 mb-3">
              <img v-if="igProfile.profilePictureUrl" :src="igProfile.profilePictureUrl" alt="Instagram" class="w-10 h-10 rounded-full object-cover" />
              <div class="min-w-0">
                <p class="font-semibold text-sm truncate">{{ igProfile.username }}</p>
                <p class="text-xs text-gray-500 dark:text-gray-400">
                  {{ igProfile.followersCount ?? 0 }} followers · {{ igProfile.mediaCount ?? 0 }} posts
                </p>
              </div>
              <a
                v-if="igProfile.username"
                :href="`https://instagram.com/${igProfile.username}`"
                target="_blank"
                rel="noopener"
                class="ml-auto px-3 py-1.5 text-xs font-semibold text-white bg-pink-600 rounded-lg hover:bg-pink-700"
              >
                Follow
              </a>
            </div>
            <div v-if="igLayout === 'grid'" class="grid grid-cols-3 gap-2">
              <a v-for="it in igItems.slice(0, igPostCount)" :key="it.id" :href="it.permalink" target="_blank" rel="noopener">
                <img :src="it.mediaUrl" class="aspect-square object-cover rounded" loading="lazy" />
              </a>
            </div>
            <div v-else-if="igItems.length" class="relative">
              <Transition name="ig-slide" mode="out-in">
                <div :key="currentIg?.id" class="ig-slide-item">
                  <a :href="currentIg?.permalink" target="_blank" rel="noopener" class="block">
                    <img :src="currentIg?.mediaUrl" class="w-full aspect-square object-cover rounded" loading="lazy" />
                  </a>
                  <p v-if="currentIg?.caption" class="text-xs text-gray-600 dark:text-gray-300 mt-2 line-clamp-3">
                    {{ currentIg.caption }}
                  </p>
                </div>
              </Transition>
              <div class="flex items-center justify-between mt-3">
                <button type="button" class="px-2 py-1 text-sm border rounded hover:bg-gray-100 dark:hover:bg-gray-700" @click="prevIg">‹</button>
                <span class="text-xs text-gray-500">{{ igIndex + 1 }} / {{ igItems.length }}</span>
                <button type="button" class="px-2 py-1 text-sm border rounded hover:bg-gray-100 dark:hover:bg-gray-700" @click="nextIg">›</button>
              </div>
            </div>
            <p v-else class="text-sm text-gray-500">Feed Instagram akan tampil di sini.</p>
          </div>
          <div class="p-5 bg-white rounded-xl border border-gray-200 dark:bg-gray-800 dark:border-gray-700">
            <h3 class="font-semibold mb-3">YouTube</h3>
            <div v-if="ytChannel" class="flex items-center gap-3 mb-3">
              <img v-if="ytChannel.thumbnail" :src="ytChannel.thumbnail" alt="YouTube" class="w-10 h-10 rounded-full object-cover" />
              <div class="min-w-0">
                <p class="font-semibold text-sm truncate">{{ ytChannel.title }}</p>
                <p class="text-xs text-gray-500 dark:text-gray-400">
                  {{ Number(ytChannel.subscriberCount || 0).toLocaleString() }} subscribers
                </p>
              </div>
            </div>
            <div v-if="ytEnabled" class="space-y-2">
              <a v-for="it in (ytData?.items || []).slice(0, ytVideoCount)" :key="it.id" :href="it.url" target="_blank" rel="noopener" class="flex gap-2 items-center">
                <img :src="it.thumbnail" class="w-20 h-12 object-cover rounded" loading="lazy" />
                <span class="text-xs line-clamp-2">{{ it.title }}</span>
              </a>
            </div>
            <p v-else-if="!(ytData?.items?.length)" class="text-sm text-gray-500">Video YouTube akan tampil di sini.</p>
            <p v-else class="text-sm text-gray-500">Feed YouTube dinonaktifkan.</p>
          </div>
          <div class="p-5 bg-white rounded-xl border border-gray-200 dark:bg-gray-800 dark:border-gray-700">
            <h3 class="font-semibold mb-3">Facebook</h3>
            <div class="space-y-2">
              <a v-for="it in (fbData?.items || []).slice(0,4)" :key="it.id" :href="it.permalink" target="_blank" rel="noopener" class="block">
                <img v-if="it.picture" :src="it.picture" class="w-full h-24 object-cover rounded mb-1" loading="lazy" />
                <p class="text-xs line-clamp-2">{{ it.message }}</p>
              </a>
            </div>
            <p v-if="!(fbData?.items?.length)" class="text-sm text-gray-500">Feed Facebook akan tampil di sini.</p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
const localePath = useLocalePath()
const { data: newsData } = await useFetch<any[]>('/api/berita?limit=3')
const latestNews = computed(() => newsData.value || [])
const { data: pengumumanData } = await useFetch<any[]>('/api/pengumuman?status=Aktif&limit=50')
const importantPengumuman = computed(() =>
  (pengumumanData.value || []).filter((r: any) => (r.prioritas === 'PENTING' || r.prioritas === 'MENDESAK') && r.tampilHomepage).slice(0, 3)
)
const { data: agendaData } = await useFetch<any[]>('/api/agenda?upcoming=true&limit=5')
const upcomingAgenda = computed(() => agendaData.value || [])
const monthLabel = (input: any) => {
  const d = new Date(input)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleString('id-ID', { month: 'short' }).replace('.', '')
}
const dayOf = (input: any) => {
  const d = new Date(input)
  return Number.isNaN(d.getTime()) ? '' : String(d.getDate())
}
const formatDateTime = (input: any) => {
  const d = new Date(input)
  return Number.isNaN(d.getTime()) ? (input || '') : d.toLocaleString('id-ID', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

const { data: igData } = await useFetch<any>('/api/social/instagram')
const { data: siteSettings } = await useFetch<any>('/api/settings')

const igIndex = ref(0)
const igItems = computed(() => (igData.value?.items || []).slice(0, igPostCount.value))
const currentIg = computed(() => igItems.value[igIndex.value] || null)
const igProfile = computed(() => igData.value?.profile || null)
const igLayout = computed(() => siteSettings.value?.ig_layout || 'carousel')
const igPostCount = computed(() => Number(siteSettings.value?.ig_post_count) || 9)
const igShowLikes = computed(() => (siteSettings.value?.ig_show_likes ?? 'true') !== 'false')
const ytEnabled = computed(() => (siteSettings.value?.yt_enabled ?? 'true') !== 'false')
const ytVideoCount = computed(() => Number(siteSettings.value?.yt_video_count) || 4)
const ytChannel = computed(() => ytData.value?.channel || null)

function prevIg() {
  if (!igItems.value.length) return
  igIndex.value = (igIndex.value - 1 + igItems.value.length) % igItems.value.length
}
function nextIg() {
  if (!igItems.value.length) return
  igIndex.value = (igIndex.value + 1) % igItems.value.length
}

let igTimer: any = null
function startIgTimer() {
  if (!import.meta.client) return
  if (igTimer) clearInterval(igTimer)
  if (igLayout.value === 'carousel' && igItems.value.length > 1) {
    igTimer = setInterval(() => {
      nextIg()
    }, 4000)
  }
}
watch([() => igItems.value.length, () => igLayout.value], () => {
  igIndex.value = 0
  startIgTimer()
}, { immediate: true })
onBeforeUnmount(() => {
  if (igTimer) clearInterval(igTimer)
})
const { data: ytData } = await useFetch<any>('/api/social/youtube')
const { data: fbData } = await useFetch<any>('/api/social/facebook')

const { data: sliderData } = await useFetch<any[]>('/api/slider?public=1')
const heroSliders = computed(() => sliderData.value || [])
const heroWidthMode = computed(() => siteSettings.value?.slider_wrapper_width_mode || 'standard')
const heroHeightMobile = computed(() => Number(siteSettings.value?.slider_wrapper_height_mobile) || 360)
const heroHeightDesktop = computed(() => Number(siteSettings.value?.slider_wrapper_height_desktop) || 460)
const heroZoomEnabled = computed(() => (siteSettings.value?.slider_zoom_enabled ?? 'true') !== 'false')
const heroIndex = ref(0)
const currentHero = computed(() => heroSliders.value[heroIndex.value] || null)
const heroTransitionName = computed(() => {
  let t = currentHero.value?.animationType || 'fade'
  if (t === 'zoom') t = 'fade'
  if (t === 'none') return ''
  return `slider-${t}`
})
const heroAnimDuration = computed(() => `${currentHero.value?.animationDuration || 600}ms`)
const alignClass = (pos: string) => {
  if (pos === 'center') return 'justify-center text-center'
  if (pos === 'right') return 'justify-end text-right'
  return 'justify-start text-left'
}
function trackClick(id: number) {
  $fetch(`/api/slider/${id}/click`, { method: 'POST' }).catch(() => {})
}
function prevHero() {
  heroIndex.value = (heroIndex.value - 1 + heroSliders.value.length) % heroSliders.value.length
}
function nextHero() {
  heroIndex.value = (heroIndex.value + 1) % heroSliders.value.length
}
let heroTimer: any = null
function startHeroTimer() {
  if (!import.meta.client) return
  if (heroTimer) clearInterval(heroTimer)
  if (heroSliders.value.length > 1) {
    heroTimer = setInterval(() => {
      heroIndex.value = (heroIndex.value + 1) % heroSliders.value.length
    }, 5000)
  }
}
watch(() => heroSliders.value.length, () => {
  heroIndex.value = 0
  startHeroTimer()
}, { immediate: true })
onBeforeUnmount(() => {
  if (heroTimer) clearInterval(heroTimer)
})
</script>

<style scoped>
.slider-fade-enter-active,
.slider-fade-leave-active,
.slider-slide-enter-active,
.slider-slide-leave-active,
.slider-zoom-enter-active,
.slider-zoom-leave-active {
  transition: opacity var(--anim-duration, 600ms) ease, transform var(--anim-duration, 600ms) ease;
}
.slider-fade-enter-from,
.slider-slide-enter-from {
  opacity: 0;
  transform: translateX(30px);
}
.slider-fade-leave-to,
.slider-slide-leave-to {
  opacity: 0;
  transform: translateX(-30px);
}
.slider-zoom-enter-from {
  opacity: 0;
  transform: scale(0.92);
}
.slider-zoom-leave-to {
  opacity: 0;
  transform: scale(1.08);
}
.slider-wrapper {
  height: var(--slider-h-mobile, 360px);
}
@media (min-width: 768px) {
  .slider-wrapper {
    height: var(--slider-h-desktop, 460px);
  }
}

.slider-kenburns {
  animation: kenburns 5s ease-out forwards;
}
@keyframes kenburns {
  from { transform: scale(1); }
  to { transform: scale(1.08); }
}

.slider-title {
  font-size: var(--slider-title-mobile, 20px);
}

.ig-slide-enter-active,
.ig-slide-leave-active {
  transition: opacity 0.4s ease, transform 0.4s ease;
}
.ig-slide-enter-from {
  opacity: 0;
  transform: translateX(20px);
}
.ig-slide-leave-to {
  opacity: 0;
  transform: translateX(-20px);
}
.slider-desc {
  font-size: var(--slider-desc-mobile, 13px);
}
@media (min-width: 768px) {
  .slider-title {
    font-size: var(--slider-title-desktop, 32px);
  }
  .slider-desc {
    font-size: var(--slider-desc-desktop, 16px);
  }
}
</style>
