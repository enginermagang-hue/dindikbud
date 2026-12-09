<template>
  <div class="min-h-screen bg-[var(--bg)]">
    <div v-if="pending" class="container-page py-16">
      <div class="h-8 w-40 rounded-lg bg-[var(--surface-2)] animate-pulse"></div>
      <div class="mt-6 h-56 rounded-[24px] bg-[var(--surface)] border border-[var(--border)] animate-pulse"></div>
    </div>

    <template v-else-if="item">
      <!-- Top bar -->
      <div class="bg-[var(--surface)] border-b border-[var(--border)]">
        <div class="container-page h-14 flex items-center justify-between gap-4">
          <div class="flex items-center gap-4 min-w-0">
            <NuxtLink
              :to="localePath('/layanan')"
              class="inline-flex items-center gap-2 h-9 px-3 rounded-full border border-[var(--border)] text-[12.5px] font-semibold text-[var(--text-secondary)] hover:border-[#93C5FD] hover:text-[#2563EB] transition shrink-0"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M19 12H5M11 18l-6-6 6-6" /></svg>
              Kembali ke Daftar Layanan
            </NuxtLink>
            <nav class="hidden md:flex items-center gap-2 text-[12px] text-[var(--text-muted)] min-w-0">
              <NuxtLink :to="localePath('/')" class="hover:text-[#2563EB]">Beranda</NuxtLink>
              <span>/</span>
              <NuxtLink :to="localePath('/layanan')" class="hover:text-[#2563EB]">Layanan</NuxtLink>
              <span>/</span>
              <span class="text-[var(--text-secondary)] font-semibold truncate">{{ item.title }}</span>
            </nav>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <button type="button" class="w-9 h-9 rounded-full border border-[var(--border)] text-[var(--text-secondary)] hover:text-[#2563EB] hover:border-[#93C5FD] transition grid place-items-center" aria-label="Bagikan" title="Bagikan" @click="share">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 17 17 7M17 7H9M17 7v8" /></svg>
            </button>
            <button type="button" class="w-9 h-9 rounded-full border transition grid place-items-center" :class="favorite ? 'border-amber-300 bg-amber-50 text-amber-500' : 'border-[var(--border)] text-[var(--text-secondary)] hover:text-amber-500 hover:border-amber-300'" aria-label="Favorit" title="Favorit" @click="toggleFavorite">
              <svg v-if="favorite" width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" /></svg>
              <svg v-else width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" /></svg>
            </button>
          </div>
        </div>
      </div>

      <div class="container-page py-7">
        <!-- Header -->
        <header>
          <div class="flex items-start gap-4">
            <div class="w-16 h-16 rounded-2xl grid place-items-center text-white text-[16px] font-black shadow-lg shrink-0 bg-gradient-to-br" :class="gradientFor(item.slug || item.id)">
              <img v-if="item.iconImageId" :src="`/api/media/${item.iconImageId}`" alt="" class="w-full h-full object-cover rounded-2xl" />
              <template v-else>{{ serviceInitials(item.title) }}</template>
            </div>
            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <span class="px-2.5 py-1 rounded-md bg-[var(--surface-2)] text-[10px] font-black tracking-[0.12em] text-[var(--text-secondary)] uppercase">{{ serviceCategoryLabel(meta) }}</span>
                <span class="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-100 text-[10px] font-black tracking-wider text-emerald-600 uppercase">{{ freeBadge(meta, item.cost) }}</span>
                <span v-if="meta.rating" class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-[10.5px] font-bold text-amber-700">
                  ⭐ {{ meta.rating.toFixed(1) }}<span class="font-medium text-amber-600/80">• {{ meta.reviewCount }} ulasan</span>
                </span>
              </div>
              <h1 class="font-display font-black text-[30px] md:text-[38px] leading-[1.05] tracking-tight text-[var(--text)] mt-2.5">
                {{ item.title }}
              </h1>
            </div>
          </div>

          <p v-if="item.description" class="mt-4 text-[14px] leading-7 text-[var(--text-secondary)] max-w-[760px]">{{ item.description }}</p>

          <div v-if="meta.legalBasis.length" class="mt-4 flex flex-wrap gap-2">
            <component
              :is="link.url ? 'a' : 'span'"
              v-for="link in meta.legalBasis"
              :key="link.label"
              :href="link.url || undefined"
              :target="link.url ? '_blank' : undefined"
              rel="noopener"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--surface)] border border-[var(--border)] text-[11px] font-semibold text-[var(--text-secondary)]"
            >
              <span class="text-[var(--text-muted)]">⚖</span>{{ link.label }}
            </component>
          </div>
        </header>

        <div class="mt-7 grid lg:grid-cols-[1.55fr_1fr] gap-7 items-start">
          <!-- Left: tabs -->
          <div class="min-w-0">
            <div id="layanan-tabs" class="sticky top-[var(--header-h)] z-20 bg-[var(--bg)]/95 backdrop-blur border-b border-[var(--border)]">
              <div class="flex items-center gap-1 overflow-x-auto">
                <button
                  v-for="tab in tabs"
                  :key="tab.key"
                  type="button"
                  class="relative h-11 px-3.5 text-[12.5px] font-semibold whitespace-nowrap transition-colors"
                  :class="activeTab === tab.key ? 'text-[#2563EB]' : 'text-[var(--text-secondary)] hover:text-[var(--text)]'"
                  @click="activeTab = tab.key"
                >
                  {{ tab.label }}
                  <span v-if="activeTab === tab.key" class="absolute bottom-0 left-2 right-2 h-0.5 rounded-full bg-[#2563EB]"></span>
                </button>
              </div>
            </div>

            <div class="bg-[var(--surface)] rounded-b-2xl border border-t-0 border-[var(--border)] p-6">
              <!-- Deskripsi -->
              <div v-if="activeTab === 'deskripsi'" class="space-y-7">
                <section>
                  <h3 class="font-display text-[18px] font-bold text-[var(--text)]">Apa itu {{ item.title }}?</h3>
                  <div v-if="item.content" class="prose-content mt-3" v-html="item.content"></div>
                  <p v-else class="mt-3 text-[13.5px] leading-7 text-[var(--text-secondary)]">{{ item.description }}</p>
                </section>

                <section v-if="meta.audience.length">
                  <h3 class="font-display text-[18px] font-bold text-[var(--text)]">Untuk siapa layanan ini?</h3>
                  <ul class="mt-3 space-y-2">
                    <li v-for="(who, i) in meta.audience" :key="i" class="flex items-start gap-2.5 text-[13px] leading-6 text-[var(--text-secondary)]">
                      <span class="mt-2 w-1.5 h-1.5 rounded-full bg-[#2563EB] shrink-0"></span>
                      {{ who }}
                    </li>
                  </ul>
                </section>

                <section v-if="meta.benefits.length">
                  <h3 class="font-display text-[18px] font-bold text-[var(--text)]">Manfaat</h3>
                  <div class="mt-3 grid sm:grid-cols-2 gap-2.5">
                    <div v-for="(benefit, i) in meta.benefits" :key="i" class="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
                      <span class="w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 grid place-items-center shrink-0 text-[10px] font-black"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M5 12l5 5L20 7" /></svg></span>
                      <span class="text-[12.5px] leading-5 text-[var(--text)]">{{ benefit }}</span>
                    </div>
                  </div>
                </section>
              </div>

              <!-- Persyaratan -->
              <div v-else-if="activeTab === 'persyaratan'">
                <h3 class="font-display text-[18px] font-bold text-[var(--text)]">Persyaratan</h3>
                <p class="mt-1 text-[12.5px] text-[var(--text-secondary)]">Lengkapi dokumen berikut sebelum mengajukan permohonan.</p>
                <ul v-if="requirements.length" class="mt-4 space-y-2.5">
                  <li v-for="(req, i) in requirements" :key="i" class="flex items-start gap-3 p-3 rounded-xl border border-[var(--border)] hover:border-emerald-200 hover:bg-emerald-50/40 transition">
                    <span class="w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 grid place-items-center shrink-0 mt-0.5 text-[10px] font-black"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M5 12l5 5L20 7" /></svg></span>
                    <span class="text-[13px] leading-6 text-[var(--text)]">{{ req }}</span>
                  </li>
                </ul>
                <EmptyTab v-else />
              </div>

              <!-- Prosedur -->
              <div v-else-if="activeTab === 'prosedur'">
                <h3 class="font-display text-[18px] font-bold text-[var(--text)]">Prosedur / Alur Layanan</h3>
                <p class="mt-1 text-[12.5px] text-[var(--text-secondary)]">Ikuti langkah berikut secara berurutan.</p>
                <ol v-if="steps.length" class="mt-4 space-y-4">
                  <li v-for="(step, i) in steps" :key="i" class="flex gap-3.5">
                    <div class="flex flex-col items-center shrink-0">
                      <span class="w-8 h-8 rounded-full bg-[#2563EB] text-white text-[12px] font-black grid place-items-center">{{ i + 1 }}</span>
                      <span v-if="i < steps.length - 1" class="w-px flex-1 bg-[var(--border)] my-1"></span>
                    </div>
                    <div class="pb-1">
                      <p class="font-bold text-[13.5px] text-[var(--text)]">{{ step.title }}</p>
                      <p v-if="step.description" class="mt-1 text-[12.5px] leading-6 text-[var(--text-secondary)]">{{ step.description }}</p>
                    </div>
                  </li>
                </ol>
                <EmptyTab v-else />
              </div>

              <!-- Biaya & Waktu -->
              <div v-else-if="activeTab === 'biaya'">
                <h3 class="font-display text-[18px] font-bold text-[var(--text)]">Biaya &amp; Waktu</h3>
                <div class="mt-4 grid sm:grid-cols-2 gap-3">
                  <div v-for="row in costRows" :key="row.label" class="rounded-xl border border-[var(--border)] p-4">
                    <div class="flex items-center gap-2 text-[11px] font-bold tracking-wider text-[var(--text-muted)] uppercase">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" v-html="statusIconSvg(row.icon)" />{{ row.label }}
                    </div>
                    <div class="mt-1.5 text-[15px] font-bold text-[var(--text)]">{{ row.value }}</div>
                  </div>
                </div>
              </div>

              <!-- Formulir -->
              <div v-else-if="activeTab === 'formulir'">
                <h3 class="font-display text-[18px] font-bold text-[var(--text)]">Formulir &amp; Lampiran</h3>
                <p class="mt-1 text-[12.5px] text-[var(--text-secondary)]">Unduh formulir yang dibutuhkan, lalu isi dan bawa saat pengajuan.</p>
                <ul v-if="attachments.length" class="mt-4 space-y-2">
                  <li v-for="a in attachments" :key="a.id || a.fileId">
                    <a :href="`/api/media/${a.fileId}?download=1`" target="_blank" rel="noopener" class="flex items-center gap-3 p-3 rounded-xl border border-[var(--border)] hover:border-[#93C5FD] hover:bg-blue-50/40 transition">
                      <span class="w-9 h-9 rounded-lg bg-red-50 text-red-600 grid place-items-center shrink-0">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6" /></svg>
                      </span>
                      <span class="flex-1 min-w-0">
                        <span class="block text-[12.5px] font-semibold text-[var(--text)] truncate">{{ a.name || a.fileId }}</span>
                        <span v-if="a.size" class="block text-[11px] text-[var(--text-muted)]">{{ formatSize(a.size) }}</span>
                      </span>
                      <span class="text-[11.5px] font-bold text-[#2563EB] shrink-0">Unduh</span>
                    </a>
                  </li>
                </ul>
                <EmptyTab v-else />
              </div>

              <!-- FAQ -->
              <div v-else-if="activeTab === 'faq'">
                <h3 class="font-display text-[18px] font-bold text-[var(--text)]">Pertanyaan Umum</h3>
                <div v-if="faqs.length" class="mt-4 space-y-2">
                  <details v-for="f in faqs" :key="f.id" class="group rounded-xl border border-[var(--border)] open:border-[#93C5FD] open:bg-blue-50/30">
                    <summary class="flex items-center justify-between gap-3 p-3.5 cursor-pointer list-none">
                      <span class="text-[13px] font-semibold text-[var(--text)]">{{ f.question }}</span>
                      <span class="text-[var(--text-muted)] group-open:rotate-180 transition">▾</span>
                    </summary>
                    <div class="px-3.5 pb-3.5 text-[12.5px] leading-6 text-[var(--text-secondary)]">{{ f.answer }}</div>
                  </details>
                </div>
                <EmptyTab v-else />
              </div>

              <!-- Ulasan -->
              <div v-else-if="activeTab === 'ulasan'">
                <h3 class="font-display text-[18px] font-bold text-[var(--text)]">Ulasan Masyarakat</h3>
                <div v-if="reviewStats.count" class="mt-4 flex flex-col sm:flex-row gap-5 rounded-2xl border border-[var(--border)] p-5">
                  <div class="text-center sm:w-40 shrink-0">
                    <div class="text-[40px] font-black leading-none text-[var(--text)]">{{ reviewStats.average.toFixed(1) }}</div>
                    <div class="mt-1 flex justify-center gap-0.5 text-amber-500">
                      <svg v-for="star in 5" :key="star" width="13" height="13" viewBox="0 0 24 24" :fill="star <= Math.round(reviewStats.average) ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="1.5"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" /></svg>
                    </div>
                    <div class="mt-1 text-[11.5px] text-[var(--text-secondary)]">{{ reviewStats.count }} ulasan</div>
                  </div>
                  <div class="flex-1 space-y-1.5">
                    <div v-for="bar in ratingBars" :key="bar.star" class="flex items-center gap-2">
                      <span class="w-3 text-[11px] text-[var(--text-secondary)]">{{ bar.star }}</span>
                      <div class="flex-1 h-1.5 rounded-full bg-[var(--surface-2)] overflow-hidden">
                        <div class="h-full rounded-full bg-amber-400" :style="{ width: bar.percent + '%' }"></div>
                      </div>
                      <span class="w-8 text-right text-[10.5px] text-[var(--text-muted)]">{{ bar.count }}</span>
                    </div>
                  </div>
                </div>
                <ul v-if="reviewList.length" class="mt-4 space-y-3">
                  <li v-for="r in reviewList" :key="r.id" class="rounded-xl border border-[var(--border)] p-4">
                    <div class="flex items-center justify-between gap-3">
                      <div class="flex items-center gap-2">
                        <span class="w-8 h-8 rounded-full bg-[var(--surface-2)] text-[var(--text-secondary)] grid place-items-center text-[11px] font-black">{{ serviceInitials(r.name) }}</span>
                        <div>
                          <div class="text-[12.5px] font-bold text-[var(--text)]">{{ r.name }}</div>
                          <div class="text-[10.5px] text-[var(--text-muted)]">{{ formatReviewDate(r.createdAt) }}</div>
                        </div>
                      </div>
                      <span class="flex gap-0.5 text-amber-500">
                        <svg v-for="star in 5" :key="star" width="11" height="11" viewBox="0 0 24 24" :fill="star <= r.rating ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="1.5"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" /></svg>
                      </span>
                    </div>
                    <p class="mt-2 text-[12.5px] leading-6 text-[var(--text-secondary)]">{{ r.comment }}</p>
                  </li>
                </ul>
                <EmptyTab v-else message="Belum ada ulasan untuk layanan ini. Jadilah yang pertama." />

                <UlasanForm :layanan-id="item.id" @submitted="refreshReviews" />
              </div>
            </div>
          </div>

          <!-- Right: sidebar -->
          <aside class="space-y-5">
            <!-- Status layanan -->
            <div class="rounded-[20px] bg-[var(--surface)] border border-[var(--border)] shadow-sm p-5">
              <h3 class="text-[10.5px] font-black tracking-[0.14em] text-[var(--text-muted)] uppercase">Status Layanan</h3>
              <div class="mt-3 divide-y divide-[var(--border)]">
                <div v-for="row in statusRows" :key="row.label" class="flex items-center justify-between gap-3 py-2.5">
                  <span class="flex items-center gap-2 text-[12.5px] text-[var(--text-secondary)]"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="text-[var(--text-muted)] shrink-0" v-html="statusIconSvg(row.icon)" />{{ row.label }}</span>
                  <span class="text-[12.5px] font-bold text-[var(--text)] text-right">{{ row.value }}</span>
                </div>
              </div>

              <a
                v-if="meta.applyUrl"
                :href="meta.applyUrl"
                target="_blank"
                rel="noopener"
                class="mt-4 h-11 w-full rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[13px] font-bold flex items-center justify-center transition shadow-[0_8px_20px_-8px_rgba(37,99,235,0.7)]"
              >
                Ajukan Permohonan Sekarang
              </a>
              <button
                v-else
                type="button"
                class="mt-4 h-11 w-full rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[13px] font-bold flex items-center justify-center transition shadow-[0_8px_20px_-8px_rgba(37,99,235,0.7)]"
                @click="ajuanOpen = true"
              >
                Ajukan Permohonan Sekarang
              </button>
              <a
                v-if="attachments.length"
                :href="`/api/media/${attachments[0].fileId}?download=1`"
                target="_blank"
                rel="noopener"
                class="mt-2 h-11 w-full rounded-xl border border-[var(--border)] text-[13px] font-semibold text-[var(--text)] flex items-center justify-center gap-2 hover:bg-[var(--surface-2)] transition"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="M7 10l5 5 5-5" /><path d="M12 15V3" /></svg>
                Download Formulir
              </a>
              <p class="mt-3 flex items-center gap-1.5 text-[10.5px] text-[var(--text-muted)]">
                🔒 Data Anda dienkripsi &amp; aman • {{ meta.applicants }} permohonan bulan ini
              </p>
            </div>

            <!-- Kontak petugas -->
            <div v-if="officer.name || officer.phone || officer.email" class="rounded-[20px] bg-[var(--surface)] border border-[var(--border)] shadow-sm p-5">
              <h3 class="text-[10.5px] font-black tracking-[0.14em] text-[var(--text-muted)] uppercase">Kontak Petugas</h3>
              <div class="mt-3 flex items-center gap-3">
                <span class="w-11 h-11 rounded-full bg-[#2563EB] text-white grid place-items-center text-[13px] font-black shrink-0">{{ serviceInitials(officer.name || 'Petugas') }}</span>
                <div class="min-w-0">
                  <div class="text-[13px] font-bold text-[var(--text)] truncate">{{ officer.name || 'Petugas Layanan' }}</div>
                  <div class="text-[11px] text-[var(--text-secondary)] truncate">{{ officer.role || item.contact || 'Loket Layanan' }}</div>
                  <div class="text-[10.5px] font-semibold text-emerald-600 mt-0.5">⏱ Online • Balas &lt; 1 jam</div>
                </div>
              </div>
              <div class="mt-3 grid gap-2" :class="officer.phone && officer.email ? 'grid-cols-2' : 'grid-cols-1'">
                <a
                  v-if="waHref(officer.phone)"
                  :href="waHref(officer.phone)"
                  target="_blank"
                  rel="noopener"
                  class="h-9 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-[12px] font-bold grid place-items-center hover:bg-emerald-100 transition"
                >Chat WA</a>
                <a
                  v-if="officer.email"
                  :href="`mailto:${officer.email}`"
                  class="h-9 rounded-xl border border-[var(--border)] text-[var(--text)] text-[12px] font-bold grid place-items-center hover:bg-[var(--surface-2)] transition"
                >Email</a>
              </div>
            </div>

            <!-- Jam layanan -->
            <div class="rounded-[20px] bg-[#0F172A] text-white p-5 relative overflow-hidden">
              <div class="absolute inset-0 tenun-pattern opacity-30"></div>
              <div class="relative">
                <h3 class="text-[10.5px] font-black tracking-[0.14em] text-slate-400 uppercase">Jam Layanan</h3>
                <div class="mt-3 space-y-2.5">
                  <div v-for="row in hourRows" :key="row.label" class="flex items-center justify-between gap-3">
                    <span class="text-[12.5px] text-slate-300">{{ row.label }}</span>
                    <span class="text-[12.5px] font-bold" :class="row.accent ? 'text-emerald-400' : 'text-white'">{{ row.value }}</span>
                  </div>
                </div>
                <div class="mt-4 rounded-xl bg-white/[0.06] border border-white/10 px-3 py-2.5 text-[10.5px] leading-5 text-slate-300">
                  Istirahat Jumat 11:30-13:30 • Layanan online tetap diproses sistem
                </div>
              </div>
            </div>

            <!-- Layanan terkait -->
            <div v-if="related.length" class="rounded-[20px] bg-[var(--surface)] border border-[var(--border)] shadow-sm p-5">
              <h3 class="text-[10.5px] font-black tracking-[0.14em] text-[var(--text-muted)] uppercase">Layanan Terkait</h3>
              <div class="mt-3 space-y-2">
                <NuxtLink
                  v-for="rel in related"
                  :key="rel.id"
                  :to="localePath('/layanan/' + rel.slug)"
                  class="flex items-center gap-3 p-2 rounded-xl hover:bg-[var(--surface-2)] transition"
                >
                  <span class="w-9 h-9 rounded-lg grid place-items-center text-white text-[10.5px] font-black shrink-0 bg-gradient-to-br" :class="gradientFor(rel.slug || rel.id)">{{ serviceInitials(rel.title) }}</span>
                  <span class="min-w-0 flex-1">
                    <span class="block text-[12px] font-semibold text-[var(--text)] truncate">{{ rel.title }}</span>
                    <span class="block text-[10.5px] text-[var(--text-secondary)]">{{ rel.serviceTime || '—' }} • {{ rel.cost || 'Gratis' }}</span>
                  </span>
                  <span class="text-[var(--text-muted)] shrink-0">›</span>
                </NuxtLink>
              </div>
            </div>

            <!-- Dokumen terkait -->
            <div v-if="meta.documents.length" class="rounded-[20px] bg-[var(--surface)] border border-[var(--border)] shadow-sm p-5">
              <h3 class="text-[10.5px] font-black tracking-[0.14em] text-[var(--text-muted)] uppercase">Dokumen Terkait</h3>
              <div class="mt-3 space-y-2">
                <component
                  :is="doc.url ? 'a' : 'div'"
                  v-for="(doc, i) in meta.documents"
                  :key="i"
                  :href="doc.url || undefined"
                  :target="doc.url ? '_blank' : undefined"
                  rel="noopener"
                  class="flex items-start gap-2.5 p-2 rounded-xl hover:bg-[var(--surface-2)] transition"
                >
                  <span class="text-[var(--text-muted)] shrink-0"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6" /></svg></span>
                  <span class="text-[12px] leading-5 text-[var(--text-secondary)]">{{ doc.label }}</span>
                </component>
              </div>
            </div>
          </aside>
        </div>
      </div>

      <AjuanLayananModal
        v-model:open="ajuanOpen"
        :layanan-id="item.id"
        :service-title="item.title"
        @submitted="refreshReviews"
        @open-formulir="openFormulirTab"
      />
    </template>
  </div>
