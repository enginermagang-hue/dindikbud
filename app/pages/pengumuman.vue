<template>
  <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
    <h1 class="text-3xl font-bold mb-6">{{ $t('nav.announcements') }}</h1>
    <ul class="space-y-4">
      <li v-for="i in 5" :key="i" class="p-5 bg-white rounded-xl border border-gray-200 dark:bg-gray-800 dark:border-gray-700">
        <h3 class="font-semibold">Pengumuman {{ i }}</h3>
        <p class="text-sm text-gray-500 mt-1">Tanggal publikasi</p>
        <p class="text-sm text-gray-600 dark:text-gray-400 mt-2">Isi pengumuman singkat.</p>
      </li>
    </ul>
  </div>
</template>