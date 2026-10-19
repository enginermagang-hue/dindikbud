<template>
  <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
    <h1 class="text-3xl font-bold mb-6">{{ $t('nav.agenda') }}</h1>
    <ul class="space-y-4">
      <li v-for="i in 5" :key="i" class="p-5 bg-white rounded-xl border border-gray-200 dark:bg-gray-800 dark:border-gray-700">
        <div class="flex items-start gap-4">
          <div class="w-16 h-16 rounded-lg bg-primary-100 text-primary-700 flex flex-col items-center justify-center font-bold shrink-0">
            <span class="text-xs">Okt</span>
            <span class="text-xl">{{ 12 + i }}</span>
          </div>
          <div>
            <h3 class="font-semibold">Judul Kegiatan {{ i }}</h3>
            <p class="text-sm text-gray-500">08:00 - 12:00 · Lokasi</p>
            <p class="text-sm text-gray-600 dark:text-gray-400 mt-2">Deskripsi kegiatan.</p>
          </div>
        </div>
      </li>
    </ul>
  </div>
</template>