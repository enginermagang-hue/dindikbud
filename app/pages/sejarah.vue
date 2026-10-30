<template>
  <div class="min-h-screen">
    <!-- Hero -->
    <section class="relative h-full overflow-hidden bg-gradient-to-br from-[#0F4C75] via-[#164B8A] to-[#1E3A8A] text-white py-14 sm:py-20">
      <svg class="absolute inset-0 w-full h-full opacity-[0.08]" xmlns="http://www.w3.org/2000/svg"><defs><pattern id="tenun" width="120" height="120" patternUnits="userSpaceOnUse" patternTransform="rotate(0)"><path d="M0 60 Q30 0 60 60 T120 60" stroke="white" stroke-width="1.2" fill="none"></path><path d="M0 30 Q30 90 60 30 T120 30" stroke="white" stroke-width="0.8" fill="none"></path><circle cx="60" cy="60" r="3" fill="white"></circle><path d="M60 10 L66 22 L54 22 Z" fill="white"></path><path d="M30 60 L36 72 L24 72 Z" fill="white" opacity="0.7"></path><rect x="55" y="85" width="10" height="10" fill="white" opacity="0.5" transform="rotate(45 60 90)"></rect></pattern></defs><rect width="100%" height="100%" fill="url(#tenun)"></rect></svg>

      <div class="absolute -right-[120px] -top-[80px] w-[520px] h-[520px] rounded-full bg-white/10 blur-[1px]"></div>
      <div class="absolute -left-[100px] -bottom-[100px] w-[400px] h-[400px] rounded-full bg-[#F59E0B]/20 blur-[40px]"></div>

      <div class="relative max-w-[1280px] mx-auto px-6 pt-[32px] pb-[84px]">
        <div class="flex items-center gap-2 text-[12.5px] text-white/70 mb-6">
          <NuxtLink :to="localePath('/')" class="hover:text-white">Beranda</NuxtLink>
          <span class="opacity-40">/</span>
          <NuxtLink :to="localePath('/visi-misi')" class="hover:text-white">Profil</NuxtLink>
          <span class="opacity-40">/</span>
          <span class="text-white font-medium px-2.5 py-1 rounded-full bg-white/15 border border-white/10">Sejarah (Anda di sini)</span>
        </div>

        <div class="flex flex-wrap items-start justify-between gap-6">
          <div class="max-w-[760px]">
            <span class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/15 backdrop-blur border border-white/20 text-[11px] font-bold tracking-wide mb-4">
              <svg class="w-3.5 h-3.5 text-emerald-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 6 9 17l-5-5"/></svg>
              Terverifikasi Museum NTT
            </span>
            <h1 class="text-[36px] sm:text-[44px] leading-[1.05] font-extrabold text-white tracking-tight mb-4">
              {{ $t('nav.history') }}
            </h1>
            <p class="mt-4 text-[16px] sm:text-[17px] leading-[1.6] text-white/85 max-w-[640px] font-medium">
              Perjalanan panjang pendidikan dan kebudayaan di Nusa Tenggara Timur — dari Sekolah Rakyat di Kupang hingga era transformasi digital.
            </p>

            <div class="mt-8 flex flex-wrap items-center gap-3">
              <div class="flex -space-x-2">
                <div v-for="n in 3" :key="n" class="w-8 h-8 rounded-full border-2 border-[#164B8A] bg-white/90 grid place-items-center text-[11px] font-bold text-[#0F4C75]">{{ n }}</div>
              </div>
              <div class="text-[12px] text-white/70 leading-tight">
                <div class="font-semibold text-white">{{ sejarahList.length }} Era Sejarah</div>
                <div>Tercatat &amp; terverifikasi</div>
              </div>
            </div>
          </div>

          <div class="hidden md:flex items-center gap-3 self-end">
            <div class="px-4 py-3 rounded-2xl bg-white/10 border border-white/15 backdrop-blur text-white">
              <div class="text-[11px] uppercase tracking-widest opacity-70 font-bold">Rentang</div>
              <div class="text-[22px] font-extrabold leading-none mt-1">{{ yearRange }}</div>
              <div class="text-[11px] opacity-80">Tahun sejarah</div>
            </div>
            <div class="px-4 py-3 rounded-2xl bg-white text-[#0F172A] shadow-xl">
              <div class="text-[11px] uppercase tracking-widest opacity-60 font-bold">Dokumentasi</div>
              <div class="text-[22px] font-extrabold leading-none mt-1">{{ fotoList.length }}</div>
              <div class="text-[11px] opacity-70">Foto sejarah</div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <ProfilTabs active="sejarah" />

    <!-- Strip kepercayaan -->
    <div class="bg-white border-y border-slate-100">
      <div class="max-w-[1280px] mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[12px] text-slate-500">
        <span class="inline-flex items-center gap-1.5"><svg class="w-4 h-4 text-emerald-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 6 9 17l-5-5"/></svg>Dokumentasi Museum Provinsi NTT</span>
        <span class="inline-flex items-center gap-1.5"><svg class="w-4 h-4 text-emerald-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 6 9 17l-5-5"/></svg>Koleksi digital telah diverifikasi Disdikbud NTT untuk publik</span>
        <span class="inline-flex items-center gap-1.5"><svg class="w-4 h-4 text-emerald-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 6 9 17l-5-5"/></svg>Timeline super rapi</span>
      </div>
    </div>

    <div class="max-w-6xl mx-auto px-6 py-16">
      <!-- Narasi -->
      <section v-if="narasi" class="bg-white rounded-[24px] border border-slate-200 p-6 sm:p-8">
        <div class="flex items-center gap-2 mb-4">
          <span class="w-8 h-8 rounded-lg bg-brand-50 text-brand-700 grid place-items-center">
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16v16H4z"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>
          </span>
          <h2 class="text-[24px] sm:text-[28px] font-extrabold tracking-tight text-[#0F172A]">Narasi Sejarah</h2>
        </div>
        <div class="mt-2 w-[48px] h-1 rounded-full bg-[#2563EB] mb-4"></div>
        <div v-html="narasi" class="prose prose-sm max-w-none text-slate-700"></div>
      </section>

      <!-- Timeline -->
      <section v-if="sejarahList.length" id="filter-dekade" class="mb-12">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <div class="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.16em] text-[#0F4C75] uppercase">
              <span class="w-6 h-0.5 bg-[#F59E0B]"></span>FILTER PERIODE
            </div>
            <h2 class="mt-2 text-[24px] font-extrabold tracking-tight text-[#0F172A]">Jelajahi Garis Waktu Sejarah</h2>
            <p class="mt-1 text-[13px] text-slate-500">Klik dekade untuk memfilter {{ sejarahList.length }} era penting pendidikan NTT • Dot dapat diklik untuk scroll</p>
          </div>
          <div class="text-[12px] text-slate-400 flex items-center gap-2">
            <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Menampilkan {{ filteredList.length }} dari {{ sejarahList.length }} era
          </div>
        </div>
        <div class="flex flex-wrap gap-2.5">
          <button
            v-for="d in decadeOptions"
            :key="d"
            @click="selectedDecade = d === 'Semua' ? null : d"
            class="px-5 py-2.5 rounded-full text-[13px] font-semibold border transition-all"
            :class="(d === 'Semua' && !selectedDecade) || selectedDecade === d
              ? 'bg-[#2563EB] text-white border-[#2563EB] shadow-[0_4px_16px_rgba(37,99,235,0.3)]'
              : 'bg-white text-slate-600 border-slate-200 hover:border-[#2563EB]/30 hover:text-[#2563EB] hover:bg-blue-50/50'"
          >
            {{ d }}
            <span v-if="selectedDecade === d && d !== 'Semua'" class="ml-2 text-[10px] bg-white/20 px-1.5 py-0.5 rounded-full">
              {{ filteredList.length }}
            </span>
          </button>
        </div>

        <div class="relative mt-10">
          <div class="absolute top-0 bottom-0 w-1 bg-gray-200 left-6 lg:left-1/2 lg:-translate-x-1/2 rounded-full"></div>
          <div class="flex flex-col gap-12">
            <div
              v-for="(item, idx) in filteredList"
              :key="eraId(item, idx)"
              :class="['relative flex flex-col gap-8 group', idx % 2 === 1 ? 'lg:flex-row-reverse' : 'lg:flex-row']"
            >
              <button
                type="button"
                :aria-label="`Scroll ke ${item.periode || item.tahun}`"
                @click="expandedId = expandedId === eraId(item, idx) ? null : eraId(item, idx)"
                class="absolute left-6 lg:left-1/2 -translate-x-1/2 top-6 lg:top-8 z-10 w-14 h-14 rounded-full bg-white border-4 border-blue-600 shadow-md flex items-center justify-center font-bold text-blue-600 text-[15px] hover:scale-110 hover:shadow-lg hover:border-blue-700 transition-all cursor-pointer"
              >
                {{ dotLabel(item) }}
              </button>
              <div :id="`card-${eraId(item, idx)}`" class="w-[calc(100%-3.5rem)] lg:w-[44%] ml-14 lg:ml-0 bg-white rounded-[20px] border border-gray-100 shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden">
                <!-- Header visual -->
                <div :class="`h-48 w-full flex flex-col items-center justify-center text-white font-extrabold text-2xl tracking-tight bg-gradient-to-br ${item.gradient || 'from-blue-600 to-indigo-700'} relative overflow-hidden`">
                  <img v-if="item.gambar" :src="item.gambar" alt="" class="absolute inset-0 w-full h-full object-cover" loading="lazy" />
                  <div class="absolute inset-0 opacity-20 bg-[linear-gradient(45deg,transparent_25%,white_25%,white_50%,transparent_50%,transparent_75%,white_75%)] bg-[length:20px_20px]"></div>
                  <div class="relative flex flex-col items-center gap-1 text-center px-4">
                    <span class="text-[26px] md:text-[30px] leading-none tracking-tight drop-shadow-sm break-words">{{ item.headerTeks || item.periode || item.tahun }}</span>
                    <span v-if="item.kategori" class="text-[11px] font-semibold tracking-[0.18em] opacity-80 uppercase">{{ item.kategori }}</span>
                  </div>
                  <div class="absolute bottom-3 left-3 right-3 flex justify-between items-center gap-2">
                    <span class="text-[10px] font-bold tracking-wide bg-white/20 backdrop-blur px-2 py-1 rounded-full border border-white/20 truncate max-w-[50%]">{{ item.periode || item.tahun }}</span>
                    <span class="text-[10px] font-medium bg-black/20 backdrop-blur px-2 py-1 rounded-full shrink-0">FLOBAMORATA</span>
                  </div>
                </div>
                <!-- Konten -->
                <div class="p-7">
                  <div class="flex flex-wrap items-center gap-2 mb-3">
                    <span class="inline-flex items-center gap-1.5 bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-[11px] font-bold">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
                      {{ item.periode || item.tahun }}
                    </span>
                    <span v-if="item.kategori" class="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-[11px] font-medium">{{ item.kategori }}</span>
                    <span v-if="item.dekade" class="text-[11px] text-slate-400 font-medium ml-auto hidden sm:inline-flex items-center gap-1">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
                      {{ item.dekade }}
                    </span>
                  </div>
                  <h3 class="text-[20px] font-bold tracking-tight text-[#0F172A] leading-[1.2]">{{ item.judul }}</h3>
                  <p v-if="item.subjudul" class="mt-1 text-[12px] font-semibold text-slate-400 tracking-wide uppercase">{{ item.subjudul }}</p>
                  <div class="mt-4 space-y-3 text-[14px] leading-[1.7] text-gray-600">
                    <div v-if="item.deskripsi" v-html="item.deskripsi" class="prose prose-sm max-w-none text-gray-600"></div>
                    <div v-if="item.deskripsi2" v-html="item.deskripsi2" class="prose prose-sm max-w-none text-[13.5px] text-slate-600/90"></div>
                  </div>
                  <ul v-if="item.poin?.length" class="mt-5 space-y-2.5">
                    <li v-for="(p, pi) in item.poin" :key="pi" class="flex gap-2.5 text-[13px] text-slate-700 leading-[1.5]">
                      <span class="mt-0.5 w-5 h-5 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center shrink-0">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#059669" stroke-width="2.5"><path d="M5 12l5 5l10-10"/></svg>
                      </span>
                      <span>{{ p }}</span>
                    </li>
                  </ul>
                  <div class="mt-6 flex items-center justify-between gap-3 pt-5 border-t border-gray-100">
                    <div class="flex items-center gap-2.5">
                      <div class="w-9 h-9 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-500">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 22s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11Z"/><circle cx="12" cy="10" r="3"/></svg>
                      </div>
                      <div class="leading-tight">
                        <div class="text-[12px] font-bold text-[#0F172A]">
                          {{ item.statNilai }} <span class="font-medium text-slate-500">{{ item.statLabel }}</span>
                        </div>
                        <div class="text-[11px] text-slate-400">Terverifikasi Museum NTT</div>
                      </div>
                    </div>
                    <button
                      type="button"
                      @click="expandedId = expandedId === eraId(item, idx) ? null : eraId(item, idx)"
                      class="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full border border-slate-200 text-[12px] font-semibold text-slate-600 hover:border-blue-300 hover:text-blue-600 hover:bg-blue-50 transition"
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M10 13h6M10 17h6M10 9h2"/></svg>
                      Lihat Arsip
                    </button>
                  </div>
                  <div v-if="expandedId === eraId(item, idx)" class="mt-4 p-3 rounded-xl bg-slate-50 border border-slate-200 text-[12px] text-slate-600 leading-[1.6]">
                    <div class="font-bold text-slate-700 mb-1">Arsip Foto {{ item.periode || item.tahun }} – {{ item.judul }}</div>
                    Dokumentasi Museum Provinsi NTT: {{ (item.statLabel || 'arsip').toLowerCase() }} era {{ item.periode || item.tahun }}. Koleksi digital telah diverifikasi Disdikbud NTT untuk publikasi sejarah Flobamorata.
                  </div>
                </div>
              </div>
              <div class="hidden lg:block lg:w-[44%]"></div>
            </div>
          </div>
        </div>
      </section>

      <!-- Statistik Pertumbuhan -->
      <section v-if="sejarahList.length" id="statistik" class="mt-20">
        <div class="rounded-[24px] bg-[#0F172A] p-6 md:p-8 text-white relative overflow-hidden border border-white/5 shadow-[0_12px_40px_rgba(15,23,42,0.25)]">
          <div class="absolute inset-0 opacity-[0.06] tenun-pattern pointer-events-none"></div>
          <div class="absolute -right-20 -top-20 w-[380px] h-[380px] rounded-full bg-[#2563EB]/20 blur-[60px]"></div>
          <div class="absolute -left-20 -bottom-20 w-[300px] h-[300px] rounded-full bg-[#F59E0B]/10 blur-[50px]"></div>
          <div class="relative flex flex-col lg:flex-row justify-between gap-8">
            <div class="max-w-[420px]">
              <div class="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/10 border border-white/10 text-[11px] font-bold tracking-[0.12em]">STATISTIK PERTUMBUHAN • {{ firstYear }}–{{ lastYear }}</div>
              <h3 class="mt-4 text-[26px] md:text-[30px] font-extrabold leading-[1.1] tracking-tight">
                Dari {{ firstStatNilai }} {{ firstStatLabel }}<br />
                <span class="text-white/70 font-light">menjadi {{ lastStatNilai }} {{ lastStatLabel }}</span>
              </h3>
              <p class="mt-4 text-[13.5px] text-white/60 leading-[1.7]">
                Pertumbuhan {{ yearSpan }} tahun – bukti komitmen negara hadir di wilayah 3T melalui pendidikan. Setiap dot di timeline merepresentasikan lompatan akses.
              </p>
              <div class="mt-6 flex items-center gap-3 text-[12px] text-white/50">
                <span class="inline-flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-[#F59E0B]"></span>Data Museum NTT &amp; Dapodik</span>
                <span class="w-px h-3 bg-white/20"></span>
                <span>Update {{ lastYear }}</span>
              </div>
            </div>
            <div class="grid grid-cols-2 md:grid-cols-4 gap-4 w-full lg:w-auto">
              <div
                v-for="(s, si) in statCards"
                :key="si"
                :class="`rounded-2xl border p-4 min-w-[140px] flex flex-col justify-between ${si === statCards.length - 1 ? 'bg-[#F59E0B] text-[#0F172A] border-[#F59E0B] shadow-[0_8px_24px_rgba(245,158,11,0.25)]' : 'bg-white/[0.06] border-white/10 hover:bg-white/[0.08] transition'}`"
              >
                <div>
                  <div :class="`text-[11px] font-bold tracking-wide flex items-center gap-1.5 ${si === statCards.length - 1 ? 'text-[#0F172A]/60' : 'text-white/50'}`">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
                    {{ s.yr }}
                  </div>
                  <div class="mt-2 text-[30px] font-extrabold leading-none tracking-tight">{{ s.val }}</div>
                  <div :class="`mt-1.5 text-[12px] font-semibold leading-tight ${si === statCards.length - 1 ? 'text-[#0F172A]/80' : 'text-white/80'}`">{{ s.label }}</div>
                  <div :class="`mt-1 text-[10px] ${si === statCards.length - 1 ? 'text-[#0F172A]/60' : 'text-white/40'}`">{{ s.sub }}</div>
                </div>
                <div :class="`mt-4 h-1 rounded-full ${si === statCards.length - 1 ? 'bg-[#0F172A]/20' : 'bg-white/10'}`">
                  <div :class="`h-full rounded-full ${si === statCards.length - 1 ? 'bg-[#0F172A]' : 'bg-[#2563EB]'}`" :style="{ width: si === statCards.length - 1 ? '100%' : `${40 + (si * 15)}%` }"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Foto Sejarah -->
      <section v-if="fotoList.length">
        <h2 class="text-[26px] md:text-[32px] font-black text-slate-900 mb-6 text-center">Foto Sejarah</h2>
        <div class="grid grid-cols-2 md:grid-cols-3 gap-4">
          <div v-for="(foto, idx) in fotoList" :key="idx" class="aspect-square rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
            <img :src="foto" alt="Foto Sejarah" class="w-full h-full object-cover" loading="lazy" />
          </div>
        </div>
      </section>

      <!-- CTA Eksplorasi -->
      <section>
        <div class="bg-gradient-to-br from-[#0F4C75] to-[#2563EB] rounded-[24px] p-8 sm:p-10 text-white relative overflow-hidden">
          <div class="absolute inset-0 opacity-20" style="background-image: url('data:image/svg+xml,%3Csvg width=\'80\' height=\'80\' viewBox=\'0 0 80 80\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'0.08\'%3E%3Cpath d=\'M0 0h40v40H0V0zm40 40h40v40H40V40z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E');"></div>
          <div class="relative z-10">
            <h2 class="text-[24px] sm:text-[28px] font-extrabold tracking-tight mb-3">LANJUTKAN EKSPLORASI</h2>
            <p class="text-white/80 text-[13.5px] max-w-[520px] leading-[1.6] mb-6">
              Pahami arah pendidikan NTT dan jelajahi struktur organisasi, layanan transparan, serta kegiatan budaya.
            </p>
            <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <NuxtLink :to="localePath('/struktur-organisasi')" class="bg-white/10 hover:bg-white/20 border border-white/15 rounded-xl p-4 transition">
                <div class="text-[13px] font-semibold">Struktur Organisasi</div>
                <div class="text-[11px] text-white/70 mt-1">Daftar pejabat terbaru untuk layanan transparan</div>
              </NuxtLink>
              <NuxtLink :to="localePath('/ppid')" class="bg-white/10 hover:bg-white/20 border border-white/15 rounded-xl p-4 transition">
                <div class="text-[13px] font-semibold">Permohonan Informasi</div>
                <div class="text-[11px] text-white/70 mt-1">Layanan informasi publik</div>
              </NuxtLink>
              <NuxtLink :to="localePath('/galeri')" class="bg-white/10 hover:bg-white/20 border border-white/15 rounded-xl p-4 transition">
                <div class="text-[13px] font-semibold">Museum NTT Virtual</div>
                <div class="text-[11px] text-white/70 mt-1">Koleksi digital museum</div>
              </NuxtLink>
              <NuxtLink :to="localePath('/agenda')" class="bg-white/10 hover:bg-white/20 border border-white/15 rounded-xl p-4 transition">
                <div class="text-[13px] font-semibold">Festival Flobamorata</div>
                <div class="text-[11px] text-white/70 mt-1">Agenda kegiatan budaya</div>
              </NuxtLink>
            </div>
          </div>
        </div>
      </section>

      <div v-if="pending" class="text-center text-slate-500 py-8">
        {{ $t('common.loading') }}
      </div>
      <div v-else-if="!narasi && !sejarahList.length && !fotoList.length" class="text-center text-slate-500 py-8">
        {{ $t('common.noData') }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const localePath = useLocalePath()

useSeoMeta({ title: 'Sejarah' })

const { data: settingsData, pending } = await useFetch<any>('/api/settings')

function parseJsonArray<T = any>(raw: string | null | undefined): T[] {
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

const narasi = computed(() => settingsData.value?.sejarah_narasi || '')
const sejarahList = computed(() => parseJsonArray<{
  tahun: number | string; periode?: string; dekade?: string; kategori?: string
  judul: string; subjudul?: string; deskripsi: string; deskripsi2?: string
  poin?: string[]; gambar?: string; headerTeks?: string; gradient?: string
  statNilai?: string; statLabel?: string
}>(settingsData.value?.sejarah_json))
const fotoList = computed(() => parseJsonArray<string>(settingsData.value?.foto_sejarah_json))

const sortedList = computed(() => [...sejarahList.value].sort((a, b) => Number(a.tahun) - Number(b.tahun)))

const years = computed(() => sortedList.value.map((i) => Number(i.tahun)).filter((n) => !isNaN(n)))
const firstYear = computed(() => (years.value.length ? Math.min(...years.value) : '—'))
const lastYear = computed(() => (years.value.length ? Math.max(...years.value) : '—'))
const yearRange = computed(() => (years.value.length ? `${firstYear.value}–${lastYear.value}` : '—'))
const yearSpan = computed(() => (years.value.length ? (Number(lastYear.value) - Number(firstYear.value)) : '—'))

const decades = computed(() => {
  const list: string[] = []
  sortedList.value.forEach((i) => {
    const d = (i.dekade || '').trim()
    if (d && !list.includes(d)) list.push(d)
  })
  if (!list.length) {
    const set = new Set<number>()
    years.value.forEach((y) => set.add(Math.floor(y / 10) * 10))
    return [...set].sort((a, b) => a - b).map(String)
  }
  return list
})
const decadeOptions = computed(() => ['Semua', ...decades.value])

const selectedDecade = ref<string | null>(null)
const filteredList = computed(() => {
  if (!selectedDecade.value) return sortedList.value
  return sortedList.value.filter((i) => (i.dekade || '').trim() === selectedDecade.value)
})

const statCards = computed(() => {
  const pick = [sortedList.value[0], sortedList.value[2], sortedList.value[4], sortedList.value[sortedList.value.length - 1]].filter(Boolean)
  return pick.map((i: any) => ({
    yr: String(i.periode || i.tahun || ''),
    val: i.statNilai || '—',
    label: i.statLabel || i.kategori || '',
    sub: i.kategori || '',
  }))
})
const firstStatNilai = computed(() => statCards.value[0]?.val || '—')
const firstStatLabel = computed(() => statCards.value[0]?.label || '')
const lastStatNilai = computed(() => statCards.value[statCards.value.length - 1]?.val || '—')
const lastStatLabel = computed(() => statCards.value[statCards.value.length - 1]?.label || '')
const expandedId = ref<string | null>(null)

function eraId(item: any, idx: number) {
  return `${item.periode || item.tahun || idx}-${idx}`
}
function dotLabel(item: any) {
  const p = String(item.periode || item.tahun || '')
  const m = p.match(/(\d{2})\s*$/)
  if (m) return m[1]
  const digits = p.replace(/\D/g, '')
  return digits ? digits.slice(-2) : '?'
}
</script>