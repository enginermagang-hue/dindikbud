<template>
  <div>
    <h1 class="text-2xl font-bold mb-6">Dashboard</h1>
    <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
      <div v-for="c in cards" :key="c.label" class="bg-white rounded-xl p-5 border border-gray-200 dark:bg-gray-800 dark:border-gray-700">
        <p class="text-sm text-gray-500">{{ c.label }}</p>
        <p class="text-2xl font-bold mt-1">{{ c.value }}</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'auth' })
const cards = [
  { label: 'Berita', value: 0 },
  { label: 'Pengumuman', value: 0 },
  { label: 'Layanan', value: 0 },
  { label: 'Pengaduan Baru', value: 0 },
]
</script>