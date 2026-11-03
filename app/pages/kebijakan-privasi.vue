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
          <span class="text-white">Kebijakan Privasi</span>
        </div>
        <h1 class="mt-3 font-display font-black text-white text-[28px] md:text-[38px] leading-[1.1] tracking-tight max-w-[620px]">Kebijakan Privasi</h1>
        <p class="mt-3 max-w-[620px] text-[13.5px] md:text-[14.5px] leading-6 text-blue-100/90 font-medium">
          Penjelasan mengenai pengumpulan, penggunaan, dan perlindungan data pengunjung website.
        </p>
      </div>
    </section>

    <article class="max-w-3xl mx-auto px-4 py-10 md:py-14">
      <div class="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-[13px] text-amber-800 mb-8">
        Halaman ini masih berupa placeholder dan akan diperbarui dengan kebijakan resmi.
      </div>

      <div class="prose-content text-slate-600">
        <h2>Data yang Dikumpulkan</h2>
        <p>Website ini dapat mengumpulkan data kunjungan seperti alamat IP, jenis perangkat, peramban, dan halaman yang diakses untuk keperluan statistik dan peningkatan layanan.</p>

        <h2>Penggunaan Data</h2>
        <p>Data yang dikumpulkan digunakan untuk mengukur kinerja website, memahami kebutuhan pengunjung, dan menyusun laporan statistik internal.</p>

        <h2>Berlangganan Newsletter</h2>
        <p>Alamat email yang Anda daftarkan hanya digunakan untuk mengirim informasi pendidikan dan kebudayaan. Anda dapat berhenti berlangganan kapan saja melalui kontak resmi dinas.</p>

        <h2>Berbagi Data</h2>
        <p>Kami tidak menjual atau membagikan data pribadi kepada pihak ketiga tanpa dasar hukum yang sah, kecuali diwajibkan oleh peraturan perundang-undangan.</p>

        <h2>Kontak</h2>
        <p>Pertanyaan mengenai kebijakan privasi dapat disampaikan melalui halaman <NuxtLink :to="localePath('/kontak')" class="text-brand-700 font-semibold">Kontak</NuxtLink>.</p>
      </div>
    </article>
  </div>
</template>

<script setup lang="ts">
const localePath = useLocalePath()
useHead({ title: 'Kebijakan Privasi - Disdikbud NTT' })
</script>
