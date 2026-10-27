<template>
  <article class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
    <NuxtLink :to="localePath('/berita')" class="text-primary-600 text-sm mb-4 inline-block">← Kembali</NuxtLink>
    <div v-if="pending" class="text-gray-500">{{ $t('common.loading') }}</div>
    <div v-else-if="item">
      <h1 class="text-3xl font-bold mb-2">{{ item.title }}</h1>
      <p class="text-sm text-gray-500 mb-6">{{ item.publishedAt }} · {{ item.authorName }}</p>
      <img v-if="item.coverImageId" :src="`/api/media/${item.coverImageId}`" alt="" class="w-full rounded-xl mb-6" />
      <div class="prose-content max-w-none" v-html="item.content"></div>

      <!-- Lampiran dokumen -->
      <section v-if="item.attachments && item.attachments.length" class="mt-8 pt-6 border-t border-gray-200 dark:border-neutral-800">
        <h2 class="text-lg font-semibold mb-3 flex items-center gap-2">
          <svg class="w-5 h-5 text-gray-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
          </svg>
          Lampiran
        </h2>
        <ul class="space-y-2">
          <li v-for="a in item.attachments" :key="a.id || a.fileId">
            <a
              :href="`/api/media/${a.fileId}?download=1`"
              target="_blank"
              rel="noopener"
              class="flex items-center gap-3 p-3 rounded-xl border border-gray-200 dark:border-neutral-800 hover:bg-gray-50 dark:hover:bg-neutral-800 transition"
            >
              <span class="shrink-0 w-9 h-9 flex items-center justify-center rounded-lg bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400">
                <svg class="w-5 h-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="16" x2="8" y1="13" y2="13" />
                  <line x1="16" x2="8" y1="17" y2="17" />
                </svg>
              </span>
              <span class="min-w-0 flex-1">
                <span class="block text-sm font-medium truncate">{{ a.name || 'Dokumen' }}</span>
                <span v-if="a.size" class="block text-xs text-gray-500">{{ formatSize(a.size) }}</span>
              </span>
              <span class="shrink-0 text-xs font-medium text-primary-600 flex items-center gap-1">
                Unduh
                <svg class="w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="17 8 12 3 7 8" />
                  <line x1="12" x2="12" y1="3" y2="15" />
                </svg>
              </span>
            </a>
          </li>
        </ul>
      </section>
      <!-- Galeri foto kegiatan -->
      <section v-if="item.gallery && item.gallery.length" class="mt-8 pt-6 border-t border-gray-200 dark:border-neutral-800">
        <h2 class="text-lg font-semibold mb-3 flex items-center gap-2">
          <svg class="w-5 h-5 text-gray-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
            <circle cx="9" cy="9" r="2" />
            <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
          </svg>
          Galeri Kegiatan
        </h2>
        <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <a
            v-for="g in item.gallery"
            :key="g.id || g.fileId"
            :href="`/api/media/${g.fileId}`"
            target="_blank"
            rel="noopener"
            class="block overflow-hidden rounded-xl border border-gray-200 dark:border-neutral-800 hover:opacity-90 transition"
          >
            <img :src="`/api/media/${g.fileId}`" :alt="g.name || 'Foto kegiatan'" class="w-full h-36 sm:h-44 object-cover" loading="lazy" />
          </a>
        </div>
       </section>
    </div>

    <!-- Komentar -->
    <BeritaKomentar
      v-if="item"
      :berita-id="item.id"
      :allow-comments="item.allowComments"
      :slug="route.params.slug as string"
    />
    <p v-else class="text-gray-500">{{ $t('common.noData') }}</p>
  </article>
</template>

<script setup lang="ts">
const route = useRoute()
const localePath = useLocalePath()
const { data: item, pending } = await useFetch<any>(() => `/api/berita/${route.params.slug}`)

function formatSize(bytes: number) {
  if (!bytes) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1048576).toFixed(1)} MB`
}
</script>