</template>

<script setup lang="ts">
import {
  formatSize,
  freeBadge,
  gradientFor,
  normalizeMeta,
  serviceCategoryLabel,
  serviceInitials,
  waHref,
} from '~/utils/layanan-display'

const localePath = useLocalePath()
const route = useRoute()
const { t } = useI18n()

const slug = computed(() => String(route.params.slug || ''))
const { data, pending, error, refresh } = await useFetch<any>(() => `/api/layanan/slug/${encodeURIComponent(slug.value)}`)

if (error.value) {
  throw createError({ statusCode: 404, statusMessage: 'Layanan tidak ditemukan', fatal: true })
}

const item = computed(() => data.value || null)
const meta = computed(() => normalizeMeta(item.value?.meta))

const ajuanOpen = ref(false)

const reviewList = computed<{ id: number; name: string; rating: number; comment: string; createdAt: string }[]>(() =>
  Array.isArray(item.value?.reviews) ? item.value.reviews : [],
)

const reviewStats = computed(() => {
  const raw = item.value?.reviewStats
  const distribution = raw?.distribution || {}
  return {
    count: Number(raw?.count) || 0,
    average: Number(raw?.average) || 0,
    distribution: {
      1: Number(distribution[1]) || 0,
      2: Number(distribution[2]) || 0,
      3: Number(distribution[3]) || 0,
      4: Number(distribution[4]) || 0,
      5: Number(distribution[5]) || 0,
    },
  }
})

