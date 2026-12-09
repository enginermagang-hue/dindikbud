<template>
  <nav
    v-if="totalPages > 1"
    class="flex items-center justify-center gap-1.5"
    :aria-label="`${$t('common.prev')} / ${$t('common.next')}: ${page}/${totalPages}`"
  >
    <button
      type="button"
      :disabled="page <= 1"
      class="h-11 w-11 grid place-items-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--text-muted)] disabled:opacity-40 disabled:cursor-not-allowed transition"
      :aria-label="$t('common.prev')"
      @click="emit('change', page - 1)"
    >
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="m15 18-6-6 6-6"/></svg>
    </button>

    <button
      v-for="p in numbers"
      :key="p"
      type="button"
      :aria-current="p === page ? 'page' : undefined"
      class="h-11 min-w-[44px] px-3 rounded-xl text-[13px] font-bold transition"
      :class="p === page ? 'bg-brand-700 text-white shadow-sm' : 'border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--text-muted)]'"
      @click="emit('change', p)"
    >
      {{ p }}
    </button>

    <button
      type="button"
      :disabled="page >= totalPages"
      class="h-11 w-11 grid place-items-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--text-muted)] disabled:opacity-40 disabled:cursor-not-allowed transition"
      :aria-label="$t('common.next')"
      @click="emit('change', page + 1)"
    >
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="m9 18 6-6-6-6"/></svg>
    </button>
  </nav>
</template>

<script setup lang="ts">
defineProps<{
  page: number
  totalPages: number
  numbers: number[]
}>()

const emit = defineEmits<{ (e: 'change', page: number): void }>()
</script>
