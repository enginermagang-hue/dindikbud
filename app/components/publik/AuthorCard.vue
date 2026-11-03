<template>
  <div class="rounded-[20px] border border-slate-200 bg-white p-5 flex gap-4 shadow-sm">
    <div class="w-14 h-14 rounded-full bg-gradient-to-br from-[#0F4C75] to-[#2563EB] text-white grid place-items-center font-black text-[17px] shrink-0">
      {{ initials(name) }}
    </div>
    <div class="flex-1 min-w-0">
      <div class="flex flex-wrap items-center gap-2">
        <h4 class="font-bold text-[15px] text-[#0F172A]">{{ name || 'Redaksi' }}</h4>
        <span v-if="isRedaksi" class="px-2 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-[10px] font-black tracking-wide">REDAKSI</span>
      </div>
      <p v-if="subtitle" class="text-[12px] text-slate-500 font-medium mt-0.5">{{ subtitle }}</p>
      <div class="mt-2.5 flex flex-wrap items-center gap-2">
        <NuxtLink
          :to="localePath('/berita?search=' + encodeURIComponent(name))"
          class="h-8 px-3.5 rounded-full border border-slate-200 text-[12px] font-bold text-slate-600 hover:bg-slate-50 transition inline-flex items-center"
        >
          Lihat semua artikel
        </NuxtLink>
        <span v-if="articleCount > 0" class="px-2 py-1 rounded-full bg-slate-100 text-[11px] font-bold text-slate-500">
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
