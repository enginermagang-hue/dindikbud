<template>
  <div class="grid gap-4" :class="gridClass">
    <slot />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  /** Jumlah kolom pada layar lebar. */
  columns?: 1 | 2 | 3 | 4
}>(), {
  columns: 2,
})

const gridClass = computed(() => {
  if (props.columns === 1) return 'grid-cols-1'
  if (props.columns === 3) return 'grid-cols-1 md:grid-cols-3'
  if (props.columns === 4) return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
  return 'grid-cols-1 md:grid-cols-2'
})
</script>
