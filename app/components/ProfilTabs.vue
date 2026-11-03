<template>
  <div class="max-w-[1280px] mx-auto px-4 md:px-6 -mt-7 relative z-20">
    <div class="max-w-[760px] mx-auto">
      <div class="bg-white rounded-full p-1.5 shadow-[0_12px_40px_rgba(15,76,117,0.12)] border border-slate-100 flex items-center gap-1 overflow-x-auto scrollbar-none">
        <NuxtLink
          v-for="tab in tabs"
          :key="tab.id"
          :to="tab.path"
          class="shrink-0 px-5 h-9 rounded-full text-[13.5px] font-semibold transition-all inline-flex items-center"
          :class="tab.id === active ? 'bg-[#0F4C75] text-white shadow-md' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'"
        >
          {{ tab.label }}
        </NuxtLink>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  active: string
}>()

const localePath = useLocalePath()

const tabs = [
  { id: 'visi', label: 'Visi & Misi', path: localePath('/visi-misi') },
  { id: 'sejarah', label: 'Sejarah', path: localePath('/sejarah') },
  { id: 'struktur', label: 'Struktur Organisasi', path: localePath('/struktur-organisasi') },
  { id: 'tupoksi', label: 'Tupoksi', path: localePath('/tugas-fungsi') },
  { id: 'pimpinan', label: 'Pimpinan', path: localePath('/profil-pimpinan') },
]
</script>