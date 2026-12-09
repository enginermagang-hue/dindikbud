<template>
  <section v-if="partners.length" class="container-page mt-12 md:mt-16 mb-12">
    <div class="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)]/60 px-5 py-6">
      <div class="text-center text-[10.5px] font-bold tracking-[0.22em] text-[var(--text-muted)] uppercase mb-5">{{ $t('home.partnersTitle') }}</div>
      <div class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4 items-center">
        <component
          v-for="(p, i) in partners"
          :is="p.url ? 'a' : 'div'"
          :key="i"
          :href="p.url || undefined"
          :target="p.url ? '_blank' : undefined"
          rel="noopener"
          class="h-14 flex items-center justify-center grayscale opacity-60 hover:grayscale-0 hover:opacity-100 transition"
        >
          <img v-if="p.logo_url" :src="resolveLogo(p.logo_url)" :alt="p.name || 'Mitra'" class="max-h-10 max-w-full object-contain" loading="lazy" />
          <span v-else class="text-[12.5px] font-bold text-[var(--text-secondary)] text-center leading-tight">{{ p.name }}</span>
        </component>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
const { data: settingsData } = await useFetch<any>('/api/settings')
const partners = computed<any[]>(() => {
  try {
    const parsed = JSON.parse(settingsData.value?.home_mitra_json || '[]')
    return Array.isArray(parsed) ? parsed.filter((p: any) => p && (p.name || p.logo_url)).slice(0, 8) : []
  } catch {
    return []
  }
})

function resolveLogo(raw: string) {
  if (!raw) return ''
  return /^\d+$/.test(raw) ? `/api/media/${raw}` : raw
}
</script>
