<template>
  <div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
    <h1 class="text-3xl font-bold mb-6">{{ $t('nav.faq') }}</h1>
    <div v-if="pending" class="text-gray-500">{{ $t('common.loading') }}</div>
    <div v-else class="space-y-3">
      <div v-for="(row, idx) in items" :key="row.id" class="border border-gray-200 rounded-xl overflow-hidden dark:border-gray-700">
        <button class="w-full text-left px-5 py-4 font-medium flex justify-between items-center gap-4 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors" @click="toggle(idx)">
          <span>{{ row.question }}</span>
          <svg class="w-5 h-5 shrink-0 transition-transform" :class="openIndex === idx ? 'rotate-180' : ''" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" /></svg>
        </button>
        <div v-show="openIndex === idx" class="px-5 pb-4 text-sm text-gray-600 dark:text-gray-400 whitespace-pre-wrap">{{ row.answer }}</div>
      </div>
      <p v-if="!pending && !items.length" class="text-gray-500">{{ $t('common.noData') }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
const { data, pending } = await useFetch<any[]>('/api/faq')
const items = computed(() => data.value || [])
const openIndex = ref<number | null>(null)
function toggle(idx: number) {
  openIndex.value = openIndex.value === idx ? null : idx
}
</script>