async function refreshReviews() {
  await refresh()
}

function openFormulirTab() {
  ajuanOpen.value = false
  activeTab.value = 'formulir'
  nextTick(() => {
    document.getElementById('layanan-tabs')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  })
}

function formatReviewDate(value: string | null | undefined): string {
  if (!value) return ''
  const date = new Date(String(value).replace(' ', 'T'))
  if (Number.isNaN(date.getTime())) return String(value)
  return new Intl.DateTimeFormat(dateLocaleTag(), { day: 'numeric', month: 'long', year: 'numeric' }).format(date)
}

const requirements = computed<string[]>(() =>
  String(item.value?.requirements || '')
    .split('\n')
    .map((r: string) => r.trim())
    .filter(Boolean),
)

const steps = computed<{ title: string; description?: string }[]>(() => {
  const raw = item.value?.procedure
  return Array.isArray(raw) ? raw.filter((s: any) => s?.title) : []
})

const attachments = computed<any[]>(() => (Array.isArray(item.value?.attachments) ? item.value.attachments : []))
const officer = computed(() => meta.value.contact)

const favorite = ref(false)
const FAVORITE_KEY = 'layanan:favorit'

onMounted(() => {
  try {
    const list = JSON.parse(localStorage.getItem(FAVORITE_KEY) || '[]')
    favorite.value = Array.isArray(list) && list.includes(slug.value)
  } catch {
    favorite.value = false
  }
})

