<template>
  <div class="min-h-screen bg-[#F8FAFC]">
    <!-- Hero -->
    <section class="relative overflow-hidden bg-gradient-to-br from-[#0F4C75] via-[#144d7a] to-[#1E3A8A]">
      <div class="absolute inset-0 tenun-pattern"></div>
      <div class="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,rgba(37,99,235,0.35),transparent_60%)]"></div>
      <div class="absolute -right-24 -bottom-24 w-[520px] h-[520px] rounded-full bg-white/[0.06]"></div>
      <div class="absolute -left-20 -top-12 w-72 h-72 rounded-full border border-white/10"></div>

      <div class="relative max-w-[1160px] mx-auto px-4 md:px-6 pt-7 pb-8">
        <div class="flex items-center gap-2 text-[12px] font-medium text-blue-200/90">
          <NuxtLink :to="localePath('/')" class="hover:text-white">Beranda</NuxtLink>
          <span class="opacity-50">/</span>
          <span class="text-white">{{ $t('nav.faq') }}</span>
        </div>
        <h1 class="mt-3 font-display font-black text-white text-[28px] md:text-[38px] leading-[1.1] tracking-tight max-w-[620px]">{{ $t('nav.faq') }}</h1>
        <p class="mt-3 max-w-[620px] text-[13.5px] md:text-[14.5px] leading-6 text-blue-100/90 font-medium">
          {{ items.length }} pertanyaan yang sering diajukan seputar layanan Disdikbud NTT.
        </p>
      </div>
    </section>

    <div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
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
  </div>
</template>

<script setup lang="ts">
const localePath = useLocalePath()
const { data, pending } = await useFetch<any[]>('/api/faq')
const items = computed(() => data.value || [])
const openIndex = ref<number | null>(null)
function toggle(idx: number) {
  openIndex.value = openIndex.value === idx ? null : idx
}
</script>
