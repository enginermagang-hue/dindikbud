<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
    <h1 class="text-3xl font-bold mb-2">{{ $t('nav.gallery') }}</h1>
    <p class="text-gray-600 dark:text-gray-400 mb-8">{{ $t('galeri.subtitle') }}</p>

    <!-- Album filter -->
    <div v-if="albums?.length" class="flex flex-wrap gap-2 mb-8">
      <button
        type="button"
        class="px-4 py-2 rounded-full text-sm font-medium border transition-colors"
        :class="!activeAlbum ? 'bg-primary-600 border-primary-600 text-white' : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-700'"
        @click="selectAlbum(null)"
      >
        {{ $t('galeri.allPhotos') }}
      </button>
      <button
        v-for="a in albums"
        :key="a.id"
        type="button"
        class="px-4 py-2 rounded-full text-sm font-medium border transition-colors"
        :class="activeAlbum === a.id ? 'bg-primary-600 border-primary-600 text-white' : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-700'"
        @click="selectAlbum(a.id)"
      >
        {{ a.title }}
        <span class="opacity-70">({{ a.photoCount }})</span>
      </button>
    </div>

    <!-- Album cards (only when no filter) -->
    <div v-if="!activeAlbum && albums?.length" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
      <button
        v-for="a in albums"
        :key="'card-' + a.id"
        type="button"
        class="group relative overflow-hidden rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-left shadow-sm hover:shadow-md transition-shadow"
        @click="selectAlbum(a.id)"
      >
        <div class="aspect-[16/10] bg-gray-100 dark:bg-gray-700">
          <img v-if="a.coverImageId" :src="`/api/media/${a.coverImageId}`" :alt="a.title" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" loading="lazy" />
          <div v-else class="w-full h-full flex items-center justify-center text-gray-400">
            <svg class="w-10 h-10" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" /></svg>
          </div>
        </div>
        <div class="p-4">
          <h3 class="font-semibold text-gray-900 dark:text-white truncate">{{ a.title }}</h3>
          <p class="text-sm text-gray-500 mt-1">{{ a.photoCount }} {{ $t('galeri.photos') }}</p>
          <p v-if="a.description" class="text-sm text-gray-600 dark:text-gray-400 mt-2 line-clamp-2">{{ a.description }}</p>
        </div>
      </button>
    </div>

    <!-- Photos -->
    <div v-if="pending" class="text-gray-500">{{ $t('common.loading') }}</div>
    <div v-else-if="!photos.length" class="text-gray-500">{{ $t('galeri.empty') }}</div>
    <div v-else class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      <button
        v-for="(p, i) in photos"
        :key="p.id"
        type="button"
        class="group relative aspect-square overflow-hidden rounded-xl bg-gray-200 dark:bg-gray-700"
        @click="openLightbox(i)"
      >
        <img :src="`/api/media/${p.driveFileId}`" :alt="p.caption || ''" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" loading="lazy" />
        <div class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-3 opacity-0 group-hover:opacity-100 transition-opacity">
          <p class="text-xs text-white text-left line-clamp-2">{{ p.caption || p.albumTitle || '' }}</p>
        </div>
      </button>
    </div>

    <!-- Lightbox -->
    <div
      v-if="lightbox.open"
      class="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center p-4"
      @click.self="closeLightbox"
    >
      <button type="button" class="absolute top-5 right-5 w-11 h-11 rounded-full bg-white/10 text-white hover:bg-white/20 flex items-center justify-center" :aria-label="$t('galeri.close')" @click="closeLightbox">
        <svg class="w-5 h-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
      </button>
      <button v-if="photos.length > 1" type="button" class="absolute left-3 sm:left-6 w-11 h-11 rounded-full bg-white/10 text-white hover:bg-white/20 flex items-center justify-center" :aria-label="$t('galeri.prev')" @click.stop="prevPhoto">
        <svg class="w-5 h-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6" /></svg>
      </button>
      <figure class="max-w-5xl w-full" @click.stop>
        <img :src="`/api/media/${currentPhoto?.driveFileId}`" :alt="currentPhoto?.caption || ''" class="w-full max-h-[82vh] object-contain rounded-lg" />
        <figcaption v-if="currentPhoto?.caption || currentPhoto?.albumTitle" class="text-center text-white/90 text-sm mt-3">
          {{ currentPhoto?.caption }}
          <span v-if="currentPhoto?.albumTitle" class="block text-white/50 text-xs mt-1">{{ currentPhoto.albumTitle }}</span>
        </figcaption>
      </figure>
      <button v-if="photos.length > 1" type="button" class="absolute right-3 sm:right-6 w-11 h-11 rounded-full bg-white/10 text-white hover:bg-white/20 flex items-center justify-center" :aria-label="$t('galeri.next')" @click.stop="nextPhoto">
        <svg class="w-5 h-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6" /></svg>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const router = useRouter()

useSeoMeta({ title: 'Galeri' })

const activeAlbum = ref<number | null>(null)
const lightbox = reactive({ open: false, index: 0 })

const { data: albumData } = await useFetch<any[]>('/api/galeri/albums')
const albums = computed(() => albumData.value || [])

const { data: photoData, pending } = await useFetch<any[]>('/api/galeri', {
  query: computed(() => ({ albumId: activeAlbum.value || undefined, limit: 100 })),
  watch: [activeAlbum],
})
const photos = computed(() => photoData.value || [])

const currentPhoto = computed(() => photos.value[lightbox.index] || null)

function selectAlbum(id: number | null) {
  activeAlbum.value = id
  router.replace({ query: id ? { album: String(id) } : {} })
}

function openLightbox(i: number) {
  lightbox.index = i
  lightbox.open = true
}
function closeLightbox() {
  lightbox.open = false
}
function prevPhoto() {
  lightbox.index = (lightbox.index - 1 + photos.value.length) % photos.value.length
}
function nextPhoto() {
  lightbox.index = (lightbox.index + 1) % photos.value.length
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
})
</script>