function toggleFavorite() {
  favorite.value = !favorite.value
  try {
    const list: string[] = JSON.parse(localStorage.getItem(FAVORITE_KEY) || '[]')
    const next = new Set(Array.isArray(list) ? list : [])
    if (favorite.value) next.add(slug.value)
    else next.delete(slug.value)
    localStorage.setItem(FAVORITE_KEY, JSON.stringify([...next]))
  } catch {
    /* abaikan */
  }
}

async function share() {
  const url = typeof window !== 'undefined' ? window.location.href : ''
  if (!url) return
  const payload = { title: item.value?.title || '', text: item.value?.description || '', url }
  try {
    if (navigator.share) await navigator.share(payload)
    else await navigator.clipboard.writeText(url)
  } catch {
    /* dibatalkan pengguna */
  }
}

const tabs = [
  { key: 'deskripsi', label: 'Deskripsi' },
  { key: 'persyaratan', label: 'Persyaratan' },
  { key: 'prosedur', label: 'Prosedur' },
  { key: 'biaya', label: 'Biaya & Waktu' },
  { key: 'formulir', label: 'Formulir' },
  { key: 'faq', label: 'FAQ' },
  { key: 'ulasan', label: 'Ulasan' },
]
const activeTab = ref('deskripsi')

const statusIcons: Record<string, string> = {
  waktu: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z|M12 7v5l3 2',
  biaya: 'M3 6h18v12H3z|M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  metode: 'M3 5h18v10H3z|M8 20h8|M12 15v5',
  jam: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z|M12 7v5l3 2',
  lokasi: 'M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11z|M12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  kontak: 'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z',
}

