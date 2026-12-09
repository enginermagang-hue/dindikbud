<template>
  <div class="container-page -mt-7 relative z-20">
    <div class="max-w-[760px] mx-auto">
      <div class="bg-[var(--surface)] rounded-full p-1.5 shadow-[0_12px_40px_rgba(15,76,117,0.12)] border border-[var(--border)] flex items-center gap-1 overflow-x-auto scrollbar-none">
        <NuxtLink
          v-for="tab in tabs"
          :key="tab.id"
          :to="tab.path"
          class="shrink-0 px-5 h-9 rounded-full text-[13.5px] font-semibold transition-all inline-flex items-center"
          :class="tab.id === active ? 'bg-[#0F4C75] text-white shadow-md' : 'text-[var(--text-secondary)] hover:text-[var(--text)] hover:bg-[var(--surface-2)]'"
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

const { t } = useI18n()
const localePath = useLocalePath()

// computed agar label dan path ikut berubah saat bahasa diganti.
const tabs = computed(() => [
  { id: 'visi', label: t('nav.visiMisi'), path: localePath('/visi-misi') },
  { id: 'sejarah', label: t('nav.history'), path: localePath('/sejarah') },
  { id: 'struktur', label: t('nav.structure'), path: localePath('/struktur-organisasi') },
  { id: 'tupoksi', label: t('profil.tabs.tugas'), path: localePath('/tugas-fungsi') },
  { id: 'pimpinan', label: t('profil.tabs.pimpinan'), path: localePath('/profil-pimpinan') },
])
</script>