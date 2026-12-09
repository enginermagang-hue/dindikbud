<template>
  <section class="container-page mt-12 md:mt-16">
    <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
      <div>
        <h2 class="font-display text-[26px] md:text-[28px] font-black tracking-tight text-[var(--text)]">{{ $t('home.galleryTitle') }}</h2>
        <p class="text-[13px] text-[var(--text-secondary)] mt-1">{{ $t('home.gallerySubtitle') }}</p>
      </div>
      <div class="flex items-center gap-3">
        <div class="inline-flex rounded-full bg-[var(--surface-2)] p-1">
          <button
            type="button"
            class="px-4 py-1.5 rounded-full text-[12px] font-bold transition"
            :class="tab === 'foto' ? 'bg-[var(--surface)] text-brand-700 shadow-sm' : 'text-[var(--text-secondary)]'"
            @click="tab = 'foto'"
          >
            {{ $t('home.photos') }}
          </button>
          <button
            type="button"
            class="px-4 py-1.5 rounded-full text-[12px] font-bold transition"
            :class="tab === 'video' ? 'bg-[var(--surface)] text-brand-700 shadow-sm' : 'text-[var(--text-secondary)]'"
            @click="tab = 'video'"
          >
            {{ $t('home.videos') }}
          </button>
        </div>
        <NuxtLink :to="localePath(tab === 'foto' ? '/galeri' : '/galeri/video')" class="text-[13px] font-semibold text-brand-700 hover:underline shrink-0">
          {{ $t('home.viewAll') }}
        </NuxtLink>
      </div>
    </div>

    <div v-if="tab === 'foto'">
      <div v-if="photos.length" class="grid grid-cols-2 md:grid-cols-4 auto-rows-[130px] md:auto-rows-[150px] gap-3">
        <NuxtLink
          v-for="(photo, i) in photos"
          :key="photo.id"
          :to="localePath('/galeri')"
          class="group relative rounded-2xl overflow-hidden bg-[var(--surface-2)]"
          :class="i === 0 ? 'col-span-2 row-span-2' : ''"
        >
          <img
            :src="`/api/media/${photo.driveFileId}`"
            :alt="photo.altText || photo.title || photo.caption || ''"
            class="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
          <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent"></div>
          <div class="absolute top-3 left-3 flex items-center gap-2">
            <span v-if="photo.albumTitle" class="px-2 py-1 rounded-full bg-white/90 text-[10px] font-bold text-slate-800">{{ photo.albumTitle }}</span>
          </div>
          <div class="absolute inset-x-0 bottom-0 p-3 md:p-4">
            <h3 class="text-white font-bold leading-snug line-clamp-2" :class="i === 0 ? 'text-[16px] md:text-[20px]' : 'text-[12px] md:text-[13px]'">
              {{ photo.title || photo.caption || $t('home.photo') }}
            </h3>
            <div class="mt-1 flex items-center gap-2 text-[10.5px] text-white/70">
              <span class="flex items-center gap-1">
                <svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>
                {{ formatViews(photo.views) }}
              </span>
              <span class="opacity-50">•</span>
              <span>{{ formatDate(photo.photoDate || photo.createdAt) }}</span>
            </div>
          </div>
        </NuxtLink>
      </div>
      <p v-else class="text-[13px] text-[var(--text-secondary)] py-10 text-center">{{ $t('common.noData') }}</p>
    </div>

    <div v-else>
      <div v-if="videos.length" class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <a
          v-for="video in videos"
          :key="video.id"
          :href="video.url"
          target="_blank"
          rel="noopener"
          class="group rounded-2xl overflow-hidden bg-[var(--surface)] border border-[var(--border)] hover:shadow-lg transition"
        >
          <div class="relative aspect-video bg-slate-900">
            <img :src="video.thumbnail" :alt="video.title" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
            <div class="absolute inset-0 grid place-items-center bg-black/20">
              <span class="w-12 h-12 rounded-full bg-white/90 grid place-items-center group-hover:scale-110 transition">
                <svg class="w-5 h-5 text-brand-700 ml-0.5" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7L8 5Z"/></svg>
              </span>
            </div>
          </div>
          <div class="p-4">
            <h3 class="text-[13.5px] font-bold text-[var(--text)] leading-snug line-clamp-2 group-hover:text-brand-700">{{ video.title }}</h3>
            <div class="mt-1.5 text-[11px] text-[var(--text-secondary)]">{{ formatDate(video.publishedAt) }} • YouTube</div>
          </div>
        </a>
      </div>
      <p v-else class="text-[13px] text-[var(--text-secondary)] py-10 text-center">{{ $t('home.noVideos') }}</p>
    </div>
  </section>
</template>

<script setup lang="ts">
const localePath = useLocalePath()
const tab = ref<'foto' | 'video'>('foto')

const { data: photoData } = await useFetch<any[]>('/api/galeri?status=aktif&limit=12')
const { data: ytData } = await useFetch<any>('/api/social/youtube')

const photos = computed(() =>
  (photoData.value || []).filter((p: any) => p.showInGallery !== false).slice(0, 6)
)
const videos = computed(() => (ytData.value?.items || []).slice(0, 6))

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
</script>
