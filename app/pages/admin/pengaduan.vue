<template>
  <div>
    <h1 class="text-2xl font-bold mb-6">Pengaduan Masyarakat</h1>
    <div class="space-y-3">
      <div v-for="row in items" :key="row.id" class="bg-white p-5 rounded-xl border border-gray-200 dark:bg-gray-800 dark:border-gray-700">
        <div class="flex items-center justify-between">
          <div>
            <p class="font-semibold">{{ row.subject }} <span class="text-xs text-gray-500">({{ row.ticketNo }})</span></p>
            <p class="text-sm text-gray-600 dark:text-gray-400">{{ row.name }} · {{ row.email }}</p>
          </div>
          <span class="text-xs px-2 py-1 rounded-full bg-gray-100 dark:bg-gray-700">{{ row.status }}</span>
        </div>
        <p class="text-sm mt-2">{{ row.message }}</p>
      </div>
      <p v-if="!items.length" class="text-gray-500">{{ $t('common.noData') }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'auth' })
const { data } = await useFetch<any[]>('/api/pengaduan')
const items = computed(() => data.value || [])
</script>