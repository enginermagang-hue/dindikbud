<template>
  <article class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
    <NuxtLink :to="localePath('/pengumuman')" class="text-primary-600 text-sm mb-4 inline-block">← Kembali</NuxtLink>
    <div v-if="pending" class="text-gray-500">{{ $t('common.loading') }}</div>
    <div v-else-if="item">
      <h1 class="text-3xl font-bold mb-2">{{ item.title }}</h1>
      <p class="text-sm text-gray-500 mb-6">{{ item.publishedAt || item.createdAt }}</p>
      <div class="prose-content" v-html="item.content"></div>
    </div>
    <p v-else class="text-gray-500">{{ $t('common.noData') }}</p>
  </article>
</template>

<script setup lang="ts">
const route = useRoute()
const localePath = useLocalePath()
const { data: item, pending } = await useFetch<any>(() => `/api/pengumuman/${route.params.id}`)
</script>
