<template>
  <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
    <h1 class="text-3xl font-bold mb-6">{{ $t('nav.announcements') }}</h1>
    <div v-if="pending" class="text-gray-500">{{ $t('common.loading') }}</div>
    <ul v-else class="space-y-4">
      <li v-for="row in items" :key="row.id" class="p-5 bg-white rounded-xl border border-gray-200 dark:bg-gray-800 dark:border-gray-700">
        <NuxtLink :to="localePath('/pengumuman/' + row.id)" class="block">
          <h3 class="font-semibold">{{ row.title }}</h3>
          <p class="text-sm text-gray-500 mt-1">{{ row.publishedAt || row.createdAt }}</p>
          <p class="text-sm text-gray-600 dark:text-gray-400 mt-2">{{ row.excerpt }}</p>
        </NuxtLink>
      </li>
    </ul>
    <p v-if="!pending && !items.length" class="text-gray-500">{{ $t('common.noData') }}</p>
  </div>
</template>

<script setup lang="ts">
const localePath = useLocalePath()
const { data, pending } = await useFetch<any[]>('/api/pengumuman')
const items = computed(() => data.value || [])
</script>
