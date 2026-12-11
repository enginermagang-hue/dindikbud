<template>
  <nav aria-label="Breadcrumb" class="min-w-0">
    <ol class="flex items-center gap-1.5 text-[12.5px] min-w-0">
      <li v-for="(crumb, index) in visibleCrumbs" :key="`${crumb.label}-${index}`" class="flex items-center gap-1.5 min-w-0">
        <svg
          v-if="index > 0"
          class="w-3.5 h-3.5 shrink-0 text-[var(--text-muted)]"
          xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
        >
          <path d="m9 18 6-6-6-6" />
        </svg>
        <NuxtLink
          v-if="crumb.to"
          :to="crumb.to"
          class="truncate text-[var(--text-muted)] hover:text-[var(--text)] transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50"
        >{{ crumb.label }}</NuxtLink>
        <span
          v-else
          class="truncate font-semibold text-[var(--text)]"
          aria-current="page"
        >{{ crumb.label }}</span>
      </li>
    </ol>
  </nav>
</template>

<script setup lang="ts">
import type { Crumb } from '~/composables/useAdminNav'

const props = defineProps<{
  crumbs: Crumb[]
}>()

const isMobile = ref(false)

if (import.meta.client) {
  const mq = window.matchMedia('(max-width: 767px)')
  isMobile.value = mq.matches
  mq.addEventListener('change', (e) => {
    isMobile.value = e.matches
  })
}

// Di layar sempit hanya tampilkan dua segmen terakhir agar tidak meluber.
const visibleCrumbs = computed(() => {
  const list = props.crumbs
  if (!isMobile.value || list.length <= 2) return list
  return list.slice(-2)
})
</script>
