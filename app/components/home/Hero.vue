<template>
  <section class="hero-wrap relative w-full overflow-hidden bg-slate-900" :style="heroHeight">
    <template v-if="slides.length">
      <Transition name="hero-fade" mode="out-in">
        <div :key="currentIndex" class="absolute inset-0">
          <img
            v-if="current?.imageId"
            :src="`/api/media/${current.imageId}`"
            :alt="current.altText || current.title"
            class="absolute inset-0 w-full h-full object-cover"
            :class="zoomEnabled ? 'hero-kenburns' : ''"
          />
          <div v-else class="absolute inset-0 bg-gradient-to-br from-brand-800 via-brand-700 to-indigo-800"></div>
          <div class="absolute inset-0 bg-slate-900" :style="{ opacity: (current?.overlay ?? 45) / 100 }"></div>
          <div class="absolute inset-0 tenun-pattern opacity-40"></div>
          <div class="relative h-full max-w-[1280px] mx-auto px-4 flex items-center">
            <div class="max-w-[640px] text-white pb-10">
              <div v-if="current.badge" class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur border border-white/20 text-[11px] font-bold tracking-wide mb-4">
                <span class="w-1.5 h-1.5 rounded-full bg-accent"></span>
                {{ current.badge }}
              </div>
              <h1 class="font-display text-[32px] md:text-[42px] leading-[1.08] font-black tracking-tight mb-4">
                {{ current.title }}
              </h1>
              <p v-if="current.description" class="text-white/80 text-[14px] md:text-[15px] leading-relaxed mb-6 max-w-[600px]">
                {{ current.description }}
              </p>
              <div class="flex flex-wrap items-center gap-3">
                <a
                  v-if="current.linkUrl"
                  :href="current.linkUrl"
                  :target="current.linkNewTab ? '_blank' : '_self'"
                  rel="noopener"
                  class="h-11 px-6 rounded-full bg-accent text-white font-bold text-[13px] shadow-lg hover:bg-accent-dark transition inline-flex items-center gap-2"
                  @click="trackClick(current.id)"
                >
                  {{ current.buttonText || 'Lihat Selengkapnya' }}
                  <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
                </a>
                <a
                  v-if="current.secondaryText"
                  :href="current.secondaryUrl || '#'"
                  class="h-11 px-6 rounded-full bg-white/10 backdrop-blur border border-white/30 text-white font-semibold text-[13px] hover:bg-white/20 transition inline-flex items-center gap-2"
                >
                  <svg class="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7L8 5Z"/></svg>
                  {{ current.secondaryText }}
                </a>
              </div>
              <div class="mt-6 flex flex-wrap items-center gap-4 text-[11.5px] text-white/70">
                <span v-if="current.metaDate" class="flex items-center gap-1.5">
                  <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/></svg>
                  {{ current.metaDate }}
                </span>
                <span v-if="current.metaDate && current.metaLocation" class="opacity-50">•</span>
                <span v-if="current.metaLocation" class="flex items-center gap-1.5">
                  <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 6-9 12-9 12S3 16 3 10a9 9 0 0 1 18 0Z"/><circle cx="12" cy="10" r="3"/></svg>
                  {{ current.metaLocation }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </Transition>

      <template v-if="slides.length > 1">
        <button type="button" class="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/15 hover:bg-white/30 backdrop-blur grid place-items-center text-white z-10" aria-label="Slide sebelumnya" @click="prev">
          <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m15 18-6-6 6-6"/></svg>
        </button>
        <button type="button" class="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/15 hover:bg-white/30 backdrop-blur grid place-items-center text-white z-10" aria-label="Slide berikutnya" @click="next">
          <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m9 18 6-6-6-6"/></svg>
        </button>
        <div class="absolute bottom-16 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
          <button
            v-for="(s, i) in slides"
            :key="s.id"
            type="button"
            class="h-2 rounded-full transition-all"
            :class="i === currentIndex ? 'w-6 bg-white' : 'w-2 bg-white/40 hover:bg-white/60'"
            :aria-label="`Slide ${i + 1}`"
            @click="goTo(i)"
          ></button>
        </div>
      </template>
    </template>

    <div v-else class="relative h-full max-w-[1280px] mx-auto px-4 flex items-center">
      <div class="absolute inset-0 bg-gradient-to-br from-brand-800 via-brand-700 to-indigo-800"></div>
      <div class="absolute inset-0 tenun-pattern opacity-40"></div>
      <div class="relative max-w-2xl text-white">
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-[11px] font-bold mb-4">
          <span class="w-1.5 h-1.5 rounded-full bg-accent"></span>
          SELAMAT DATANG
        </div>
        <h1 class="font-display text-[32px] md:text-[42px] leading-[1.08] font-black tracking-tight mb-4">{{ $t('home.heroTitle') }}</h1>
        <p class="text-white/80 text-[14px] md:text-[15px] leading-relaxed mb-6 max-w-[600px]">{{ $t('home.heroSubtitle') }}</p>
        <NuxtLink :to="localePath('/visi-misi')" class="h-11 px-6 rounded-full bg-accent text-white font-bold text-[13px] inline-flex items-center gap-2">
          {{ $t('common.readMore') }}
        </NuxtLink>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
const localePath = useLocalePath()
const { data: sliderData } = await useFetch<any[]>('/api/slider?public=1')
const { data: settingsData } = await useFetch<any>('/api/settings')
const settings = computed(() => settingsData.value || {})

const slides = computed(() => sliderData.value || [])
const index = ref(0)
const current = computed(() => slides.value[index.value] || null)
const currentIndex = computed(() => index.value)

const zoomEnabled = computed(() => (settings.value.slider_zoom_enabled ?? 'true') !== 'false')
const heroHeight = computed(() => ({
  '--h-mobile': `${Number(settings.value.slider_wrapper_height_mobile) || 520}px`,
  '--h-desktop': `${Number(settings.value.slider_wrapper_height_desktop) || 600}px`,
}))

function goTo(i: number) {
  index.value = i
}
function next() {
  if (!slides.value.length) return
  index.value = (index.value + 1) % slides.value.length
}
function prev() {
  if (!slides.value.length) return
  index.value = (index.value - 1 + slides.value.length) % slides.value.length
}
function trackClick(id: number) {
  $fetch(`/api/slider/${id}/click`, { method: 'POST' }).catch(() => {})
}

let timer: any = null
function startTimer() {
  if (!import.meta.client) return
  if (timer) clearInterval(timer)
  if (slides.value.length > 1) {
    timer = setInterval(() => {
      if (document.visibilityState === 'visible') next()
    }, 6500)
  }
}
watch(() => slides.value.length, () => {
  index.value = 0
  startTimer()
}, { immediate: true })
onBeforeUnmount(() => {
  if (timer) clearInterval(timer)
})
</script>

<style scoped>
.hero-wrap {
  height: var(--h-mobile, 520px);
}
@media (min-width: 768px) {
  .hero-wrap {
    height: var(--h-desktop, 600px);
  }
}

.hero-fade-enter-active,
.hero-fade-leave-active {
  transition: opacity 0.6s ease;
}
.hero-fade-enter-from,
.hero-fade-leave-to {
  opacity: 0;
}
.hero-kenburns {
  animation: heroKenburns 7s ease-out forwards;
}
@keyframes heroKenburns {
  from { transform: scale(1); }
  to { transform: scale(1.07); }
}
.tenun-pattern {
  background-image: url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.08'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E");
}
</style>
