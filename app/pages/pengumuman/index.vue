<template>
  <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
    <h1 class="text-3xl font-bold mb-6">{{ $t('nav.announcements') }}</h1>
    <div v-if="pending" class="text-gray-500">{{ $t('common.loading') }}</div>
    <ul v-else class="space-y-4">
      <li v-for="row in items" :key="row.id" class="p-5 bg-white rounded-xl border border-gray-200 dark:bg-gray-800 dark:border-gray-700">
        <NuxtLink :to="localePath('/pengumuman/' + row.id)" class="block">
          <div class="flex flex-wrap items-center gap-2 mb-1">
            <span v-if="row.prioritas !== 'BIASA'" class="text-[10px] font-bold px-2 py-0.5 rounded-full border" :class="row.prioritas === 'MENDESAK' ? 'bg-red-50 text-red-700 border-red-200 dark:bg-red-500/10 dark:text-red-400' : 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400'">{{ row.prioritas }}</span>
            <span v-if="row.jenis" class="text-[10px] px-2 py-0.5 rounded-full bg-primary-50 text-primary-700 border border-primary-100 dark:bg-primary-500/10 dark:text-primary-400">{{ row.jenis }}</span>
          </div>
          <h3 class="font-semibold">{{ row.title }}</h3>
          <p class="text-sm text-gray-500 mt-1">{{ formatDate(row.publishedAt || row.createdAt) }}</p>
          <p class="text-sm text-gray-600 dark:text-gray-400 mt-2">{{ row.excerpt }}</p>
        </NuxtLink>
      </li>
    </ul>
    <p v-if="!pending && !items.length" class="text-gray-500">{{ $t('common.noData') }}</p>
  </div>
</template>

<script setup lang="ts">
const localePath = useLocalePath()
const { data, pending } = await useFetch<any[]>('/api/pengumuman?status=Aktif&limit=50')
const items = computed(() => data.value || [])
function formatDate(input: any) {
  if (!input) return ''
  const d = new Date(input)
  if (Number.isNaN(d.getTime())) return input
  return d.toLocaleString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })
}
</script>
