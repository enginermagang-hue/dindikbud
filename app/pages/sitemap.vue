<template>
  <div>
    <section class="bg-brand-700 text-white">
      <div class="max-w-[1280px] mx-auto px-4 py-12 md:py-16">
        <div class="text-[11px] font-bold tracking-[0.2em] text-white/70 mb-2">PETA SITUS</div>
        <h1 class="font-display text-[28px] md:text-[36px] font-black leading-tight">Sitemap</h1>
        <p class="mt-3 max-w-2xl text-[14px] text-white/80">Daftar halaman dan tautan penting pada website Disdikbud NTT.</p>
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
