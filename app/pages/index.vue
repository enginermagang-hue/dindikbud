<template>
  <section>
    <!-- Hero -->
    <div class="bg-gradient-to-r from-primary-600 to-primary-800 text-white">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <h1 class="text-4xl md:text-5xl font-bold mb-4">{{ $t('home.heroTitle') }}</h1>
        <p class="text-lg md:text-xl opacity-90 mb-8">{{ $t('home.heroSubtitle') }}</p>
        <NuxtLink :to="localePath('/profil')" class="inline-block bg-white text-primary-700 font-semibold px-6 py-3 rounded-lg hover:bg-gray-100">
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
            <div class="grid grid-cols-3 gap-2">
              <a v-for="it in (igData?.items || []).slice(0,6)" :key="it.id" :href="it.permalink" target="_blank" rel="noopener">
                <img :src="it.mediaUrl" class="aspect-square object-cover rounded" loading="lazy" />
              </a>
            </div>
            <p v-if="!(igData?.items?.length)" class="text-sm text-gray-500">Feed Instagram akan tampil di sini.</p>
          </div>
          <div class="p-5 bg-white rounded-xl border border-gray-200 dark:bg-gray-800 dark:border-gray-700">
            <h3 class="font-semibold mb-3">YouTube</h3>
            <div class="space-y-2">
              <a v-for="it in (ytData?.items || []).slice(0,4)" :key="it.id" :href="it.url" target="_blank" rel="noopener" class="flex gap-2 items-center">
                <img :src="it.thumbnail" class="w-20 h-12 object-cover rounded" loading="lazy" />
                <span class="text-xs line-clamp-2">{{ it.title }}</span>
              </a>
            </div>
            <p v-if="!(ytData?.items?.length)" class="text-sm text-gray-500">Video YouTube akan tampil di sini.</p>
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
const { data: ytData } = await useFetch<any>('/api/social/youtube')
const { data: fbData } = await useFetch<any>('/api/social/facebook')
</script>
