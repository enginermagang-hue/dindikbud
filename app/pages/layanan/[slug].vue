<template>
  <div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
    <NuxtLink :to="localePath('/layanan')" class="text-primary-600 text-sm mb-4 inline-block">← Kembali</NuxtLink>
    <h1 class="text-3xl font-bold mb-4">Layanan</h1>
    <p class="text-gray-600 dark:text-gray-400">Detail layanan, persyaratan, dan prosedur.</p>
  </div>
</template>

<script setup lang="ts">
const localePath = useLocalePath()
</script>