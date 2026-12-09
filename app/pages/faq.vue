<template>
  <div class="min-h-screen bg-[var(--bg)]">
    <!-- Hero -->
    <PublikPageHero
      :title="$t('nav.faq')"
      :crumbs="[{ label: 'Beranda', to: '/' }, { label: $t('nav.faq') }]"
      height="compact"
    >
      <template #subtitle>
        <p class="mt-3 text-[13.5px] md:text-[14.5px] leading-6 text-blue-100/90 font-medium">
          {{ items.length }} pertanyaan yang sering diajukan seputar layanan Disdikbud NTT.
        </p>
      </template>
    </PublikPageHero>

    <div class="container-page py-8">
      <div class="max-w-3xl mx-auto">
        <div v-if="pending" class="text-[var(--text-secondary)]">{{ $t('common.loading') }}</div>
        <div v-else class="space-y-3">
          <div v-for="(row, idx) in items" :key="row.id" class="bg-[var(--surface)] border border-[var(--border)] rounded-xl overflow-hidden">
            <button
              type="button"
              class="w-full text-left px-5 py-4 font-medium flex justify-between items-center gap-4 hover:bg-[var(--surface-2)] transition-colors"
              :aria-expanded="openIndex === idx"
              :aria-controls="`faq-answer-${row.id}`"
              @click="toggle(idx)"
            >
              <span>{{ row.question }}</span>
              <svg class="w-5 h-5 shrink-0 transition-transform" :class="openIndex === idx ? 'rotate-180' : ''" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" /></svg>
            </button>
            <div v-show="openIndex === idx" :id="`faq-answer-${row.id}`" class="px-5 pb-4 text-sm text-[var(--text-secondary)] whitespace-pre-wrap">{{ row.answer }}</div>
          </div>
          <p v-if="!pending && !items.length" class="text-[var(--text-secondary)]">{{ $t('common.noData') }}</p>
        </div>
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