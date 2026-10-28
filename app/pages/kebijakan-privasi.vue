<template>
  <div>
    <section class="bg-brand-700 text-white">
      <div class="max-w-[1280px] mx-auto px-4 py-12 md:py-16">
        <div class="text-[11px] font-bold tracking-[0.2em] text-white/70 mb-2">KEBIJAKAN PRIVASI</div>
        <h1 class="font-display text-[28px] md:text-[36px] font-black leading-tight">Kebijakan Privasi</h1>
        <p class="mt-3 max-w-2xl text-[14px] text-white/80">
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