function statusIconSvg(key: string): string {
  const paths = (statusIcons[key] || statusIcons.waktu || '').split('|')
  return paths.map((d) => `<path d="${d}" />`).join('')
}

const { data: settingsData } = await useFetch<any>('/api/settings')

const hoursFallback = computed(() => {
  try {
    const rows = JSON.parse(settingsData.value?.jam_operasional_json || '[]')
    const active = (Array.isArray(rows) ? rows : []).filter((r: any) => r?.aktif && r?.mulai && r?.selesai)
    if (!active.length) return '07:30-15:30 WITA'
    const start = active.map((r: any) => r.mulai).sort()[0]
    const end = active.map((r: any) => r.selesai).sort().slice(-1)[0]
    return `${start}-${end} WITA`
  } catch {
    return '07:30-15:30 WITA'
  }
})

const statusRows = computed(() => [
  { icon: 'waktu', label: 'Waktu Proses', value: item.value?.serviceTime || 'Menyesuaikan' },
  { icon: 'biaya', label: 'Biaya', value: item.value?.cost || 'Gratis' },
  { icon: 'metode', label: 'Metode', value: meta.value.method || 'Online & Offline' },
  { icon: 'jam', label: 'Jam Layanan', value: meta.value.hours || hoursFallback.value },
  { icon: 'lokasi', label: 'Lokasi', value: meta.value.location || 'Kupang & Online' },
])

