<template>
  <div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
    <h1 class="text-3xl font-bold mb-6">{{ $t('nav.faq') }}</h1>
    <div class="space-y-3">
      <div v-for="i in 5" :key="i" class="border border-gray-200 rounded-xl dark:border-gray-700">
        <button class="w-full text-left px-5 py-4 font-medium flex justify-between items-center" data-hs-collapse="#faq-{{ i }}">
          Pertanyaan {{ i }}?
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" /></svg>
        </button>
        <div :id="'faq-' + i" class="hs-collapse hidden px-5 pb-4 text-sm text-gray-600 dark:text-gray-400">
          Jawaban untuk pertanyaan {{ i }}.
        </div>
      </div>
    </div>
  </div>
</template>