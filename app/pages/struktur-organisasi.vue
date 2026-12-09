<template>
  <div class="min-h-screen bg-[var(--bg)] text-[var(--text)] selection:bg-[#2563EB]/20">
    <!-- Hero -->
    <PublikPageHero
      title="Struktur Organisasi"
      :crumbs="[{ label: 'Beranda', to: '/' }, { label: 'Profil', to: '/visi-misi' }, { label: 'Struktur Organisasi' }]"
      content-width="max-w-[760px]"
    >
      <template #subtitle>
        <p class="mt-3 text-[13.5px] md:text-[14.5px] leading-6 text-blue-100/90 font-medium">
          Susunan organisasi Dinas Pendidikan dan Kebudayaan Provinsi Nusa Tenggara Timur — {{ orgSummary }}
        </p>
      </template>

      <div class="mt-4 flex flex-wrap items-center gap-2.5 text-[11.5px]">
        <span class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/15 text-white text-[12px] font-semibold backdrop-blur">
          <span class="w-2 h-2 rounded-full bg-[#F59E0B]"></span>
          Periode {{ stats.periode }} • {{ stats.perda }}
        </span>
        <span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F59E0B] text-[#0F172A] text-[11px] font-bold">
          <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 6 9 17l-5-5" /></svg>
          Terverifikasi BKD NTT
        </span>
      </div>

      <template #aside>
        <div class="hidden md:flex items-center gap-3 self-end">
          <div class="px-4 py-3 rounded-2xl bg-white/10 border border-white/15 backdrop-blur text-white">
            <div class="text-[11px] uppercase tracking-widest opacity-70 font-bold">Total ASN</div>
            <div class="text-[22px] font-extrabold leading-none mt-1">{{ stats.total_asn }}</div>
            <div class="text-[11px] opacity-80">Pegawai Aktif</div>
          </div>
          <div class="px-4 py-3 rounded-2xl bg-white text-[#0F172A] shadow-xl">
            <div class="text-[11px] uppercase tracking-widest opacity-60 font-bold">Unit Kerja</div>
            <div class="text-[22px] font-extrabold leading-none mt-1">{{ stats.unit_kerja }}</div>
            <div class="text-[11px] opacity-70">Bidang + UPTD + Cabdin</div>
          </div>
        </div>
      </template>
    </PublikPageHero>

    <ProfilTabs active="struktur" />

    <main class="container-page py-10 md:py-14 space-y-14 md:space-y-20">
      <!-- Bagan Organisasi -->
      <section>
        <div class="bg-[var(--surface)] rounded-[24px] p-5 md:p-8 shadow-[0_8px_32px_rgba(15,23,42,0.04)] border border-[var(--border)] overflow-hidden">
          <div class="flex flex-wrap items-center justify-between gap-4 mb-8">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-xl bg-[#0F172A] text-white flex items-center justify-center">
                <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></svg>
              </div>
              <div>
                <h2 class="font-display text-[20px] md:text-[24px] font-bold text-[var(--text)] tracking-tight">Bagan Organisasi</h2>
                <p class="text-[12px] text-[var(--text-secondary)] -mt-0.5">Struktur hirarki Disdikbud NTT • Klik kotak untuk detail</p>
              </div>
            </div>
            <div class="flex items-center gap-2">
              <button
                v-if="baganUrl"
                type="button"
                class="inline-flex items-center gap-2 px-4 h-9 rounded-full border border-[var(--border)] bg-[var(--surface)] text-[13px] font-semibold hover:bg-[var(--surface-2)] transition"
                @click="downloadBagan"
              >
                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="M7 10l5 5 5-5" /><path d="M12 15V3" /></svg>
                Download PDF
              </button>
              <NuxtLink
                :to="localePath('/tugas-fungsi')"
                class="inline-flex items-center gap-2 px-4 h-9 rounded-full bg-[#0F172A] text-white text-[13px] font-semibold hover:bg-black transition"
              >
                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6" /></svg>
                Lihat Tupoksi
              </NuxtLink>
            </div>
          </div>

          <div class="relative rounded-[20px] bg-[var(--bg)] border border-[var(--border)] p-4 pt-12 md:p-8 md:pt-14 overflow-x-auto">
            <div class="min-w-[720px]">
              <div class="flex flex-col items-center">
                <!-- Kepala Dinas -->
                <div
                  class="relative w-[320px] rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#0F4C75] text-white p-5 shadow-[0_12px_24px_rgba(37,99,235,0.25)] border border-white/10 cursor-pointer hover:scale-[1.02] transition-transform"
                  tabindex="0"
                  @mouseenter="hovered = 'kadis'"
                  @mouseleave="hovered = null"
                  @focus="hovered = 'kadis'"
                  @blur="hovered = null"
                >
                  <div v-if="hovered === 'kadis'" class="absolute -top-10 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-full bg-[#0F172A] text-white text-[11px] font-semibold whitespace-nowrap z-10 shadow-lg">
                    Eselon {{ kadis.eselon }} • {{ stats.total_asn }} Pegawai • Pimpinan Tertinggi
                  </div>
                  <div class="flex items-center gap-4">
                    <div class="w-16 h-16 rounded-full bg-white text-[#2563EB] flex items-center justify-center font-black text-[20px] shadow-inner shrink-0">
                      {{ initials(kadis.nama) }}
                    </div>
                    <div class="min-w-0">
                      <div class="text-[11px] uppercase tracking-widest font-bold opacity-80">Kepala Dinas</div>
                      <div class="font-bold text-[15px] leading-tight mt-0.5">{{ kadis.nama }}</div>
                      <div class="text-[11px] opacity-80 mt-1">
                        {{ kadis.jabatan }}<span v-if="kadis.nip"> • NIP {{ kadis.nip }}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div class="w-px h-8 bg-[var(--border)]"></div>

                <!-- Sekretaris + Bidang -->
                <div class="w-full flex flex-col items-center">
                  <div class="w-[68%] h-px bg-[var(--border)] hidden md:block"></div>
                  <div class="w-full grid grid-cols-1 md:grid-cols-[280px_1fr] gap-6 md:gap-10 items-start justify-center">
                    <div class="flex flex-col items-center">
                      <div class="w-px h-6 bg-[var(--border)]"></div>
                      <div
                        class="relative w-[260px] rounded-2xl bg-[var(--surface)] border-2 border-[#2563EB]/20 p-4 shadow-sm hover:border-[#2563EB]/40 hover:shadow-md transition cursor-pointer"
                        tabindex="0"
                        @mouseenter="hovered = 'sekretaris'"
                        @mouseleave="hovered = null"
                        @focus="hovered = 'sekretaris'"
                        @blur="hovered = null"
                      >
                        <div v-if="hovered === 'sekretaris'" class="absolute -top-9 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-[#2563EB] text-white text-[11px] font-semibold whitespace-nowrap">
                          {{ sekretariatBidang?.staf || 0 }} Pegawai • Sekretariat
                        </div>
                        <div class="flex items-center gap-3">
                          <div class="w-12 h-12 rounded-full bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center font-bold">
                            {{ initials(sekretaris.nama) }}
                          </div>
                          <div class="min-w-0">
                            <div class="text-[11px] font-bold tracking-widest text-[#2563EB]">SEKRETARIS</div>
                            <div class="font-bold text-[13px] text-[var(--text)] leading-tight">{{ sekretaris.nama }}</div>
                          </div>
                        </div>
                      </div>

                      <template v-if="subbagList.length">
                        <div class="w-px h-4 bg-[var(--border)]"></div>
                        <div class="w-[220px] h-px bg-[var(--border)]"></div>
                        <div class="grid grid-cols-3 gap-2 mt-2 w-[280px]">
                          <div
                            v-for="(sub, si) in subbagList"
                            :key="si"
                            class="relative rounded-xl bg-[var(--surface)] border border-[var(--border)] p-2.5 text-center hover:border-[#2563EB] hover:shadow-sm transition cursor-pointer"
                            tabindex="0"
                            @mouseenter="hovered = 'sub-' + si"
                            @mouseleave="hovered = null"
                            @focus="hovered = 'sub-' + si"
                            @blur="hovered = null"
                          >
                            <div v-if="hovered === 'sub-' + si" class="absolute -top-7 left-1/2 -translate-x-1/2 px-2 py-1 rounded-full bg-[#0F172A] text-white text-[10px] whitespace-nowrap">
                              {{ sekretariatBidang?.staf || 0 }} Pegawai
                            </div>
                            <div class="text-[11px] font-bold text-[var(--text)] leading-tight">{{ sub.nama }}</div>
                            <div class="text-[10px] text-[var(--text-secondary)] mt-0.5">Subbag</div>
                          </div>
                        </div>
                      </template>
                    </div>

                    <div class="flex flex-col items-center md:items-stretch">
                      <div class="hidden md:block w-px h-6 bg-[var(--border)] self-center"></div>
                      <div class="mt-2 md:mt-0">
                        <div class="flex items-center gap-2 mb-3">
                          <div class="h-px flex-1 bg-[var(--border)] hidden md:block"></div>
                          <span class="text-[11px] font-bold tracking-widest text-[var(--text-secondary)] uppercase px-3 py-1 rounded-full bg-[var(--surface)] border border-[var(--border)]">
                            {{ bidangUtama.length }} Bidang Teknis
                          </span>
                          <div class="h-px flex-1 bg-[var(--border)] hidden md:block"></div>
                        </div>

                        <div v-if="bidangUtama.length" class="grid grid-cols-1 md:grid-cols-3 gap-3">
                          <div
                            v-for="(b, bi) in bidangUtama"
                            :key="bi"
                            class="group relative rounded-xl bg-[var(--surface)] border border-[var(--border)] p-3.5 hover:border-[#2563EB]/40 hover:shadow-[0_8px_20px_rgba(37,99,235,0.08)] transition cursor-pointer"
                            tabindex="0"
                            @mouseenter="hovered = 'bidang-' + bi"
                            @mouseleave="hovered = null"
                            @focus="hovered = 'bidang-' + bi"
                            @blur="hovered = null"
                          >
                            <div v-if="hovered === 'bidang-' + bi" class="absolute -top-8 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-full bg-[#2563EB] text-white text-[11px] font-semibold whitespace-nowrap shadow">
                              {{ b.staf }} Pegawai • {{ b.seksi.length }} Seksi
                            </div>
                            <div class="flex items-start justify-between gap-2">
                              <div class="w-9 h-9 rounded-xl bg-[var(--surface-2)] group-hover:bg-[#EFF6FF] flex items-center justify-center text-[#0F4C75] group-hover:text-[#2563EB] transition">
                                <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path :d="bidangIcon(b.nama)" /></svg>
                              </div>
                              <span class="text-[10px] px-2 py-0.5 rounded-full bg-[var(--surface-2)] text-[var(--text-secondary)] font-semibold">{{ b.staf }} Staf</span>
                            </div>
                            <div class="mt-2 font-bold text-[12px] leading-tight text-[var(--text)] line-clamp-2">{{ b.nama }}</div>
                            <div class="mt-1.5 flex gap-1 flex-wrap">
                              <span v-for="(seksi, si) in b.seksi.slice(0, 2)" :key="si" class="text-[10px] px-1.5 py-0.5 rounded bg-[var(--bg)] border border-[var(--border)] text-[var(--text-secondary)]">
                                {{ seksi.nama }}
                              </span>
                              <span v-if="b.seksi.length > 2" class="text-[10px] text-[#2563EB] font-semibold">+{{ b.seksi.length - 2 }} seksi</span>
                            </div>
                          </div>
                        </div>
                        <p v-else class="text-[12px] text-[var(--text-secondary)] text-center py-4">Belum ada data bidang.</p>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- UPTD & Cabang -->
                <div v-if="uptdList.length || cabangList.length" class="w-full mt-8 pt-6 border-t border-dashed border-[var(--border)]">
                  <div class="flex flex-wrap items-center justify-between gap-3 mb-3">
                    <div class="text-[11px] font-bold tracking-widest uppercase text-[var(--text-secondary)]">
                      UPTD &amp; Cabang Dinas • {{ uptdList.length }} UPTD + {{ cabangList.length }} Cabang
                    </div>
                    <div class="text-[11px] text-[var(--text-secondary)]">Total {{ uptdList.length + cabangList.length }} Unit Pelaksana</div>
                  </div>
                  <div class="grid grid-cols-1 md:grid-cols-[1.4fr_1fr] gap-4">
                    <div v-if="uptdList.length" class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-4">
                      <div class="text-[12px] font-bold text-[var(--text)] mb-2.5 flex items-center gap-2">
                        <svg class="w-4 h-4 text-[#2563EB]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-4h6v4" /></svg>
                        {{ uptdList.length }} UPTD
                      </div>
                      <div class="flex flex-wrap gap-1.5">
                        <span v-for="(uptd, ui) in uptdList" :key="ui" class="inline-flex px-2.5 py-1 rounded-full bg-[var(--bg)] border border-[var(--border)] text-[11px] font-medium text-[var(--text)] hover:border-[#2563EB]/30 hover:text-[#2563EB] transition cursor-default">{{ uptd }}</span>
                      </div>
                    </div>
                    <div v-if="cabangList.length" class="rounded-2xl bg-[#0F172A] text-white p-4 border border-white/10">
                      <div class="text-[12px] font-bold mb-2.5 flex items-center gap-2">
                        <svg class="w-4 h-4 text-[#F59E0B]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" /></svg>
                        {{ cabangList.length }} Cabang Dinas
                      </div>
                      <div class="flex flex-wrap gap-1.5">
                        <span v-for="(c, ci) in cabangList" :key="ci" class="px-2.5 py-1 rounded-full bg-white/10 border border-white/10 text-[11px] font-medium">{{ c.wilayah }}: {{ c.nama }}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div class="mt-4 flex flex-wrap gap-2 text-[11px] text-[var(--text-secondary)]">
                <span class="inline-flex items-center gap-1.5"><span class="w-3 h-3 rounded bg-[#2563EB]"></span> Kepala Dinas</span>
                <span class="inline-flex items-center gap-1.5"><span class="w-3 h-3 rounded bg-[var(--surface)] border-2 border-[#2563EB]/30"></span> Sekretaris &amp; Bidang</span>
                <span class="inline-flex items-center gap-1.5"><span class="w-3 h-3 rounded-full bg-[var(--surface-2)]"></span> UPTD &amp; Cabang</span>
                <span class="ml-auto hidden md:inline">Hover kotak untuk lihat jumlah pegawai • Garis menunjukkan alur koordinasi</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Pejabat Struktural -->
      <section>
        <div class="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <h2 class="font-display text-[22px] md:text-[28px] font-bold text-[var(--text)] tracking-tight">Pejabat Struktural</h2>
            <p class="text-[13px] text-[var(--text-secondary)] mt-1 max-w-[560px]">Daftar pejabat eselon II, III, dan IV di lingkungan Disdikbud NTT periode 2024-2029. Data terverifikasi BKD &amp; e-Kinerja.</p>
          </div>
          <div class="relative w-full md:w-[320px]">
            <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="6" /><path d="m21 21-4.3-4.3" /></svg>
            <input
              v-model="searchPejabat"
              type="text"
              name="cari-pejabat"
              aria-label="Cari pejabat"
              placeholder="Cari pejabat, jabatan, bidang..."
              class="w-full h-11 pl-10 pr-4 rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] text-[13px] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
            />
          </div>
        </div>

        <div v-if="pending" class="text-center text-[var(--text-secondary)] py-10 text-[13px]">Memuat data pejabat…</div>
        <div v-else-if="!filteredPejabat.length" class="rounded-2xl bg-[var(--surface)] border border-dashed border-[var(--border)] p-10 text-center text-[var(--text-secondary)] text-[13px]">
          Belum ada data pejabat.
        </div>
        <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
          <div
            v-for="(p, pi) in filteredPejabat"
            :key="pi"
            class="group bg-[var(--surface)] rounded-2xl p-5 md:p-6 border border-[var(--border)] hover:border-[#2563EB]/20 hover:shadow-[0_12px_32px_rgba(15,76,117,0.08)] transition-all"
          >
            <div class="flex items-start gap-4">
              <div class="w-16 h-16 rounded-full overflow-hidden shrink-0 flex items-center justify-center text-white font-black text-[18px] shadow-sm" :class="p.foto_url ? 'bg-[var(--surface-2)]' : pejabatColor(pi)">
                <img v-if="p.foto_url" :src="p.foto_url" :alt="p.nama" class="w-full h-full object-cover" />
                <span v-else>{{ initials(p.nama) }}</span>
              </div>
              <div class="flex-1 min-w-0">
                <div class="flex items-start justify-between gap-2">
                  <h3 class="font-bold text-[16px] md:text-[18px] leading-tight text-[var(--text)]">{{ p.nama }}</h3>
                  <span v-if="p.eselon" class="shrink-0 px-2 py-0.5 rounded-full bg-[var(--bg)] border border-[var(--border)] text-[10px] font-bold tracking-wide text-[var(--text)]">Eselon {{ p.eselon }}</span>
                </div>
                <div class="mt-1 text-[13px] font-semibold text-[#2563EB] leading-tight">{{ p.jabatan }}</div>
                <div v-if="p.nip" class="mt-1 text-[11px] text-[var(--text-secondary)]">NIP {{ p.nip }}</div>
                <div v-if="pejabatBidang(p)" class="mt-2 inline-flex px-2 py-0.5 rounded-full bg-[#EFF6FF] text-[#2563EB] text-[11px] font-semibold border border-blue-100">
                  {{ pejabatBidang(p) }}
                </div>
              </div>
            </div>

            <div v-if="p.email || p.telepon" class="mt-4 grid grid-cols-1 gap-2 text-[12px]">
              <div v-if="p.email" class="flex items-center gap-2 text-[var(--text-secondary)]">
                <svg class="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 6-10 7L2 6" /></svg>
                <span class="truncate">{{ p.email }}</span>
              </div>
              <div v-if="p.telepon" class="flex items-center gap-2 text-[var(--text-secondary)]">
                <svg class="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.87.3 1.72.54 2.55a2 2 0 0 1-.45 2.11L8 9.5a16 16 0 0 0 6 6l1.12-1.2a2 2 0 0 1 2.11-.45c.83.24 1.68.42 2.55.54A2 2 0 0 1 22 16.92z" /></svg>
                <span>{{ p.telepon }}</span>
              </div>
            </div>

            <div class="mt-4 flex items-center gap-2">
              <button type="button" class="flex-1 h-9 rounded-full bg-[#0F172A] text-white text-[12px] font-semibold hover:bg-black transition inline-flex items-center justify-center gap-1.5" @click="openProfile(p, pi)">
                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
                Lihat Profil
              </button>
              <NuxtLink :to="localePath('/tugas-fungsi')" class="flex-1 h-9 rounded-full border border-[var(--border)] bg-[var(--surface)] text-[12px] font-semibold hover:bg-[var(--surface-2)] transition inline-flex items-center justify-center gap-1.5">
                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6" /></svg>
                Tupoksi
              </NuxtLink>
            </div>
          </div>
        </div>
      </section>

      <!-- Rincian Bidang & Seksi -->
      <section v-if="bidangList.length">
        <div class="flex items-center gap-3 mb-6">
          <div class="w-10 h-10 rounded-xl bg-[#F59E0B] text-[#0F172A] flex items-center justify-center font-black">≡</div>
          <div>
            <h2 class="font-display text-[22px] md:text-[26px] font-bold text-[var(--text)]">Rincian Bidang &amp; Seksi</h2>
            <p class="text-[12px] text-[var(--text-secondary)] -mt-0.5">Klik untuk melihat deskripsi, seksi, staf dan program unggulan tiap bidang</p>
          </div>
        </div>

        <div class="grid grid-cols-1 gap-3">
          <div
            v-for="(b, bi) in bidangList"
            :key="bi"
            class="rounded-[18px] border bg-[var(--surface)] transition-all"
            :class="openBidang === bi ? 'border-[#2563EB]/30 shadow-[0_8px_24px_rgba(37,99,235,0.08)]' : 'border-[var(--border)] hover:border-[var(--text-muted)]'"
          >
            <button type="button" class="w-full flex items-center justify-between gap-4 p-4 md:p-5 text-left" @click="openBidang = openBidang === bi ? null : bi">
              <div class="flex items-center gap-3 md:gap-4 min-w-0">
                <div class="w-11 h-11 rounded-xl flex items-center justify-center transition shrink-0" :class="openBidang === bi ? 'bg-[#2563EB] text-white' : 'bg-[var(--bg)] text-[#0F4C75] border border-[var(--border)]'">
                  <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path :d="bidangIcon(b.nama)" /></svg>
                </div>
                <div class="min-w-0">
                  <div class="font-bold text-[14px] md:text-[15px] text-[var(--text)]">{{ b.nama }}</div>
                  <div class="mt-1 flex flex-wrap gap-1.5">
                    <span class="text-[11px] px-2 py-0.5 rounded-full bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text-secondary)]">{{ b.staf }} Staf</span>
                    <span class="text-[11px] px-2 py-0.5 rounded-full bg-[#EFF6FF] border border-blue-100 text-[#2563EB]">{{ b.seksi.length }} Seksi</span>
                    <span v-if="b.kontak" class="hidden md:inline text-[11px] text-[var(--text-secondary)]">{{ b.kontak }}</span>
                  </div>
                </div>
              </div>
              <span class="w-8 h-8 rounded-full border flex items-center justify-center transition shrink-0" :class="openBidang === bi ? 'bg-[#0F172A] text-white border-[#0F172A] rotate-180' : 'bg-[var(--surface)] text-[var(--text-secondary)] border-[var(--border)]'">
                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m6 9 6 6 6-6" /></svg>
              </span>
            </button>

            <div v-if="openBidang === bi" class="px-4 md:px-5 pb-5 pt-0">
              <div class="rounded-2xl bg-[var(--bg)] border border-[var(--border)] p-4 md:p-5 grid grid-cols-1 md:grid-cols-[1.2fr_0.8fr] gap-5">
                <div>
                  <div class="text-[12px] font-bold tracking-widest uppercase text-[var(--text-secondary)]">Deskripsi Bidang</div>
                  <p class="mt-2 text-[13px] leading-relaxed text-[var(--text)]">{{ b.deskripsi || b.tugas }}</p>

                  <div v-if="b.seksi.length" class="mt-4">
                    <div class="text-[12px] font-bold tracking-widest uppercase text-[var(--text-secondary)]">{{ b.seksi.length }} Seksi di Dalamnya</div>
                    <div class="mt-2 grid grid-cols-1 gap-2">
                      <div v-for="(seksi, si) in b.seksi" :key="si" class="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-[12px] font-medium text-[var(--text)]">
                        <span class="w-1.5 h-1.5 rounded-full bg-[#2563EB] shrink-0"></span>
                        <span>{{ seksi.nama }}</span>
                        <span v-if="seksi.deskripsi" class="text-[11px] font-normal text-[var(--text-muted)]">— {{ seksi.deskripsi }}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div class="space-y-4">
                  <div class="rounded-xl bg-[var(--surface)] border border-[var(--border)] p-3.5">
                    <div class="text-[11px] font-bold uppercase tracking-widest text-[var(--text-secondary)]">Jumlah Staf</div>
                    <div class="mt-1 flex items-baseline gap-2">
                      <span class="text-[28px] font-black text-[var(--text)]">{{ b.staf }}</span>
                      <span class="text-[12px] text-[var(--text-secondary)]">ASN Aktif</span>
                    </div>
                    <div class="mt-2 h-1.5 w-full bg-[var(--surface-2)] rounded-full overflow-hidden">
                      <div class="h-full bg-[#2563EB] rounded-full" :style="{ width: `${60 + (b.staf % 40)}%` }"></div>
                    </div>
                  </div>

                  <div v-if="b.program.length" class="rounded-xl bg-[#0F172A] text-white p-3.5">
                    <div class="text-[11px] font-bold uppercase tracking-widest opacity-60">Program Unggulan</div>
                    <ul class="mt-2 space-y-1.5">
                      <li v-for="(program, pi) in b.program" :key="pi" class="flex gap-2 text-[12px] leading-snug">
                        <span class="text-[#F59E0B] mt-0.5">•</span>
                        <span class="opacity-90">{{ program }}</span>
                      </li>
                    </ul>
                    <div v-if="b.kontak" class="mt-3 pt-3 border-t border-white/10 flex items-center gap-2 text-[11px]">
                      <svg class="w-3.5 h-3.5 opacity-60" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 6-10 7L2 6" /></svg>
                      <span class="opacity-80">{{ b.kontak }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Cabang Dinas -->
      <section v-if="cabangList.length">
        <div class="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <h2 class="font-display text-[22px] md:text-[26px] font-bold text-[var(--text)]">Cabang Dinas {{ cabangList.length }} Wilayah</h2>
            <p class="text-[12px] md:text-[13px] text-[var(--text-secondary)] mt-1 max-w-[620px]">
              Koordinator wilayah untuk SMA/SMK/SLB Negeri &amp; Swasta se-NTT. Masing-masing cabang membawahi 2-4 kabupaten.
            </p>
          </div>
          <NuxtLink :to="localePath('/kontak')" class="hidden md:inline-flex items-center h-9 px-4 rounded-full bg-[var(--surface)] border border-[var(--border)] text-[12px] font-semibold hover:bg-[var(--surface-2)]">
            <svg class="w-4 h-4 mr-1.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" /></svg>
            Lihat Peta Sebaran
          </NuxtLink>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div v-for="(c, ci) in cabangList" :key="ci" class="group rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-4 hover:shadow-[0_8px_24px_rgba(15,23,42,0.06)] hover:border-[#2563EB]/20 transition">
            <div class="flex items-start justify-between">
              <div class="min-w-0">
                <div class="text-[11px] font-bold tracking-widest uppercase text-[#2563EB]">{{ c.wilayah }}</div>
                <div class="mt-0.5 font-bold text-[14px] text-[var(--text)] leading-tight">{{ c.nama || c.area }}</div>
                <div class="text-[11px] text-[var(--text-secondary)] mt-0.5">{{ c.kabupaten || c.kab }}</div>
              </div>
              <div class="w-10 h-10 rounded-full bg-[var(--bg)] border border-[var(--border)] flex items-center justify-center font-bold text-[13px] text-[var(--text)] group-hover:bg-[#0F172A] group-hover:text-white transition shrink-0">
                {{ initials(c.koordinator || c.kepala || '') }}
              </div>
            </div>
            <div v-if="c.alamat" class="mt-3 flex items-start gap-2 text-[11px] text-[var(--text-secondary)] leading-snug">
              <svg class="w-3.5 h-3.5 text-[var(--text-muted)] mt-0.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" /></svg>
              <span>{{ c.alamat }}</span>
            </div>
            <div class="mt-3 flex items-center justify-between">
              <div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0F172A] text-white text-[11px] font-semibold">
                <svg class="w-3.5 h-3.5 text-[#F59E0B]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-4h6v4" /></svg>
                {{ c.sekolah || 0 }} sekolah
              </div>
              <NuxtLink :to="localePath('/kontak')" class="text-[11px] font-semibold text-[#2563EB] hover:underline">Kontak</NuxtLink>
            </div>
          </div>
        </div>
      </section>

      <!-- Alamat & Kontak -->
      <section>
        <div class="rounded-[24px] bg-[#0F172A] text-white p-5 md:p-8 border border-white/10 relative overflow-hidden">
          <div class="absolute inset-0 tenun-pattern opacity-20"></div>
          <div class="absolute -top-20 -right-20 w-[380px] h-[380px] rounded-full bg-[#2563EB]/20 blur-[60px]"></div>
          <div class="relative grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
            <div>
              <div class="w-10 h-10 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center">
                <svg class="w-5 h-5 text-[#F59E0B]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" /></svg>
              </div>
              <div class="mt-3 font-bold text-[15px]">Alamat Kantor</div>
              <p class="mt-1.5 text-[13px] leading-relaxed text-white/80">{{ office.alamat }}</p>
              <div class="mt-3 inline-flex px-2.5 py-1 rounded-full bg-white/10 border border-white/10 text-[11px]">
                Koordinat: {{ office.lat }}, {{ office.lng }}
              </div>
            </div>
            <div>
              <div class="w-10 h-10 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center">
                <svg class="w-5 h-5 text-[#F59E0B]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
              </div>
              <div class="mt-3 font-bold text-[15px]">Jam Operasional</div>
              <div class="mt-1.5 space-y-1 text-[13px] text-white/80">
                <div v-for="jam in jamGroups" :key="jam.label" class="flex justify-between gap-3">
                  <span>{{ jam.label }}</span>
                  <span class="font-semibold text-white">{{ jam.jam }}</span>
                </div>
                <div class="text-[11px] text-white/60 mt-1">Istirahat 12:00 - 13:00 WITA • Pelayanan PPID tetap buka</div>
              </div>
            </div>
            <div>
              <div class="w-10 h-10 rounded-xl bg-[#F59E0B] text-[#0F172A] flex items-center justify-center">
                <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.87.3 1.72.54 2.55a2 2 0 0 1-.45 2.11L8 9.5a16 16 0 0 0 6 6l1.12-1.2a2 2 0 0 1 2.11-.45c.83.24 1.68.42 2.55.54A2 2 0 0 1 22 16.92z" /></svg>
              </div>
              <div class="mt-3 font-bold text-[15px]">Call Center &amp; Email</div>
              <div class="mt-1.5 space-y-1.5 text-[13px]">
                <a :href="`tel:${office.telepon}`" class="flex items-center gap-2 hover:text-white">
                  <svg class="w-4 h-4 text-white/60" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.87.3 1.72.54 2.55a2 2 0 0 1-.45 2.11L8 9.5a16 16 0 0 0 6 6l1.12-1.2a2 2 0 0 1 2.11-.45c.83.24 1.68.42 2.55.54A2 2 0 0 1 22 16.92z" /></svg>
                  {{ office.telepon }}
                </a>
                <a :href="`mailto:${office.email}`" class="flex items-center gap-2 hover:text-white">
                  <svg class="w-4 h-4 text-white/60" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 6-10 7L2 6" /></svg>
                  {{ office.email }}
                </a>
                <a v-if="office.whatsapp" :href="`https://wa.me/${office.whatsapp.replace(/[^0-9]/g, '')}`" target="_blank" rel="noopener" class="flex items-center gap-2 hover:text-white">
                  <svg class="w-4 h-4 text-white/60" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" /></svg>
                  WhatsApp {{ office.whatsapp }}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>

    <!-- Modal Profil Pejabat -->
    <div v-if="selectedPejabat" class="fixed inset-0 z-[100] flex items-end md:items-center justify-center p-0 md:p-4">
      <div class="absolute inset-0 bg-[#0F172A]/60 backdrop-blur-sm" @click="selectedPejabat = null"></div>
      <div ref="pejabatRef" role="dialog" aria-modal="true" :aria-label="selectedPejabat?.nama || 'Profil Pejabat'" tabindex="-1" class="relative w-full md:max-w-[520px] bg-[var(--surface)] rounded-t-[24px] md:rounded-[24px] shadow-2xl border border-[var(--border)] overflow-hidden max-h-[92vh] overflow-y-auto">
        <button type="button" class="absolute right-4 top-4 w-8 h-8 rounded-full bg-[var(--surface-2)] hover:bg-[var(--border)] flex items-center justify-center z-10" aria-label="Tutup" @click="selectedPejabat = null">
          <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18M6 6l12 12" /></svg>
        </button>
        <div class="p-6 md:p-8">
          <div class="flex gap-4">
            <div class="w-20 h-20 rounded-full text-white flex items-center justify-center font-black text-[22px] shrink-0" :class="selectedPejabatColor">
              {{ initials(selectedPejabat.nama) }}
            </div>
            <div class="min-w-0">
              <div class="px-2.5 py-0.5 rounded-full bg-[#EFF6FF] border border-blue-100 text-[#2563EB] text-[11px] font-bold inline-flex">
                <span v-if="selectedPejabat.eselon">Eselon {{ selectedPejabat.eselon }} • </span>{{ pejabatBidang(selectedPejabat) }}
              </div>
              <h3 class="mt-2 font-display font-bold text-[20px] leading-tight text-[var(--text)]">{{ selectedPejabat.nama }}</h3>
              <div class="text-[13px] font-semibold text-[#2563EB] mt-1">{{ selectedPejabat.jabatan }}</div>
              <div v-if="selectedPejabat.nip" class="text-[11px] text-[var(--text-secondary)] mt-1">NIP {{ selectedPejabat.nip }}</div>
            </div>
          </div>

          <div class="mt-6 grid grid-cols-2 gap-3">
            <div class="rounded-xl bg-[var(--bg)] border border-[var(--border)] p-3">
              <div class="text-[11px] uppercase tracking-widest font-bold text-[var(--text-secondary)]">Email Dinas</div>
              <div class="mt-1 text-[12px] font-medium text-[var(--text)] break-all">{{ selectedPejabat.email || '-' }}</div>
            </div>
            <div class="rounded-xl bg-[var(--bg)] border border-[var(--border)] p-3">
              <div class="text-[11px] uppercase tracking-widest font-bold text-[var(--text-secondary)]">Telepon</div>
              <div class="mt-1 text-[12px] font-medium text-[var(--text)]">{{ selectedPejabat.telepon || '-' }}</div>
            </div>
          </div>

          <div class="mt-6 rounded-xl bg-[#0F172A] text-white p-4">
            <div class="text-[11px] uppercase tracking-widest font-bold opacity-60">Tupoksi Singkat</div>
            <p class="mt-2 text-[12px] leading-relaxed opacity-90">{{ profileSummary(selectedPejabat) }}</p>
          </div>

          <div class="mt-6 flex gap-2">
            <NuxtLink :to="localePath('/tugas-fungsi')" class="flex-1 h-10 rounded-full bg-[#2563EB] text-white text-[13px] font-semibold hover:bg-[#1d4ed8] inline-flex items-center justify-center">Buka Tupoksi</NuxtLink>
            <button type="button" class="flex-1 h-10 rounded-full border border-[var(--border)] text-[13px] font-semibold hover:bg-[var(--surface-2)]" @click="selectedPejabat = null">Tutup</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { normalizeBidang, parseJsonArray } from '~/utils/profil-data'
import type { BidangItem } from '~/utils/profil-data'

const localePath = useLocalePath()
const { data: settingsData, pending } = await useFetch<any>('/api/settings')

const settings = computed(() => settingsData.value || {})
const baganUrl = computed(() => settings.value.bagan_struktur_url || '')

const stats = computed(() => {
  let parsed: any = {}
  try { parsed = JSON.parse(settings.value.struktur_stats_json || '{}') } catch {}
  return {
    total_asn: Number(parsed.total_asn) || 412,
    unit_kerja: Number(parsed.unit_kerja) || 23,
    periode: parsed.periode || '2024-2029',
    perda: parsed.perda || 'Perda No. 4 Tahun 2023',
  }
})

const bidangList = computed<BidangItem[]>(() => {
  return parseJsonArray<any>(settings.value.bidang_json).map(normalizeBidang).filter((b) => b.nama)
})

const sekretariatBidang = computed(() => bidangList.value.find((b) => /sekretariat/i.test(b.nama)))
const subbagList = computed(() => sekretariatBidang.value?.seksi.slice(0, 3) ?? [])
const bidangUtama = computed(() => bidangList.value.filter((b) => b !== sekretariatBidang.value))
const cabangList = computed(() => parseJsonArray<any>(settings.value.cabang_dinas_json))
const uptdList = computed(() => parseJsonArray<string>(settings.value.uptd_json))

const orgSummary = computed(() => {
  const parts: string[] = []
  if (bidangUtama.value.length) parts.push(`${bidangUtama.value.length} Bidang`)
  if (subbagList.value.length) parts.push(`${subbagList.value.length} Subbag`)
  if (uptdList.value.length) parts.push(`${uptdList.value.length} UPTD`)
  if (cabangList.value.length) parts.push(`${cabangList.value.length} Cabang Dinas`)
  return parts.length ? parts.join(', ') : 'Struktur organisasi terbaru'
})

const pejabatList = computed(() => {
  return parseJsonArray<any>(settings.value.struktur_json)
    .map((item) => ({
      nama: item?.nama ?? '',
      jabatan: item?.jabatan ?? '',
      nip: item?.nip ?? '',
      eselon: item?.eselon ?? '',
      unit: item?.unit ?? item?.bidang ?? '',
      bidang: item?.unit ?? item?.bidang ?? deriveBidang(item?.jabatan ?? ''),
      email: item?.email ?? '',
      telepon: item?.telepon ?? '',
      foto_url: item?.foto_url ?? '',
      periode: item?.periode ?? '',
      status: item?.status ?? 'Aktif',
      tampil: item?.tampil ?? true,
    }))
    .filter((item) => item.tampil !== false && item.nama)
})

const pimpinan = computed(() => {
  try {
    const parsed = JSON.parse(settings.value.pimpinan_json || '{}')
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
})

const kadis = computed(() => {
  const found = pejabatList.value.find((p) => /kepala dinas/i.test(p.jabatan))
  const source: any = found || pimpinan.value
  return {
    nama: source?.nama || 'Kepala Dinas',
    jabatan: source?.jabatan || 'Kepala Dinas',
    nip: source?.nip || '',
    eselon: source?.eselon || 'II.a',
    unit: found?.unit || 'Pimpinan',
    bidang: found?.bidang || 'Pimpinan',
    email: source?.email || source?.kontak?.email || '',
    telepon: source?.telepon || source?.kontak?.telepon || '',
    foto_url: source?.foto_url || '',
  }
})

const sekretaris = computed(() => {
  const found = pejabatList.value.find((p) => /sekretaris/i.test(p.jabatan))
  return {
    nama: found?.nama || 'Sekretaris Dinas',
    jabatan: found?.jabatan || 'Sekretaris Dinas',
    nip: found?.nip || '',
    eselon: found?.eselon || 'III.a',
    unit: found?.unit || 'Sekretariat',
    bidang: found?.bidang || 'Sekretariat',
    email: found?.email || '',
    telepon: found?.telepon || '',
    foto_url: found?.foto_url || '',
  }
})

const searchPejabat = ref('')
const filteredPejabat = computed(() => {
  const q = searchPejabat.value.trim().toLowerCase()
  if (!q) return pejabatList.value
  return pejabatList.value.filter((p) => {
    return [p.nama, p.jabatan, pejabatBidang(p), p.nip]
      .join(' ')
      .toLowerCase()
      .includes(q)
  })
})

const openBidang = ref<number | null>(0)
const hovered = ref<string | null>(null)
const selectedPejabat = ref<any>(null)
const selectedPejabatColor = ref('bg-[#2563EB]')

const pejabatRef = ref<HTMLElement | null>(null)
useScrollLock(() => Boolean(selectedPejabat.value))
useFocusTrap(() => Boolean(selectedPejabat.value), pejabatRef)

const pejabatColors = [
  'bg-[#2563EB]',
  'bg-[#0F4C75]',
  'bg-[#7C3AED]',
  'bg-[#059669]',
  'bg-[#DB2777]',
  'bg-[#F59E0B]',
  'bg-[#9333EA]',
  'bg-[#475569]',
  'bg-[#334155]',
  'bg-[#0EA5E9]',
]

function pejabatColor(index: number): string {
  return pejabatColors[index % pejabatColors.length] || pejabatColors[0]!
}

function openProfile(pejabat: any, index: number) {
  selectedPejabat.value = pejabat
  selectedPejabatColor.value = pejabatColor(index)
}

function initials(name: string): string {
  if (!name) return '?'
  const parts = name.trim().split(/\s+/)
  if (parts.length === 1) return parts[0]!.charAt(0).toUpperCase()
  return ((parts[0]?.charAt(0) || '') + (parts[parts.length - 1]?.charAt(0) || '')).toUpperCase()
}

function deriveBidang(jabatan: string): string {
  const j = jabatan.toLowerCase()
  if (j.includes('kepala dinas')) return 'Pimpinan'
  if (j.includes('sekretaris')) return 'Sekretariat'
  if (j.includes('paud') || j.includes('pnf')) return 'PAUD & PNF'
  if (j.includes('sekolah dasar') || /\bsd\b/.test(j)) return 'Sekolah Dasar'
  if (j.includes('smp')) return 'SMP'
  if (j.includes('sma')) return 'SMA'
  if (j.includes('smk')) return 'SMK'
  if (j.includes('budaya')) return 'Kebudayaan'
  if (j.includes('gtk') || j.includes('guru')) return 'GTK'
  return ''
}

function pejabatBidang(pejabat: any): string {
  return pejabat?.unit || pejabat?.bidang || deriveBidang(pejabat?.jabatan || '') || 'Umum'
}

function profileSummary(pejabat: any): string {
  const bidang = pejabatBidang(pejabat).toLowerCase()
  const jumlah = `${stats.value.total_asn} pegawai`
  return `Memimpin pelaksanaan urusan pemerintahan bidang ${bidang} sesuai peraturan perundang-undangan, mengoordinasikan ${jumlah}, dan bertanggung jawab kepada Kepala Dinas.`
}

const bidangIconPaths: Record<string, string> = {
  paud: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20M4 19.5V5a2 2 0 0 1 2-2h14v14H6.5A2.5 2.5 0 0 0 4 19.5z',
  sd: 'M12 2 2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5',
  smp: 'M3 21h18M5 21V9l7-4 7 4v12M9 21v-6h6v6',
  sma: 'M22 10 12 5 2 10l10 5 10-5zM6 12v5c0 1 3 3 6 3s6-2 6-3v-5',
  smk: 'M14.7 6.3a4 4 0 0 0-5 5L3 18l3 3 6.7-6.7a4 4 0 0 0 5-5l-2.3 2.3-2-2z',
  budaya: 'M12 3a9 9 0 1 0 0 18h1.5a2.5 2.5 0 0 0 0-5H12a2 2 0 0 1 0-4h4a5 5 0 0 0 0-10h-4zM7.5 8.5h.01M9.5 6.5h.01M12 6h.01',
  gtk: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
  sekretariat: 'M20 7H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2zM16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16',
  default: 'M3 21h18M5 21V7l7-4 7 4v14M9 21v-4h6v4',
}

function bidangIcon(nama: string): string {
  const n = nama.toLowerCase()
  if (n.includes('paud') || n.includes('pnf')) return bidangIconPaths.paud!
  if (n.includes('sekolah dasar') || /\bsd\b/.test(n)) return bidangIconPaths.sd!
  if (n.includes('smp')) return bidangIconPaths.smp!
  if (n.includes('sma')) return bidangIconPaths.sma!
  if (n.includes('smk')) return bidangIconPaths.smk!
  if (n.includes('budaya')) return bidangIconPaths.budaya!
  if (n.includes('gtk') || n.includes('guru')) return bidangIconPaths.gtk!
  if (n.includes('sekretariat')) return bidangIconPaths.sekretariat!
  return bidangIconPaths.default!
}

const office = computed(() => ({
  alamat: settings.value.alamat || 'Jl. Polisi Militer No. 2, Oebobo, Kota Kupang, Nusa Tenggara Timur 85111',
  telepon: settings.value.telepon || '(0380) 821234',
  email: settings.value.email_kontak || 'disdikbud@nttprov.go.id',
  whatsapp: settings.value.whatsapp || '',
  lat: settings.value.koordinat_lat || '-10.1772',
  lng: settings.value.koordinat_lng || '123.6070',
}))

const jamOperasional = computed(() => parseJsonArray<any>(settings.value.jam_operasional_json))
const jamGroups = computed(() => {
  const active = jamOperasional.value.filter((j) => j?.aktif && j?.mulai && j?.selesai)
  const byDay = new Map(active.map((j) => [String(j.hari).toLowerCase(), j]))
  const same = (a: any, b: any) => a.mulai === b.mulai && a.selesai === b.selesai
  const groups: { label: string; jam: string }[] = []
  const firstFour = ['Senin', 'Selasa', 'Rabu', 'Kamis']
    .map((day) => byDay.get(day.toLowerCase()))
    .filter(Boolean) as any[]

  if (firstFour.length === 4 && firstFour.every((j) => same(j, firstFour[0]))) {
    groups.push({ label: 'Senin - Kamis', jam: `${firstFour[0]!.mulai} - ${firstFour[0]!.selesai} WITA` })
  } else {
    firstFour.forEach((j) => groups.push({ label: j.hari, jam: `${j.mulai} - ${j.selesai} WITA` }))
  }

  ;['Jumat', 'Sabtu', 'Minggu'].forEach((day) => {
    const j = byDay.get(day.toLowerCase())
    if (j) groups.push({ label: day, jam: `${j.mulai} - ${j.selesai} WITA` })
  })

  if (!groups.length) {
    groups.push(
      { label: 'Senin - Kamis', jam: '07:30 - 15:30 WITA' },
      { label: 'Jumat', jam: '07:30 - 12:00 WITA' },
    )
  }
  return groups
})

function downloadBagan() {
  if (!baganUrl.value) return
  window.open(baganUrl.value, '_blank', 'noopener')
}

useSeoMeta({ title: 'Struktur Organisasi' })
</script>