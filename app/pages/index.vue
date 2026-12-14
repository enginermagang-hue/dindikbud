<template>
  <div class="pb-12">
    <HomeHero />
    <PublikStatStrip variant="overlap" />
    <HomeNews />
    <HomeAnnouncementAgenda />
    <HomeServices v-if="isEnabled('layanan')" />
    <HomeWelcome />
    <HomeGallery />

    <section v-if="showSocial" class="container-page mt-12 md:mt-16">
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
        <div>
          <h2 class="font-display text-[26px] md:text-[28px] font-black tracking-tight text-[var(--text)]">{{ $t('home.socialMedia') }}</h2>
          <p class="text-[13px] text-[var(--text-secondary)] mt-1">Ikuti kami di Instagram dan YouTube.</p>
        </div>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 items-stretch">
        <HomeInstagram />
        <HomeYouTube />
        <HomeFacebook />
      </div>
    </section>

    <HomePartners />
  </div>
</template>

<script setup lang="ts">
const { isEnabled } = useModules()
const { data: settingsData } = await useFetch<any>('/api/settings')
const showSocial = computed(() => {
  const s = settingsData.value || {}
  return (s.ig_enabled ?? 'true') !== 'false' || (s.yt_enabled ?? 'true') !== 'false' || (s.fb_enabled ?? 'false') !== 'false'
})

useSeoMeta({
  title: 'Beranda',
  description: 'Portal resmi Dinas Pendidikan dan Kebudayaan Provinsi Nusa Tenggara Timur. Informasi pendidikan, kebudayaan, layanan publik, berita, agenda, dan galeri.',
})
</script>
