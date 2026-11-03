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
          <span class="text-white">PPID</span>
          <span class="ml-1 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-300/40 text-[10px] font-bold tracking-widest uppercase text-emerald-100">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            Keterbukaan Informasi
          </span>
        </div>
        <h1 class="mt-3 font-display font-black text-white text-[28px] md:text-[38px] leading-[1.1] tracking-tight max-w-[620px]">Pejabat Pengelola Informasi dan Dokumentasi</h1>
        <p class="mt-3 max-w-[620px] text-[13.5px] md:text-[14.5px] leading-6 text-blue-100/90 font-medium">
          Layanan keterbukaan informasi publik Dinas Pendidikan dan Kebudayaan Provinsi Nusa Tenggara Timur.
        </p>
      </div>
    </section>

    <div class="max-w-[1280px] mx-auto px-4 py-10 md:py-14 grid lg:grid-cols-12 gap-8">
      <div class="lg:col-span-8 space-y-6">
        <div class="rounded-2xl border border-slate-200 bg-white p-6 md:p-8">
          <h2 class="font-display text-[20px] font-black text-slate-900">Tentang PPID</h2>
          <p class="mt-3 text-[14px] leading-relaxed text-slate-600">
            PPID Disdikbud NTT bertugas menyediakan, menyimpan, mendokumentasikan, dan melayani permohonan informasi publik
            sesuai Undang-Undang Nomor 14 Tahun 2008 tentang Keterbukaan Informasi Publik.
          </p>
          <div class="mt-5 rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-[13px] text-amber-800">
            Halaman ini masih berupa placeholder. Konten resmi PPID akan dilengkapi oleh admin.
          </div>
        </div>

        <div class="grid sm:grid-cols-2 gap-4">
          <div class="rounded-2xl border border-slate-200 bg-white p-5">
            <h3 class="text-[14px] font-bold text-slate-900">Informasi Berkala</h3>
            <p class="mt-1.5 text-[12.5px] text-slate-600">Informasi yang wajib disediakan dan diumumkan secara rutin.</p>
          </div>
          <div class="rounded-2xl border border-slate-200 bg-white p-5">
            <h3 class="text-[14px] font-bold text-slate-900">Informasi Serta Merta</h3>
            <p class="mt-1.5 text-[12.5px] text-slate-600">Informasi yang wajib diumumkan secara cepat dan tepat waktu.</p>
          </div>
          <div class="rounded-2xl border border-slate-200 bg-white p-5">
            <h3 class="text-[14px] font-bold text-slate-900">Informasi Setiap Saat</h3>
            <p class="mt-1.5 text-[12.5px] text-slate-600">Informasi yang tersedia setiap saat dan dapat diminta publik.</p>
          </div>
          <div class="rounded-2xl border border-slate-200 bg-white p-5">
            <h3 class="text-[14px] font-bold text-slate-900">Permohonan Informasi</h3>
            <p class="mt-1.5 text-[12.5px] text-slate-600">Tata cara mengajukan permohonan informasi publik.</p>
          </div>
        </div>
      </div>

      <aside class="lg:col-span-4 space-y-4">
        <div class="rounded-2xl bg-brand-700 text-white p-6">
          <h3 class="text-[14px] font-bold">Butuh bantuan?</h3>
          <p class="mt-2 text-[12.5px] text-white/80">Hubungi layanan PPID Disdikbud NTT pada jam kerja.</p>
          <NuxtLink :to="localePath('/kontak')" class="mt-4 inline-flex h-9 px-4 rounded-full bg-accent text-white text-[12px] font-bold items-center">
            Hubungi Kami
          </NuxtLink>
        </div>
        <div class="rounded-2xl border border-slate-200 bg-white p-6 text-[13px] text-slate-600">
          <h3 class="text-[13px] font-bold text-slate-900">Tautan Terkait</h3>
          <ul class="mt-3 space-y-2">
            <li><NuxtLink :to="localePath('/layanan')" class="hover:text-brand-700">Layanan Publik</NuxtLink></li>
            <li><NuxtLink :to="localePath('/unduhan')" class="hover:text-brand-700">Unduhan Dokumen</NuxtLink></li>
            <li><NuxtLink :to="localePath('/pengumuman')" class="hover:text-brand-700">Pengumuman Resmi</NuxtLink></li>
          </ul>
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
const localePath = useLocalePath()
useHead({ title: 'PPID - Disdikbud NTT' })
</script>
