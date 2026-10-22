<template>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path v-for="(d, i) in icon.paths" :key="i" :d="d" />
  </svg>
</template>

<script setup lang="ts">
import { getLayananIcon } from '#shared/utils/layanan-icons'

const props = defineProps<{ name?: string | null }>()
const icon = computed(() => getLayananIcon(props.name))
</script>