const costRows = computed(() => [
  { icon: 'waktu', label: 'Waktu proses', value: item.value?.serviceTime || 'Menyesuaikan' },
  { icon: 'biaya', label: 'Biaya', value: item.value?.cost || 'Gratis' },
  { icon: 'metode', label: 'Metode', value: meta.value.method || 'Online & Offline' },
  { icon: 'jam', label: 'Jam layanan', value: meta.value.hours || hoursFallback.value },
  { icon: 'lokasi', label: 'Lokasi', value: meta.value.location || 'Kupang & Online' },
  { icon: 'kontak', label: 'Kontak / Unit', value: item.value?.contact || officer.value.role || 'Loket Layanan' },
])

const ratingBars = computed(() => {
  const total = reviewStats.value.count || 0
  const dist = reviewStats.value.distribution
  return [5, 4, 3, 2, 1].map((star) => {
    const count = dist[star as 1 | 2 | 3 | 4 | 5] || 0
    return { star, count, percent: total ? Math.round((count / total) * 100) : 0 }
  })
})

const hourRows = computed(() => {
  let rows: any[] = []
  try {
    const parsed = JSON.parse(settingsData.value?.jam_operasional_json || '[]')
    rows = Array.isArray(parsed) ? parsed : []
  } catch {
    rows = []
  }
  const active = rows.filter((r: any) => r?.aktif && r?.mulai && r?.selesai)
  if (active.length) {
    return active.map((r: any) => ({
      label: r.hari || r.label || 'Senin-Jumat',
      value: `${r.mulai}-${r.selesai}`,
      accent: false,
    }))
  }
  return [
    { label: 'Senin-Kamis', value: '07:30-15:30', accent: false },
    { label: 'Jumat', value: '07:30-11:30', accent: false },
    { label: 'Online', value: '24 Jam', accent: true },
  ]
})

const { data: relatedData } = await useFetch<any[]>('/api/layanan', { query: { limit: 50 } })
const related = computed(() => {
  const list = (relatedData.value || []).filter((r: any) => r.slug !== slug.value)
  const sameCat = list.filter((r: any) => serviceCategoryLabel(normalizeMeta(r.meta)) === serviceCategoryLabel(meta.value))
  return (sameCat.length ? sameCat : list).slice(0, 3)
})

const { data: faqData } = await useFetch<any[]>('/api/faq', { query: { limit: 40 } })
const faqs = computed(() => {
  const list = Array.isArray(faqData.value) ? faqData.value : []
  const keywords = String(item.value?.title || '')
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((w) => w.length > 4)
  const matched = list.filter((f: any) => {
    const text = `${f.question || ''} ${f.answer || ''}`.toLowerCase()
    return keywords.some((k) => text.includes(k))
  })
  return (matched.length ? matched : list).slice(0, 4)
})

useSeoMeta({
  title: () => (item.value?.title ? `${item.value.title} - ${t('site.name')}` : t('nav.services')),
  description: () => item.value?.description || '',
  ogType: 'article',
})
</script>
