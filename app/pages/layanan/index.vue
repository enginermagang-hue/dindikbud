<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
    <div class="max-w-2xl">
      <h1 class="text-3xl font-bold mb-2">{{ $t('nav.services') }}</h1>
      <p class="text-gray-600 dark:text-gray-400 mb-6">{{ $t('layanan.subtitle') }}</p>
    </div>

    <div class="mb-8 max-w-md">
      <div class="relative">
        <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>
        <input
          v-model="search"
          type="text"
          :placeholder="$t('layanan.searchPlaceholder')"
          class="w-full h-10 pl-9 pr-3 rounded-xl border border-gray-200 bg-white text-sm dark:bg-gray-800 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition"
        />
      </div>
    </div>

    <div v-if="pending" class="text-gray-500">{{ $t('common.loading') }}</div>
    <div v-else-if="items.length" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <NuxtLink
        v-for="row in items"
        :key="row.id"
        :to="localePath('/layanan/' + row.slug)"
        class="group block p-6 bg-white rounded-xl border border-gray-200 hover:shadow-md hover:-translate-y-0.5 transition dark:bg-gray-800 dark:border-gray-700"
      >
        <div class="w-12 h-12 rounded-lg bg-primary-100 text-primary-600 flex items-center justify-center mb-4 overflow-hidden dark:bg-primary-500/10 dark:text-primary-400">
          <img v-if="row.iconImageId" :src="`/api/media/${row.iconImageId}`" alt="" class="w-full h-full object-cover" />
          <LayananIcon v-else :name="row.icon" class="w-6 h-6" />
        </div>
        <h3 class="font-semibold mb-1 group-hover:text-primary-600 transition-colors">{{ row.title }}</h3>
        <p class="text-sm text-gray-600 dark:text-gray-400 line-clamp-3">{{ row.description || '' }}</p>
        <div class="mt-4 flex flex-wrap gap-2 text-[11px]">
          <span v-if="row.serviceTime" class="px-2 py-1 rounded-md bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300">{{ row.serviceTime }}</span>
          <span v-if="row.cost" class="px-2 py-1 rounded-md bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300">{{ row.cost }}</span>
        </div>
      </NuxtLink>
    </div>
    <p v-else-if="!pending" class="text-gray-500">{{ search ? $t('layanan.noResult') : $t('layanan.empty') }}</p>
  </div>
</template>

<script setup lang="ts">
const localePath = useLocalePath()
const { t, locale } = useI18n()
const { data, pending } = await useFetch<any[]>('/api/layanan')
const all = computed(() => data.value || [])

const search = ref('')
const items = computed(() => {
  const q = search.value.trim().toLowerCase()
  if (!q) return all.value
  return all.value.filter((r: any) =>
    [r?.title, r?.description].some((v) => String(v ?? '').toLowerCase().includes(q)),
  )
})

useSeoMeta({
  title: () => `${t('nav.services')} — ${t('site.name')}`,
  description: () => t('layanan.subtitle'),
  ogLocale: () => (locale.value === 'id' ? 'id_ID' : 'en_US'),
})
</script>
