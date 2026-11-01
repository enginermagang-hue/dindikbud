<template>
  <div class="min-h-screen">
    <!-- Hero -->
    <section class="relative overflow-hidden bg-gradient-to-br from-[#0F4C75] via-[#144d7a] to-[#1E3A8A] py-10 md:py-0 md:h-[360px]">
      <div class="absolute inset-0 tenun-pattern opacity-100"></div>
      <div class="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,rgba(37,99,235,0.35),transparent_60%)]"></div>
      <div class="absolute -right-24 -bottom-24 w-[520px] h-[520px] rounded-full bg-white/[0.06] blur-[1px]"></div>
      <div class="absolute -left-20 top-10 w-72 h-72 rounded-full border border-white/10"></div>

      <div class="relative max-w-[1220px] mx-auto px-6 h-full flex flex-col justify-center">
        <div class="flex items-center gap-2 text-[12px] font-medium text-blue-200/90 mb-6">
          <NuxtLink :to="localePath('/')" class="hover:text-white">Beranda</NuxtLink>
          <span class="opacity-50">/</span>
          <NuxtLink :to="localePath('/visi-misi')" class="hover:text-white">Profil</NuxtLink>
          <span class="opacity-50">/</span>
          <span class="text-white font-semibold">Tupoksi</span>
        </div>

        <h1 class="font-display font-black text-white text-[32px] md:text-[40px] leading-[0.95] tracking-tight max-w-[560px]">
          Tugas Pokok &amp; Fungsi
        </h1>
        <p class="mt-4 max-w-[640px] text-[14px] md:text-[15px] leading-6 text-blue-100/90 font-medium">
          Landasan hukum, tugas, fungsi, dan rincian wewenang {{ namaDinas }} sesuai Pergub NTT No {{ pergubLabel }}
        </p>

        <div class="mt-6 flex flex-wrap items-center gap-3">
          <div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 backdrop-blur text-[11px] font-bold tracking-widest text-white uppercase">
            <span class="w-5 h-5 rounded-full bg-[#F59E0B] grid place-items-center">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="2.5">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <path d="M14 2v6h6" />
                <path d="M10 13v-1h4v1" />
                <path d="M10 17v-1h4v1" />
              </svg>
            </span>
            Dasar Hukum Pergub
          </div>
          <span class="text-[12px] text-blue-200">No {{ pergubNomor }} • Berlaku sejak {{ pergubMulai }}</span>
        </div>
      </div>
    </section>

    <ProfilTabs active="tupoksi" />

    <main class="max-w-[1220px] mx-auto px-6 py-12 space-y-12">
      <div v-if="pending" class="text-center text-[#64748B] py-12">Memuat data…</div>

      <template v-else>
        <!-- Dasar Hukum -->
        <section class="bg-white rounded-[24px] border border-[#E2E8F0] shadow-sm p-6 md:p-8">
          <div class="flex items-start justify-between gap-4 mb-6">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-xl bg-[#EFF6FF] border border-[#DBEAFE] grid place-items-center">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2563EB" stroke-width="2">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <path d="M14 2v6h6" />
                  <path d="M16 13H8" />
                  <path d="M16 17H8" />
                </svg>
              </div>
              <div>
                <h2 class="font-display font-bold text-[20px] text-[#0F172A]">Dasar Hukum</h2>
                <p class="text-[12px] text-[#64748B] font-medium mt-0.5">Regulasi pembentukan dan kewenangan Disdikbud NTT</p>
              </div>
            </div>
            <span v-if="dasarHukumList.length" class="hidden md:inline-flex px-3 py-1 rounded-full bg-[#F0FDF4] text-[#15803D] border border-[#BBF7D0] text-[11px] font-bold">
              {{ dasarHukumList.length }} Peraturan • Update {{ dasarHukumTahun }}
            </span>
          </div>

          <div v-if="dasarHukumList.length" class="grid md:grid-cols-2 gap-4">
            <div
              v-for="(item, idx) in dasarHukumList"
              :key="idx"
              class="group flex gap-4 p-4 rounded-2xl border border-[#F1F5F9] hover:border-[#BFDBFE] hover:bg-[#F8FAFC] transition"
            >
              <div class="w-10 h-10 shrink-0 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] grid place-items-center text-[11px] font-black text-[#0F4C75]">
                {{ String(idx + 1).padStart(2, '0') }}
              </div>
              <div class="min-w-0 flex-1">
                <div class="flex items-center gap-2 flex-wrap">
                  <h4 class="font-bold text-[13px] text-[#0F172A]">{{ item.nama }}</h4>
                  <span class="px-2 py-0.5 rounded-full bg-[#EFF6FF] border border-[#DBEAFE] text-[10px] font-bold text-[#2563EB] uppercase">
                    {{ item.jenis || 'Peraturan' }}
                  </span>
                </div>
                <p class="text-[12px] text-[#64748B] leading-5 mt-1 line-clamp-2">{{ item.deskripsi }}</p>
                <div class="mt-3 flex items-center gap-2 flex-wrap">
                  <span v-if="item.ukuran" class="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[#FEF3C7] border border-[#FDE68A] text-[10px] font-bold text-[#92400E]">
                    PDF • {{ item.ukuran }}
                  </span>
                  <a
                    v-if="item.file_url"
                    :href="item.file_url"
                    target="_blank"
                    rel="noopener"
                    class="text-[11px] font-bold text-[#2563EB] hover:text-[#1D4ED8] inline-flex items-center gap-1"
                  >
                    Download
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <path d="M7 10l5 5 5-5" />
                      <path d="M12 15V3" />
                    </svg>
                  </a>
                </div>
              </div>
            </div>
          </div>
          <p v-else class="text-[13px] text-[#64748B] py-6 text-center">Belum ada data dasar hukum.</p>
        </section>

        <!-- Tugas Pokok -->
        <section v-if="tugasPokok || pilarList.length" class="relative rounded-[24px] overflow-hidden bg-gradient-to-br from-[#0F4C75] to-[#2563EB] p-8 md:p-10 text-white">
          <div class="absolute inset-0 tenun-pattern opacity-[0.08]"></div>
          <div class="absolute -right-32 -top-32 w-[420px] h-[420px] rounded-full bg-white/10 blur-2xl"></div>
          <div class="relative">
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-[11px] font-bold tracking-widest uppercase">
              Tugas Pokok
            </div>
            <h2 class="font-display mt-4 text-[22px] md:text-[28px] font-bold leading-tight max-w-[760px]">Tugas Pokok</h2>
            <p class="mt-4 text-[18px] md:text-[20px] leading-8 font-medium text-white/95 max-w-[860px]">
              “{{ tugasPokok }}”
            </p>

            <div v-if="pilarList.length" class="mt-8 grid md:grid-cols-3 gap-4 max-w-[860px]">
              <div
                v-for="(pilar, idx) in pilarList"
                :key="idx"
                class="flex gap-3 p-4 rounded-2xl bg-white/10 border border-white/15 backdrop-blur"
              >
                <div class="w-10 h-10 rounded-xl bg-white text-[#0F4C75] grid place-items-center shrink-0">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path :d="pilarIcon(pilar.icon)" />
                  </svg>
                </div>
                <div>
                  <div class="font-bold text-[14px]">{{ pilar.judul }}</div>
                  <div class="text-[12px] text-blue-100/80 mt-0.5 leading-4">{{ pilar.deskripsi }}</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- Fungsi -->
        <section v-if="fungsiList.length">
          <div class="flex items-end justify-between gap-4 mb-6">
            <div>
              <h2 class="font-display font-bold text-[22px] text-[#0F172A]">Fungsi Disdikbud NTT</h2>
              <div class="mt-2 h-1 w-12 rounded-full bg-[#2563EB]"></div>
            </div>
            <span class="text-[12px] text-[#64748B] font-medium hidden md:block">
              {{ fungsiList.length }} Fungsi Strategis • {{ fungsiCatatan }}
            </span>
          </div>

          <div class="grid md:grid-cols-3 gap-6">
            <div
              v-for="(fungsi, idx) in fungsiList"
              :key="idx"
              class="group bg-white rounded-2xl border border-[#E2E8F0] p-7 hover:shadow-lg hover:shadow-[#0F4C75]/5 hover:border-[#93C5FD] transition-all"
            >
              <div class="flex items-start justify-between">
                <div class="w-12 h-12 rounded-xl bg-[#EFF6FF] border border-[#DBEAFE] grid place-items-center text-[#2563EB]">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
                    <rect x="8" y="2" width="8" height="4" rx="1" />
                  </svg>
                </div>
                <span class="text-[11px] font-black tracking-widest text-[#94A3B8] group-hover:text-[#2563EB]">
                  {{ String(idx + 1).padStart(2, '0') }}
                </span>
              </div>
              <h3 class="mt-4 font-bold text-[15px] leading-5 text-[#0F172A]">{{ fungsi.judul }}</h3>
              <p v-if="fungsi.deskripsi" class="mt-2 text-[13px] leading-6 text-[#64748B]">{{ fungsi.deskripsi }}</p>
            </div>
          </div>
        </section>

        <!-- Rincian Tupoksi per Bidang -->
        <section v-if="bidangList.length" class="bg-white rounded-[24px] border border-[#E2E8F0] shadow-sm p-6 md:p-8">
          <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <h2 class="font-display font-bold text-[20px] text-[#0F172A]">Rincian Tupoksi per Bidang</h2>
              <p class="text-[13px] text-[#64748B] mt-1">
                {{ bidangList.length }} unit organisasi • Sekretariat, Bidang, UPTD &amp; Cabang Dinas
              </p>
            </div>
            <div class="relative w-full md:w-[320px]">
              <svg class="absolute left-3 top-1/2 -translate-y-1/2" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="2">
                <circle cx="11" cy="11" r="6" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              <input
                v-model="search"
                type="text"
                name="cari-bidang"
                aria-label="Cari bidang"
                placeholder="Cari bidang... ex: SMK, Kebudayaan"
                class="w-full h-10 pl-9 pr-4 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] text-[13px] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#93C5FD]"
              />
            </div>
          </div>

          <div class="space-y-3">
            <div
              v-for="(bidang, idx) in filteredBidang"
              :key="bidang.nama + idx"
              class="rounded-2xl border transition"
              :class="openKey === bidang.nama ? 'border-[#93C5FD] bg-[#F8FAFC] shadow-sm' : 'border-[#F1F5F9] bg-white hover:border-[#E2E8F0]'"
            >
              <button
                type="button"
                class="w-full flex items-center justify-between gap-4 p-4 text-left"
                @click="openKey = openKey === bidang.nama ? null : bidang.nama"
              >
                <div class="flex items-center gap-3 min-w-0">
                  <div
                    class="w-10 h-10 rounded-xl grid place-items-center shrink-0 border"
                    :class="openKey === bidang.nama ? 'bg-[#0F4C75] text-white border-[#0F4C75]' : 'bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]'"
                  >
                    <span class="text-[11px] font-black">{{ String(idx + 1).padStart(2, '0') }}</span>
                  </div>
                  <div class="min-w-0">
                    <div class="font-bold text-[14px] text-[#0F172A] truncate">{{ bidang.nama }}</div>
                    <div class="text-[11px] text-[#64748B] mt-0.5 hidden md:block">
                      {{ bidangExcerpt(bidang) }}
                    </div>
                  </div>
                </div>
                <div class="flex items-center gap-2 shrink-0">
                  <span v-if="bidangBadge(bidang)" class="hidden md:inline-flex px-2.5 py-1 rounded-full bg-white border border-[#E2E8F0] text-[11px] font-bold text-[#475569]">
                    {{ bidangBadge(bidang) }}
                  </span>
                  <span
                    class="w-7 h-7 rounded-full grid place-items-center border transition"
                    :class="openKey === bidang.nama ? 'bg-[#0F4C75] border-[#0F4C75] text-white rotate-180' : 'bg-white border-[#E2E8F0] text-[#94A3B8]'"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </span>
                </div>
              </button>

              <div v-if="openKey === bidang.nama" class="px-4 pb-4">
                <div class="rounded-xl bg-[#F1F5F9] md:bg-[#F8FAFC] border border-[#E2E8F0] md:border-[#F1F5F9] p-5 md:p-6">
                  <div class="flex flex-wrap gap-2 mb-4">
                    <span v-if="bidang.peg" class="px-2.5 py-1 rounded-full bg-[#0F4C75] text-white text-[11px] font-bold">
                      {{ bidang.peg }}
                    </span>
                    <span v-if="bidang.kontak" class="px-2.5 py-1 rounded-full bg-white border border-[#E2E8F0] text-[11px] font-medium text-[#475569]">
                      {{ bidang.kontak }}
                    </span>
                  </div>

                  <div class="grid lg:grid-cols-[1.2fr_0.8fr] gap-6">
                    <div>
                      <h4 class="text-[12px] font-black tracking-widest uppercase text-[#0F4C75]">Tugas</h4>
                      <p class="mt-2 text-[13px] leading-6 text-[#334155]">{{ bidang.tugas || bidang.deskripsi }}</p>

                      <template v-if="bidang.fungsi.length">
                        <h4 class="mt-5 text-[12px] font-black tracking-widest uppercase text-[#0F4C75]">Fungsi</h4>
                        <ul class="mt-3 space-y-2">
                          <li v-for="(fungsi, fi) in bidang.fungsi" :key="fi" class="flex gap-2.5 text-[13px] leading-5 text-[#475569]">
                            <span class="mt-0.5 w-5 h-5 rounded-full bg-[#DBEAFE] text-[#2563EB] grid place-items-center shrink-0">
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
                                <path d="M5 12l5 5L20 7" />
                              </svg>
                            </span>
                            {{ fungsi }}
                          </li>
                        </ul>
                      </template>
                    </div>

                    <div class="space-y-4">
                      <div v-if="bidang.seksi.length" class="rounded-xl bg-white border border-[#E2E8F0] p-4">
                        <h5 class="text-[11px] font-black tracking-widest uppercase text-[#64748B]">
                          {{ bidang.seksi.length }} Seksi / Subbag
                        </h5>
                        <div class="mt-3 space-y-3">
                          <div v-for="(seksi, si) in bidang.seksi" :key="si" class="flex gap-3">
                            <div class="w-1.5 h-1.5 mt-2 rounded-full bg-[#2563EB] shrink-0"></div>
                            <div>
                              <div class="font-bold text-[12px] text-[#0F172A]">{{ seksi.nama }}</div>
                              <div v-if="seksi.deskripsi" class="text-[11px] text-[#64748B] leading-4 mt-0.5">{{ seksi.deskripsi }}</div>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div v-if="bidang.program.length" class="rounded-xl bg-gradient-to-br from-[#EFF6FF] to-[#DBEAFE] border border-[#BFDBFE] p-4">
                        <h5 class="text-[11px] font-black tracking-widest uppercase text-[#1D4ED8]">Program Unggulan</h5>
                        <div class="mt-2.5 flex flex-wrap gap-1.5">
                          <span
                            v-for="(program, pi) in bidang.program"
                            :key="pi"
                            class="px-2.5 py-1 rounded-full bg-white border border-[#93C5FD] text-[11px] font-bold text-[#1E40AF]"
                          >
                            {{ program }}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div v-if="!filteredBidang.length" class="py-12 text-center">
              <div class="mx-auto w-12 h-12 rounded-full bg-[#F1F5F9] grid place-items-center text-[#94A3B8]">?</div>
              <p class="mt-3 text-[13px] text-[#64748B]">Tidak ada bidang dengan kata kunci "{{ search }}"</p>
              <button type="button" class="mt-3 text-[13px] font-bold text-[#2563EB]" @click="search = ''">Reset pencarian</button>
            </div>
          </div>
        </section>

        <!-- Wewenang & Kewenangan -->
        <section v-if="wewenangProvinsi.length || wewenangBukan.length || wewenangCatatan">
          <h2 class="font-display font-bold text-[20px] text-[#0F172A]">Wewenang &amp; Kewenangan</h2>
          <p class="text-[13px] text-[#64748B] mt-1">Pembagian urusan sesuai UU 23/2014</p>

          <div class="mt-5 grid md:grid-cols-2 gap-6">
            <div class="bg-white rounded-[20px] border border-[#E2E8F0] p-6 shadow-sm">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-xl bg-[#DCFCE7] border border-[#BBF7D0] text-[#16A34A] grid place-items-center">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <path d="M5 12l5 5L20 7" />
                  </svg>
                </div>
                <h3 class="font-bold text-[15px] text-[#0F172A]">Wewenang Provinsi (Disdikbud NTT)</h3>
              </div>
              <ul class="mt-5 space-y-3">
                <li v-for="(item, idx) in wewenangProvinsi" :key="idx" class="flex gap-3 text-[13px] leading-5 text-[#334155]">
                  <span class="w-5 h-5 rounded-full bg-[#F0FDF4] border border-[#BBF7D0] text-[#16A34A] grid place-items-center shrink-0 mt-0.5">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  {{ item }}
                </li>
              </ul>
            </div>

            <div class="bg-[#F8FAFC] rounded-[20px] border border-dashed border-[#CBD5E1] p-6">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-xl bg-white border border-[#E2E8F0] text-[#94A3B8] grid place-items-center">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M18 6L6 18M6 6l12 12" />
                  </svg>
                </div>
                <h3 class="font-bold text-[15px] text-[#475569]">Bukan Wewenang Provinsi</h3>
              </div>
              <ul class="mt-5 space-y-3">
                <li v-for="(item, idx) in wewenangBukan" :key="idx" class="flex gap-3 text-[13px] leading-5 text-[#64748B]">
                  <span class="w-5 h-5 rounded-full bg-white border border-[#E2E8F0] text-[#94A3B8] grid place-items-center shrink-0 mt-0.5">
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M18 6L6 18M6 6l12 12" />
                    </svg>
                  </span>
                  {{ item }}
                </li>
              </ul>
              <div v-if="wewenangCatatan" class="mt-5 p-3 rounded-xl bg-white border border-[#E2E8F0] text-[11px] leading-5 text-[#64748B]">
                <span class="font-bold text-[#0F172A]">Catatan:</span> {{ wewenangCatatan }}
              </div>
            </div>
          </div>
        </section>

        <!-- Struktur Tupoksi Visual -->
        <section v-if="showStruktur" class="bg-white rounded-[24px] border border-[#E2E8F0] shadow-sm p-6 md:p-8 overflow-x-auto">
          <div class="min-w-[720px]">
            <div class="flex items-center justify-between mb-8">
              <h2 class="font-display font-bold text-[18px] text-[#0F172A]">Struktur Tupoksi Visual</h2>
              <span class="px-3 py-1 rounded-full bg-[#F1F5F9] border border-[#E2E8F0] text-[11px] font-bold text-[#475569]">
                Hierarki SOTK • Pergub {{ pergubNomor }}
              </span>
            </div>

            <div v-if="bidangList.length || uptdList.length || cabangList.length" class="flex flex-col items-center">
              <div class="flex flex-col items-center">
                <div class="px-6 py-3 rounded-xl bg-[#0F172A] text-white font-bold text-[13px] tracking-wide shadow">GUBERNUR NTT</div>
                <div class="w-0.5 h-6 bg-[#CBD5E1]"></div>
              </div>
              <div class="flex flex-col items-center">
                <div class="px-8 py-3 rounded-xl bg-gradient-to-br from-[#0F4C75] to-[#2563EB] text-white font-bold text-[13px] shadow-md">
                  KEPALA DINAS PENDIDIKAN &amp; KEBUDAYAAN
                </div>
                <div class="w-0.5 h-6 bg-[#CBD5E1]"></div>
              </div>
              <div class="relative w-[84%] h-px bg-[#CBD5E1] hidden md:block">
                <div class="absolute -top-6 left-1/2 -translate-x-1/2 w-0.5 h-6 bg-[#CBD5E1]"></div>
              </div>

              <div class="w-full grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
                <div v-if="sekretariat" class="col-span-2 md:col-span-1 flex flex-col items-center">
                  <div class="w-full px-3 py-3 rounded-xl bg-[#FFF7ED] border border-[#FDBA74] text-center">
                    <div class="font-bold text-[12px] text-[#9A3412]">SEKRETARIAT</div>
                    <div class="text-[10px] text-[#C2410C] mt-1">
                      {{ sekretariat.seksi.length }} Subbag • {{ sekretariat.staf }} Peg
                    </div>
                  </div>
                  <div class="w-0.5 h-4 bg-[#CBD5E1]"></div>
                  <div class="flex gap-1 flex-wrap justify-center">
                    <span
                      v-for="(seksi, idx) in sekretariat.seksi"
                      :key="idx"
                      class="px-2 py-1 rounded-lg bg-white border border-[#E2E8F0] text-[10px] font-bold text-[#475569]"
                    >
                      {{ seksi.nama }}
                    </span>
                  </div>
                </div>

                <div v-for="(bidang, idx) in bidangUtama" :key="idx" class="flex flex-col items-center">
                  <div class="w-full px-1 py-3 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] text-center">
                    <div class="font-bold text-[11px] text-[#1E40AF] whitespace-pre-line leading-3">{{ shortBidang(bidang.nama) }}</div>
                    <div class="w-0.5 h-3 bg-[#BFDBFE] mx-auto my-1.5"></div>
                    <div class="text-[9px] text-[#3B82F6]">{{ bidang.seksi.length }} Seksi</div>
                  </div>
                </div>
              </div>

              <div class="mt-6 w-full grid grid-cols-2 gap-4">
                <div v-if="uptdList.length" class="rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-4 text-center">
                  <div class="text-[11px] font-black tracking-widest uppercase text-[#64748B]">UPTD</div>
                  <div class="mt-2 flex justify-center gap-2 flex-wrap">
                    <span
                      v-for="(uptd, idx) in uptdList"
                      :key="idx"
                      class="px-2 py-1 rounded-full bg-white border border-[#E2E8F0] text-[10px] font-bold text-[#475569]"
                    >
                      {{ uptd }}
                    </span>
                  </div>
                </div>
                <div v-if="cabangList.length" class="rounded-xl border border-[#0F4C75]/20 bg-[#F0F9FF] p-4 text-center">
                  <div class="text-[11px] font-black tracking-widest uppercase text-[#0F4C75]">Cabang Dinas {{ cabangList.length }} Wilayah</div>
                  <div class="mt-2 text-[11px] text-[#334155]">
                    {{ cabangList.map((c) => c.wilayah).filter(Boolean).join(' • ') }}
                  </div>
                </div>
              </div>
            </div>

            <div v-else-if="baganUrl" class="rounded-xl overflow-hidden border border-[#E2E8F0]">
              <img :src="baganUrl" alt="Bagan Struktur Organisasi" class="w-full h-auto object-contain max-h-[520px]" />
            </div>
          </div>
        </section>

        <!-- CTA Download -->
        <section class="relative rounded-[24px] overflow-hidden bg-gradient-to-br from-[#F59E0B] via-[#F97316] to-[#FB923C] p-1">
          <div class="rounded-[22px] bg-gradient-to-br from-[#FFF7ED] to-[#FFEDD5] p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div class="flex gap-4">
              <div class="w-12 h-12 rounded-2xl bg-[#0F172A] text-white grid place-items-center shrink-0 shadow">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <path d="M14 2v6h6" />
                  <path d="M16 13H8" />
                  <path d="M16 17H8" />
                  <path d="M10 9H8" />
                </svg>
              </div>
              <div>
                <h3 class="font-bold text-[18px] text-[#0F172A]">{{ cta.judul }}</h3>
                <p class="text-[13px] text-[#78350F] mt-1 leading-5 max-w-[520px]">{{ cta.deskripsi }}</p>
                <div class="mt-2 flex flex-wrap gap-2">
                  <span v-if="cta.badge" class="px-2 py-1 rounded-full bg-[#FEF3C7] border border-[#FDE68A] text-[10px] font-bold text-[#92400E]">{{ cta.badge }}</span>
                  <span v-if="cta.update" class="px-2 py-1 rounded-full bg-white border border-[#FDBA74] text-[10px] font-bold text-[#9A3412]">{{ cta.update }}</span>
                </div>
              </div>
            </div>

            <div class="flex gap-3 w-full md:w-auto">
              <a
                v-if="cta.primaryUrl"
                :href="cta.primaryUrl"
                target="_blank"
                rel="noopener"
                class="flex-1 md:flex-none h-11 px-5 rounded-full bg-[#0F172A] text-white text-[13px] font-bold flex items-center justify-center gap-2 hover:bg-black transition"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <path d="M7 10l5 5 5-5" />
                  <path d="M12 15V3" />
                </svg>
                {{ cta.primaryLabel }}
              </a>
              <a
                v-if="cta.secondaryUrl"
                :href="cta.secondaryUrl"
                target="_blank"
                rel="noopener"
                class="flex-1 md:flex-none h-11 px-5 rounded-full bg-white border border-[#FDBA74] text-[#9A3412] text-[13px] font-bold flex items-center justify-center gap-2 hover:bg-[#FFF7ED] transition"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <path d="M3 9h18M9 21V9" />
                </svg>
                {{ cta.secondaryLabel }}
              </a>
            </div>
          </div>
        </section>
      </template>
    </main>
  </div>
</template>

<script setup lang="ts">
import { TUPOKSI_DEFAULTS, normalizeBidang, normalizeFungsi, parseJsonArray } from '~/utils/profil-data'
import type { BidangItem, FungsiItem, PilarItem } from '~/utils/profil-data'

useSeoMeta({ title: 'Tugas Pokok & Fungsi' })

const localePath = useLocalePath()
const { data: settingsData, pending } = await useFetch<any>('/api/settings')

const settings = computed(() => settingsData.value || {})

const tupoksiConfigured = computed(() => {
  const s = settings.value
  return Boolean(
    (s.tugas_pokok && String(s.tugas_pokok).trim()) ||
    parseJsonArray(s.tupoksi_pilar_json).length ||
    parseJsonArray(s.fungsi_list_json).length ||
    parseJsonArray(s.dasar_hukum_json).length ||
    parseJsonArray(s.wewenang_provinsi_json).length ||
    parseJsonArray(s.wewenang_bukan_json).length ||
    parseJsonArray(s.uptd_json).length
  )
})

const namaDinas = computed(
  () => settings.value.nama_resmi || 'Dinas Pendidikan dan Kebudayaan Provinsi Nusa Tenggara Timur',
)
const pergubNomor = computed(() => settings.value.tupoksi_pergub_nomor || TUPOKSI_DEFAULTS.meta.nomor)
const pergubLabel = computed(() => String(pergubNomor.value).replace('/', ' Tahun '))
const pergubMulai = computed(() => settings.value.tupoksi_pergub_mulai || TUPOKSI_DEFAULTS.meta.mulai)
const fungsiCatatan = computed(() => settings.value.fungsi_catatan || TUPOKSI_DEFAULTS.meta.fungsiCatatan)
const tugasPokok = computed(
  () => settings.value.tugas_pokok || (tupoksiConfigured.value ? '' : TUPOKSI_DEFAULTS.tugasPokok),
)

const pilarList = computed(() => {
  const list = parseJsonArray<PilarItem>(settings.value.tupoksi_pilar_json)
  return list.length ? list : tupoksiConfigured.value ? [] : TUPOKSI_DEFAULTS.pilar
})
const fungsiList = computed<FungsiItem[]>(() => {
  const list = normalizeFungsi(settings.value.fungsi_list_json)
  return list.length ? list : tupoksiConfigured.value ? [] : TUPOKSI_DEFAULTS.fungsi
})

const dasarHukumList = computed(() => {
  const list = parseJsonArray<any>(settings.value.dasar_hukum_json).map((item) => ({
    nama: item?.nama ?? '',
    tahun: item?.tahun ?? '',
    deskripsi: item?.deskripsi ?? '',
    jenis: item?.jenis ?? '',
    file_url: item?.file_url ?? '',
    file_name: item?.file_name ?? '',
    ukuran: item?.ukuran ?? '',
  }))
  return list.length ? list : tupoksiConfigured.value ? [] : TUPOKSI_DEFAULTS.dasarHukum
})

const dasarHukumTahun = computed(() => {
  const years = dasarHukumList.value.map((item) => String(item.tahun)).filter(Boolean).sort()
  return years[years.length - 1] || new Date().getFullYear()
})

const bidangList = computed<BidangItem[]>(() => {
  return parseJsonArray<any>(settings.value.bidang_json).map(normalizeBidang).filter((b) => b.nama)
})

const search = ref('')
const openKey = ref<string | null>(null)

watch(bidangList, (list) => {
  if (!openKey.value && list.length) openKey.value = list[0]?.nama || null
}, { immediate: true })

const filteredBidang = computed(() => {
  const q = search.value.trim().toLowerCase()
  if (!q) return bidangList.value
  return bidangList.value.filter((bidang) => {
    const haystack = [
      bidang.nama,
      bidang.tugas,
      bidang.deskripsi,
      ...bidang.fungsi,
      ...bidang.seksi.map((seksi) => `${seksi.nama} ${seksi.deskripsi}`),
    ]
      .join(' ')
      .toLowerCase()
    return haystack.includes(q)
  })
})

const wewenangProvinsi = computed(() => {
  const list = parseJsonArray<string>(settings.value.wewenang_provinsi_json)
  return list.length ? list : tupoksiConfigured.value ? [] : TUPOKSI_DEFAULTS.wewenangProvinsi
})
const wewenangBukan = computed(() => {
  const list = parseJsonArray<string>(settings.value.wewenang_bukan_json)
  return list.length ? list : tupoksiConfigured.value ? [] : TUPOKSI_DEFAULTS.wewenangBukan
})
const wewenangCatatan = computed(
  () => settings.value.wewenang_catatan || (tupoksiConfigured.value ? '' : TUPOKSI_DEFAULTS.wewenangCatatan),
)
const uptdList = computed(() => {
  const list = parseJsonArray<string>(settings.value.uptd_json)
  return list.length ? list : tupoksiConfigured.value ? [] : TUPOKSI_DEFAULTS.uptd
})

const cabangList = computed(() => parseJsonArray<any>(settings.value.cabang_dinas_json))

const sekretariat = computed(() =>
  bidangList.value.find((bidang) => /sekretariat/i.test(bidang.nama)),
)
const bidangUtama = computed(() =>
  bidangList.value.filter((bidang) => bidang !== sekretariat.value),
)

const baganUrl = computed(() => settings.value.bagan_struktur_url || '')
const showStruktur = computed(
  () => bidangList.value.length > 0 || cabangList.value.length > 0 || uptdList.value.length > 0 || !!baganUrl.value,
)

const ctaSettings = computed<Record<string, any>>(() => {
  try {
    const parsed = JSON.parse(settings.value.tupoksi_cta_json || '{}')
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
})

const dokumenList = computed(() => parseJsonArray<any>(settings.value.dokumen_tupoksi_json))

const cta = computed(() => {
  const raw = ctaSettings.value
  return {
    judul: raw.judul || 'Download Dokumen Resmi Tupoksi',
    deskripsi:
      raw.deskripsi ||
      'Dokumen resmi Peraturan Gubernur dan Bagan Struktur Organisasi dan Tata Kerja Disdikbud NTT dalam format PDF.',
    badge: raw.badge || '',
    update: raw.update || '',
    primaryLabel: raw.primaryLabel || 'Pergub ' + pergubNomor.value,
    primaryUrl: raw.primaryUrl || dokumenList.value[0]?.url || '',
    secondaryLabel: raw.secondaryLabel || 'Bagan SOTK',
    secondaryUrl: raw.secondaryUrl || baganUrl.value,
  }
})

const pilarIcons: Record<string, string> = {
  pendidikan: 'M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5',
  kebudayaan: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
  'tata-kelola': 'M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z',
}

function pilarIcon(icon: string): string {
  return pilarIcons[icon] || pilarIcons.pendidikan!
}

function bidangExcerpt(bidang: BidangItem): string {
  const text = bidang.tugas || bidang.deskripsi
  return text.length > 72 ? `${text.slice(0, 72)}...` : text
}

function bidangBadge(bidang: BidangItem): string {
  return bidang.peg || (bidang.staf ? `${bidang.staf} Pegawai` : '')
}

function shortBidang(nama: string): string {
  return nama.replace(/^Bidang\s+/i, '').toUpperCase()
}
</script>
