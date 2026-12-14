<template>
  <div>
    <!-- Hero -->
    <PublikPageHero
      :title="$t('sitemap.title')"
      :subtitle="$t('sitemap.subtitle')"
      :crumbs="[{ label: $t('nav.home'), to: '/' }, { label: $t('sitemap.title') }]"
      height="compact"
    />

    <div class="container-page py-10 md:py-14 grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
      <div v-for="group in groups" :key="group.title">
        <h2 class="font-display text-[16px] font-black text-[var(--text)] mb-3">{{ group.title }}</h2>
        <ul v-if="group.links.length" class="space-y-2 text-[13.5px] text-[var(--text-secondary)]">
          <li v-for="link in group.links" :key="link.to + link.label">
            <NuxtLink :to="localePath(link.to)" class="hover:text-brand-700 hover:translate-x-0.5 inline-block transition">
              {{ link.label }}
            </NuxtLink>
          </li>
        </ul>
        <p v-else class="text-[13px] text-[var(--text-muted)]">{{ $t('common.noData') }}</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const localePath = useLocalePath()
const { t } = useI18n()
const { isEnabled } = useModules()

useHead(() => ({ title: `${t('sitemap.title')} - Disdikbud NTT` }))

const groups = computed(() => [
  {
    title: t('sitemap.profil'),
    links: [
      { to: '/visi-misi', label: t('sitemap.visiMisi') },
      { to: '/sejarah', label: t('sitemap.sejarah') },
      { to: '/struktur-organisasi', label: t('sitemap.struktur') },
      { to: '/tugas-fungsi', label: t('sitemap.tugasFungsi') },
    ],
  },
  {
    title: t('sitemap.informasi'),
    links: [
      { to: '/berita', label: t('sitemap.berita') },
      { to: '/pengumuman', label: t('sitemap.pengumuman'), module: 'pengumuman' as const },
      { to: '/agenda', label: t('sitemap.agenda'), module: 'agenda' as const },
      { to: '/galeri', label: t('sitemap.galeri') },
      { to: '/unduhan', label: t('sitemap.unduhan'), module: 'unduhan' as const },
    ].filter((link) => !link.module || isEnabled(link.module)),
  },
  {
    title: t('sitemap.layanan'),
    links: [
      { to: '/layanan', label: t('sitemap.layananPublik'), module: 'layanan' as const },
      { to: '/ppid', label: t('sitemap.ppid') },
      { to: '/faq', label: t('sitemap.faq') },
      { to: '/kontak', label: t('sitemap.kontak') },
      { to: '/kebijakan-privasi', label: t('sitemap.privasi') },
    ].filter((link) => !link.module || isEnabled(link.module)),
  },
])
</script>
