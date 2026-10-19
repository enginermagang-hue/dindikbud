<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
    <h1 class="text-3xl font-bold mb-6">{{ $t('nav.gallery') }}</h1>
    <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
      <div v-for="i in 8" :key="i" class="aspect-square bg-gray-200 rounded-xl dark:bg-gray-700"></div>
    </div>
  </div>
</template>