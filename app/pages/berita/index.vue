<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
    <h1 class="text-3xl font-bold mb-6">{{ $t('nav.news') }}</h1>
    <div v-if="pending" class="text-gray-500">{{ $t('common.loading') }}</div>
    <div v-else class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <article v-for="row in items" :key="row.id" class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden dark:bg-gray-800 dark:border-gray-700">
        <NuxtImg v-if="row.coverImageId" :src="`https://drive.google.com/thumbnail?id=${row.coverImageId}&sz=w600`" class="h-40 w-full object-cover" />
        <div v-else class="h-40 bg-gray-200 dark:bg-gray-700"></div>
        <div class="p-5">
          <span class="text-xs text-gray-500">{{ row.publishedAt }}</span>
          <h3 class="font-semibold mt-1 mb-2">{{ locale === 'en' && row.titleEn ? row.titleEn : row.titleId }}</h3>
          <p class="text-sm text-gray-600 dark:text-gray-400">{{ locale === 'en' && row.excerptEn ? row.excerptEn : row.excerptId }}</p>
          <NuxtLink :to="localePath('/berita/' + row.slug)" class="inline-block mt-3 text-primary-600 text-sm font-medium">{{ $t('common.readMore') }} →</NuxtLink>
        </div>
      </article>
    </div>
    <p v-if="!pending && !items.length" class="text-gray-500">{{ $t('common.noData') }}</p>
  </div>
</template>

<script setup lang="ts">
const { locale } = useI18n()
const localePath = useLocalePath()
const { data, pending } = await useFetch<any[]>('/api/berita')
const items = computed(() => data.value || [])
</script>