<template>
  <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
    <h1 class="text-3xl font-bold mb-6">{{ $t('nav.downloads') }}</h1>
    <ul class="divide-y divide-gray-200 border border-gray-200 rounded-xl overflow-hidden dark:divide-gray-700 dark:border-gray-700">
      <li v-for="i in 6" :key="i" class="flex items-center justify-between p-4 bg-white dark:bg-gray-800">
        <div>
          <p class="font-medium">Dokumen {{ i }}.pdf</p>
          <p class="text-xs text-gray-500">Kategori · 1 MB</p>
        </div>
        <a href="#" class="text-primary-600 text-sm font-medium">Unduh</a>
      </li>
    </ul>
  </div>
</template>