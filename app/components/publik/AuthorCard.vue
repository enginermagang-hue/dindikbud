<template>
  <div class="rounded-[20px] border border-[var(--border)] bg-[var(--surface)] p-5 flex gap-4 shadow-sm">
    <div class="w-14 h-14 rounded-full bg-gradient-to-br from-[#0F4C75] to-[#2563EB] text-white grid place-items-center font-black text-[17px] shrink-0">
      {{ initials(name) }}
    </div>
    <div class="flex-1 min-w-0">
      <div class="flex flex-wrap items-center gap-2">
        <h4 class="font-bold text-[15px] text-[var(--text)]">{{ name || 'Redaksi' }}</h4>
        <span v-if="isRedaksi" class="px-2 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-[10px] font-black tracking-wide">REDAKSI</span>
      </div>
      <p v-if="subtitle" class="text-[12px] text-[var(--text-secondary)] font-medium mt-0.5">{{ subtitle }}</p>
      <div class="mt-2.5 flex flex-wrap items-center gap-2">
        <NuxtLink
          :to="localePath('/berita?search=' + encodeURIComponent(name))"
          class="h-8 px-3.5 rounded-full border border-[var(--border)] text-[12px] font-bold text-[var(--text-secondary)] hover:bg-[var(--surface-2)] transition inline-flex items-center"
        >
          Lihat semua artikel
        </NuxtLink>
        <span v-if="articleCount > 0" class="px-2 py-1 rounded-full bg-[var(--surface-2)] text-[11px] font-bold text-[var(--text-secondary)]">
          {{ articleCount }} artikel
        </span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{
  name?: string
  jabatan?: string | null
  bidang?: string | null
  isRedaksi?: boolean
  articleCount?: number
}>(), {
  name: 'Redaksi',
  jabatan: null,
  bidang: null,
  isRedaksi: false,
  articleCount: 0,
})

const localePath = useLocalePath()

const subtitle = computed(() =>
  [props.jabatan, props.bidang].filter(Boolean).join(' • '),
)

function initials(name: string) {
  if (!name) return 'RD'
  return name.split(/\s+/).map((w) => w.charAt(0)).slice(0, 2).join('').toUpperCase()
}
</script>
