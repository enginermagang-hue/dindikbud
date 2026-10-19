<template>
  <article class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
    <NuxtLink :to="localePath('/berita')" class="text-primary-600 text-sm mb-4 inline-block">← Kembali</NuxtLink>
    <div v-if="pending" class="text-gray-500">{{ $t('common.loading') }}</div>
    <div v-else-if="item">
      <h1 class="text-3xl font-bold mb-2">{{ locale === 'en' && item.titleEn ? item.titleEn : item.titleId }}</h1>
      <p class="text-sm text-gray-500 mb-6">{{ item.publishedAt }} · {{ item.authorName }}</p>
      <NuxtImg v-if="item.coverImageId" :src="`https://drive.google.com/thumbnail?id=${item.coverImageId}&sz=w1200`" class="w-full rounded-xl mb-6" />
      <div class="prose dark:prose-invert max-w-none" v-html="locale === 'en' && item.contentEn ? item.contentEn : item.contentId"></div>
    </div>
    <p v-else class="text-gray-500">{{ $t('common.noData') }}</p>
  </article>
</template>

<script setup lang="ts">
const route = useRoute()
const { locale } = useI18n()
const localePath = useLocalePath()
const { data: item, pending } = await useFetch<any>(() => `/api/berita/${route.params.slug}`)
</script>