<template>
  <div
    v-if="items.length"
    :class="variant === 'overlap' ? 'relative z-30 -mt-14 md:-mt-[38px] px-4' : 'bg-[var(--surface)] border-y border-[var(--border)]'"
  >
    <div
      :class="variant === 'overlap'
        ? 'max-w-[1280px] mx-auto bg-[var(--surface)] rounded-2xl shadow-xl border border-[var(--border)] grid grid-cols-2 md:grid-cols-4 divide-x divide-[var(--border)] overflow-hidden'
        : 'container-page grid grid-cols-2 md:grid-cols-4 divide-x divide-[var(--border)]'"
    >
      <div v-for="(item, i) in items" :key="i" class="flex items-center gap-3 px-4 md:px-6 py-4 md:py-5">
        <div class="w-10 h-10 md:w-11 md:h-11 rounded-xl bg-brand-50 text-brand-700 grid place-items-center shrink-0">
          <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
            <path v-for="(d, j) in iconPaths(item.icon)" :key="j" :d="d" />
          </svg>
        </div>
        <div class="min-w-0">
          <div class="text-[20px] md:text-[24px] font-black leading-none text-[var(--text)] tracking-tight truncate">{{ item.value }}</div>
          <div class="text-[10px] md:text-[11px] font-semibold text-[var(--text-secondary)] mt-1.5 uppercase tracking-widest truncate">{{ item.label }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    /** overlap = kartu melayang di atas hero beranda; strip = baris statistik biasa. */
    variant?: 'strip' | 'overlap'
  }>(),
  { variant: 'strip' },
)

const { data: settingsData } = await useFetch<any>('/api/settings')
const items = computed<any[]>(() => {
  try {
    const parsed = JSON.parse(settingsData.value?.home_stats_json || '[]')
    return Array.isArray(parsed)
      ? parsed.filter((s: any) => s && (s.value || s.label)).slice(0, 4)
      : []
  } catch {
    return []
  }
})

const ICONS: Record<string, string[]> = {
  school: ['M3 21h18', 'M5 21V7l7-4 7 4v14', 'M9 21v-6h6v6'],
  students: ['M17 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2', 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z', 'M22 21v-2a4 4 0 0 0-3-3.9', 'M16 3.1a4 4 0 0 1 0 7.8'],
  teacher: ['M12 3 2 8l10 5 10-5-10-5Z', 'M6 11v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5'],
  map: ['M21 10c0 6-9 12-9 12S3 16 3 10a9 9 0 0 1 18 0Z', 'M12 10a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z'],
  building: ['M3 21h18', 'M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16', 'M9 7h1M14 7h1M9 11h1M14 11h1M9 15h1M14 15h1'],
  chart: ['M3 3v18h18', 'M7 15l4-4 3 3 5-6'],
}

function iconPaths(name?: string) {
  const key = String(name || '').toLowerCase()
  return ICONS[key] || ICONS.chart
}
</script>