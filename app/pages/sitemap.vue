<template>
  <div>
    <!-- Hero -->
    <section class="relative overflow-hidden bg-gradient-to-br from-[#0F4C75] via-[#144d7a] to-[#1E3A8A]">
      <div class="absolute inset-0 tenun-pattern"></div>
      <div class="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,rgba(37,99,235,0.35),transparent_60%)]"></div>
      <div class="absolute -right-24 -bottom-24 w-[520px] h-[520px] rounded-full bg-white/[0.06]"></div>
      <div class="absolute -left-20 -top-12 w-72 h-72 rounded-full border border-white/10"></div>

      <div class="relative max-w-[1160px] mx-auto px-4 md:px-6 pt-7 pb-8">
        <div class="flex items-center gap-2 text-[12px] font-medium text-blue-200/90">
          <NuxtLink :to="localePath('/')" class="hover:text-white">Beranda</NuxtLink>
          <span class="opacity-50">/</span>
          <span class="text-white">Sitemap</span>
        </div>
        <h1 class="mt-3 font-display font-black text-white text-[28px] md:text-[38px] leading-[1.1] tracking-tight max-w-[620px]">Sitemap</h1>
        <p class="mt-3 max-w-[620px] text-[13.5px] md:text-[14.5px] leading-6 text-blue-100/90 font-medium">Daftar halaman dan tautan penting pada website Disdikbud NTT.</p>
      </div>
    </section>

    <div class="max-w-[1280px] mx-auto px-4 py-10 md:py-14 grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
      <div v-for="group in groups" :key="group.title">
        <h2 class="font-display text-[16px] font-black text-slate-900 mb-3">{{ group.title }}</h2>
        <ul class="space-y-2 text-[13.5px] text-slate-600">
          <li v-for="link in group.links" :key="link.to + link.label">
            <NuxtLink :to="localePath(link.to)" class="hover:text-brand-700 hover:translate-x-0.5 inline-block transition">
              {{ link.label }}
            </NuxtLink>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const localePath = useLocalePath()
useHead({ title: 'Sitemap - Disdikbud NTT' })

const groups = [
  {
    title: 'Profil',
    links: [
      { to: '/visi-misi', label: 'Visi & Misi' },
      { to: '/sejarah', label: 'Sejarah' },
      { to: '/struktur-organisasi', label: 'Struktur Organisasi' },
      { to: '/tugas-fungsi', label: 'Tugas & Fungsi' },
    ],
  },
  {
    title: 'Informasi',
    links: [
      { to: '/berita', label: 'Berita' },
      { to: '/pengumuman', label: 'Pengumuman' },
      { to: '/agenda', label: 'Agenda' },
      { to: '/galeri', label: 'Galeri' },
      { to: '/unduhan', label: 'Unduhan' },
    ],
  },
  {
    title: 'Layanan',
    links: [
      { to: '/layanan', label: 'Layanan Publik' },
      { to: '/ppid', label: 'PPID' },
      { to: '/faq', label: 'FAQ' },
      { to: '/kontak', label: 'Kontak' },
      { to: '/kebijakan-privasi', label: 'Kebijakan Privasi' },
    ],
  },
]
</script>
