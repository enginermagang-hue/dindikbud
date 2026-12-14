<template>
  <div class="min-h-screen bg-[var(--bg)]">
    <!-- Hero -->
    <PublikPageHero
      title="Berita Pendidikan & Kebudayaan"
      :crumbs="[{ label: 'Beranda', to: '/' }, { label: 'Berita' }]"
    >
      <template #badge>
        <span class="ml-1 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-red-500/20 border border-red-300/40 text-[10px] font-bold tracking-widest uppercase text-red-100">
          <span class="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse"></span>
          Live Update
        </span>
      </template>
      <template #subtitle>
        <p class="mt-3 text-[13.5px] md:text-[14.5px] leading-6 text-blue-100/90 font-medium">
          {{ totalCount }} berita terbaru tentang pendidikan, kebudayaan, prestasi siswa NTT, tenun ikat, dan program {{ namaDinasSingkat }} —
          update {{ todayLabel }}
        </p>
      </template>

      <div class="mt-4 flex flex-wrap items-center gap-2.5 text-[11.5px]">
        <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-[#0F4C75] font-bold shadow-sm">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 20V10M18 20V4M6 20v-4"/></svg>
          {{ newThisWeek }} baru minggu ini
        </span>
        <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-white/90 font-medium">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 6 9 17l-5-5"/></svg>
          <strong class="text-white">{{ totalCount }}</strong> berita terverifikasi • Sumber resmi {{ namaDinasSingkat }}
        </span>
      </div>
    </PublikPageHero>

    <!-- Search + view bar (sticky saat scroll, pola Unduhan) -->
    <div ref="sentinel" class="h-px w-full" aria-hidden="true"></div>
    <div
      :class="[
        'sticky top-[var(--header-h)] z-20',
        stuck
          ? 'w-full bg-[var(--surface)]/95 backdrop-blur-xl border-b border-[var(--border)] shadow-[0_2px_20px_rgba(0,0,0,0.03)]'
          : 'container-page'
      ]"
    >
      <div
        :class="stuck
          ? 'container-page py-2.5 flex flex-col md:flex-row md:items-center gap-2.5'
          : '-mt-6 bg-[var(--surface)] rounded-2xl border border-[var(--border)] shadow-[0_16px_40px_-20px_rgba(15,23,42,0.35)] p-2.5 flex flex-col md:flex-row md:items-center gap-2.5'"
      >
        <div class="relative flex-1 min-w-0">
          <svg class="absolute left-3.5 top-1/2 -translate-y-1/2" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></svg>
          <input
            v-model="search"
            type="text"
            name="cari-berita"
            aria-label="Cari berita"
            placeholder="Cari berita, judul, topik, tenun ikat..."
            class="w-full h-11 pl-10 pr-4 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[13.5px] text-[var(--text)] placeholder:text-[var(--text-muted)] outline-none focus:bg-[var(--surface)] focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 transition"
          />
        </div>
        <div class="flex items-center gap-2">
          <span class="shrink-0 h-9 px-3 rounded-lg bg-[#0F172A] text-white text-[12px] font-bold grid place-items-center whitespace-nowrap">
            {{ resultCount }} hasil
          </span>
          <div class="relative shrink-0">
            <svg class="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M3 6h18M6 12h12M10 18h4" />
            </svg>
            <select v-model="sort" class="h-9 pl-8 pr-8 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[12.5px] font-medium text-[var(--text-secondary)] outline-none focus:border-blue-400 cursor-pointer">
              <option value="newest">Terbaru</option>
              <option value="oldest">Terlama</option>
              <option value="views">Terpopuler</option>
            </select>
          </div>
          <div class="relative shrink-0">
            <svg class="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" />
            </svg>
            <select v-model="monthFilter" class="h-9 pl-8 pr-8 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[12.5px] font-medium text-[var(--text-secondary)] outline-none focus:border-blue-400 cursor-pointer">
              <option value="">Semua Bulan</option>
              <option v-for="m in monthOptions" :key="m.value" :value="m.value">{{ m.label }}</option>
            </select>
          </div>
          <div class="hidden sm:flex items-center bg-[var(--surface-2)] rounded-lg p-0.5" role="group" aria-label="Pilihan tampilan">
            <button
              type="button"
              aria-label="Tampilan grid"
              :aria-pressed="viewMode === 'grid'"
              class="w-9 h-9 rounded-md grid place-items-center transition"
              :class="viewMode === 'grid' ? 'bg-[var(--surface)] shadow-sm text-[var(--text)]' : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'"
              @click="viewMode = 'grid'"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>
            </button>
            <button
              type="button"
              aria-label="Tampilan daftar"
              :aria-pressed="viewMode === 'list'"
              class="w-9 h-9 rounded-md grid place-items-center transition"
              :class="viewMode === 'list' ? 'bg-[var(--surface)] shadow-sm text-[var(--text)]' : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'"
              @click="viewMode = 'list'"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Category chips -->
    <div class="container-page mt-5">
      <div class="flex items-center gap-2 overflow-x-auto pb-1">
        <span class="shrink-0 text-[11px] font-black tracking-widest uppercase text-[var(--text-muted)] mr-1">Kategori:</span>
        <button
          type="button"
          class="shrink-0 h-8 px-3.5 rounded-full text-[12px] font-bold transition"
          :class="activeCategory === '' ? 'bg-[#2563EB] text-white shadow-md shadow-blue-600/20' : 'bg-[var(--surface-2)] text-[var(--text-secondary)] hover:bg-[var(--border)]'"
          @click="activeCategory = ''"
        >
          Semua <span class="opacity-70">{{ totalCount }}</span>
        </button>
        <button
          v-for="cat in categories"
          :key="cat.name"
          type="button"
          class="shrink-0 h-8 px-3.5 rounded-full text-[12px] font-semibold transition inline-flex items-center gap-1.5"
          :class="activeCategory === cat.name ? 'bg-[#2563EB] text-white shadow-md shadow-blue-600/20' : 'bg-[var(--surface-2)] text-[var(--text-secondary)] hover:bg-[var(--border)]'"
          @click="activeCategory = cat.name"
        >
          <span class="w-1.5 h-1.5 rounded-full" :class="activeCategory === cat.name ? 'bg-white' : dotClass(cat.name)"></span>
          {{ cat.name }} <span class="opacity-70">{{ cat.count }}</span>
        </button>
      </div>

      <div v-if="tags.length" class="mt-3 flex items-center gap-2 flex-wrap">
        <span class="text-[11px] font-bold text-[var(--text-muted)]">Tag:</span>
        <button
          v-for="tag in tags"
          :key="tag"
          type="button"
          class="px-2.5 py-1 rounded-full bg-[var(--bg)] border border-[var(--border)] text-[11px] font-medium text-[var(--text-secondary)] hover:border-blue-300 hover:text-blue-600 transition"
          @click="search = tag"
        >
          #{{ tag }}
        </button>
      </div>
    </div>

    <!-- Body -->
    <main class="container-page py-7">
      <div class="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
        <div class="min-w-0">
          <div v-if="pending" class="grid sm:grid-cols-2 gap-4">
            <div class="h-64 rounded-2xl bg-[var(--surface-2)] animate-pulse"></div>
            <div class="h-64 rounded-2xl bg-[var(--surface-2)] animate-pulse"></div>
          </div>

          <template v-else-if="pagedItems.length">
            <!-- Featured (grid view only) -->
            <NuxtLink
              v-if="viewMode === 'grid' && featured"
              :to="localePath('/berita/' + featured.slug)"
              class="group relative block rounded-[20px] overflow-hidden h-[300px] md:h-[340px]"
            >
              <img
                v-if="featured.coverImageId"
                :src="`/api/media/${featured.coverImageId}`"
                :alt="featured.title"
                class="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700"
              />
              <div v-else class="absolute inset-0" :class="gradientClass(featured.categoryName)"></div>
              <div class="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/10"></div>
              <div class="absolute inset-x-0 top-0 p-4 flex items-center justify-between">
                <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-500 text-white text-[10px] font-black tracking-widest uppercase">
                  <span class="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span> Live
                </span>
                <span v-if="featured.categoryName" class="px-2.5 py-1 rounded-full bg-white/15 border border-white/25 backdrop-blur text-[10.5px] font-bold text-white">
                  {{ featured.categoryName }}
                </span>
              </div>

              <div class="absolute inset-x-0 bottom-0 p-5 md:p-6 text-white">
                <div class="flex items-center gap-2 text-[11.5px] font-medium text-white/80">
                  <span v-if="featured.breakingNews" class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-500 text-white text-[10px] font-black uppercase tracking-wide">
                    <span class="w-1 h-1 rounded-full bg-white animate-pulse"></span>
                    Breaking
                  </span>
                  <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/15 border border-white/20 text-[10px] font-bold uppercase tracking-wide">
                    {{ featured.categoryName || 'Berita' }}
                  </span>
                  <span class="inline-flex items-center gap-1">
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
                    {{ formatDate(featured.publishedAt || featured.createdAt) }}
                  </span>
                </div>
                <h2 class="mt-2 font-display font-black text-[22px] md:text-[27px] leading-[1.15] tracking-tight line-clamp-2 max-w-[640px]">
                  {{ featured.title }}
                </h2>
                <p v-if="featured.excerpt" class="mt-2 text-[12.5px] md:text-[13px] leading-5 text-white/80 line-clamp-2 max-w-[600px]">
                  {{ featured.excerpt }}
                </p>
                <div class="mt-4 flex items-center gap-3">
                  <span class="flex items-center gap-1.5">
                    <span class="w-6 h-6 rounded-full bg-white/20 border border-white/30 backdrop-blur grid place-items-center text-[9px] font-black">{{ initials(featured.authorName) }}</span>
                    <span class="text-[11.5px] font-semibold">{{ featured.authorName || 'Redaksi' }}</span>
                  </span>
                  <span class="flex items-center gap-1 text-[11.5px] text-white/80">
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>
                    {{ formatViews(featured.views) }}
                  </span>
                  <span class="ml-auto inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full bg-white text-[#0F172A] text-[11.5px] font-bold group-hover:gap-2.5 transition-all">
                    Baca Selengkapnya
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
                  </span>
                </div>
              </div>
            </NuxtLink>

            <!-- Grid -->
            <div v-if="viewMode === 'grid' && gridItems.length" class="mt-4 grid sm:grid-cols-2 gap-4">
              <NuxtLink
                v-for="row in gridItems"
                :key="row.id"
                :to="localePath('/berita/' + row.slug)"
                class="group flex flex-col bg-[var(--surface)] rounded-[18px] border border-[var(--border)] overflow-hidden hover:shadow-[0_16px_40px_-24px_rgba(15,23,42,0.35)] hover:border-[var(--text-muted)] transition"
              >
                <div class="relative h-[150px] overflow-hidden">
                  <img v-if="row.coverImageId" :src="`/api/media/${row.coverImageId}`" :alt="row.title" class="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500" loading="lazy" />
                  <div v-else class="w-full h-full grid place-items-center text-white" :class="gradientClass(row.categoryName)">
                    <span class="text-[26px] font-black opacity-30 tracking-widest">{{ categoryAbbr(row.categoryName) }}</span>
                  </div>
                  <span class="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur text-[10px] font-black tracking-wider uppercase text-[#0F172A] shadow-sm">
                    {{ row.categoryName || 'Berita' }}
                  </span>
                  <span v-if="row.breakingNews" class="absolute top-3 right-3 px-2 py-1 rounded-full bg-red-500 text-white text-[9.5px] font-black tracking-wider uppercase shadow-sm">
                    Breaking
                  </span>
                  <span v-else-if="row.visibility === 'password'" class="absolute top-3 right-3 w-6 h-6 rounded-full bg-black/60 backdrop-blur text-white grid place-items-center" title="Berita terkunci">
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                  </span>
                </div>
                <div class="p-4 flex flex-col flex-1">
                  <div class="flex items-center gap-1.5 text-[11px] text-[var(--text-secondary)]">
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
                    {{ formatDate(row.publishedAt || row.createdAt) }}
                    <span class="opacity-40">•</span>
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>
                    {{ formatViews(row.views) }}
                  </div>
                  <h3 class="mt-2 font-bold text-[14.5px] leading-[1.35] text-[var(--text)] line-clamp-2 group-hover:text-[#2563EB] transition">
                    {{ row.title }}
                  </h3>
                  <p v-if="row.excerpt" class="mt-1.5 text-[12px] leading-5 text-[var(--text-secondary)] line-clamp-2">{{ row.excerpt }}</p>
                  <div class="mt-auto pt-3 flex items-center gap-2 border-t border-[var(--border)]">
                    <span class="w-6 h-6 rounded-full bg-[#0F172A] text-white grid place-items-center text-[9px] font-bold shrink-0">{{ initials(row.authorName) }}</span>
                    <span class="text-[11.5px] font-medium text-[var(--text-secondary)] truncate">{{ row.authorName || 'Redaksi' }}</span>
                    <span class="ml-auto inline-flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                      {{ row.komentarCount || 0 }}
                    </span>
                  </div>
                </div>
              </NuxtLink>
            </div>

            <!-- List -->
            <div v-else-if="viewMode === 'list'" class="mt-4 flex flex-col gap-3">
              <NuxtLink
                v-for="row in pagedItems"
                :key="row.id"
                :to="localePath('/berita/' + row.slug)"
                class="group flex gap-3 sm:gap-4 bg-[var(--surface)] rounded-[18px] border border-[var(--border)] p-3 sm:p-4 hover:shadow-[0_16px_40px_-24px_rgba(15,23,42,0.35)] hover:border-[var(--text-muted)] transition"
              >
                <div class="relative shrink-0 w-[120px] h-[90px] sm:w-[168px] sm:h-[112px] rounded-xl overflow-hidden">
                  <img v-if="row.coverImageId" :src="`/api/media/${row.coverImageId}`" :alt="row.title" class="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500" loading="lazy" />
                  <div v-else class="w-full h-full grid place-items-center text-white" :class="gradientClass(row.categoryName)">
                    <span class="text-[18px] font-black opacity-30 tracking-widest">{{ categoryAbbr(row.categoryName) }}</span>
                  </div>
                  <span v-if="row.breakingNews" class="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-full bg-red-500 text-white text-[8.5px] font-black tracking-wider uppercase shadow-sm">
                    Breaking
                  </span>
                </div>
                <div class="min-w-0 flex-1 flex flex-col">
                  <div class="flex items-center gap-1.5 text-[10.5px] text-[var(--text-secondary)]">
                    <span class="px-1.5 py-0.5 rounded-full bg-[var(--surface-2)] text-[9.5px] font-bold uppercase tracking-wide text-[var(--text-secondary)]">
                      {{ row.categoryName || 'Berita' }}
                    </span>
                    <span>{{ formatDate(row.publishedAt || row.createdAt) }}</span>
                    <span class="opacity-40">•</span>
                    <span class="inline-flex items-center gap-0.5">
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>
                      {{ formatViews(row.views) }}
                    </span>
                    <span class="hidden sm:inline-flex items-center gap-0.5">
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                      {{ row.komentarCount || 0 }}
                    </span>
                  </div>
                  <h3 class="mt-1 font-bold text-[13.5px] sm:text-[15px] leading-[1.35] text-[var(--text)] line-clamp-2 group-hover:text-[#2563EB] transition">
                    {{ row.title }}
                  </h3>
                  <p v-if="row.excerpt" class="hidden sm:block mt-1 text-[12px] leading-5 text-[var(--text-secondary)] line-clamp-2">{{ row.excerpt }}</p>
                  <div class="mt-auto pt-1.5 flex items-center gap-1.5">
                    <span class="w-5 h-5 rounded-full bg-[#0F172A] text-white grid place-items-center text-[8px] font-bold shrink-0">{{ initials(row.authorName) }}</span>
                    <span class="text-[11px] font-medium text-[var(--text-secondary)] truncate">{{ row.authorName || 'Redaksi' }}</span>
                  </div>
                </div>
              </NuxtLink>
            </div>

            <!-- Pagination -->
            <div class="mt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
              <p class="text-[12px] text-[var(--text-secondary)]">
                Menampilkan <strong class="text-[var(--text)]">{{ pageStart }}</strong> dari <strong class="text-[var(--text)]">{{ filteredItems.length }}</strong> berita
              </p>
              <PublikPagination :page="page" :total-pages="totalPages" :numbers="pageNumbers" @change="goToPage" />
            </div>
          </template>

          <div v-else class="py-16 text-center">
            <div class="mx-auto w-14 h-14 rounded-2xl bg-[var(--surface-2)] grid place-items-center text-[var(--text-muted)]">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
            </div>
            <p class="mt-4 text-[14px] font-semibold text-[var(--text)]">Tidak ada berita ditemukan</p>
            <p class="mt-1 text-[12.5px] text-[var(--text-secondary)]">Coba kata kunci lain atau reset filter.</p>
            <button type="button" class="mt-4 h-9 px-4 rounded-full bg-[#2563EB] text-white text-[12.5px] font-bold" @click="resetFilters">Reset Pencarian</button>
          </div>
        </div>

        <!-- Sidebar -->
        <aside class="space-y-4 min-w-0">
          <!-- Trending -->
          <div v-if="trending.length" class="bg-[var(--surface)] rounded-[18px] border border-[var(--border)] p-4">
            <div class="flex items-center justify-between mb-3">
              <h3 class="font-bold text-[13.5px] text-[var(--text)] flex items-center gap-1.5">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" stroke-width="2"><path d="m23 6-9.5 9.5-5-5L1 18"/><path d="M17 6h6v6"/></svg>
                Trending Minggu Ini
              </h3>
              <span class="px-1.5 py-0.5 rounded bg-red-50 text-red-600 text-[9px] font-black tracking-widest">HOT</span>
            </div>
            <div class="space-y-3">
              <NuxtLink
                v-for="(row, i) in trending"
                :key="row.id"
                :to="localePath('/berita/' + row.slug)"
                class="group flex gap-2.5"
              >
                <span class="shrink-0 w-5 text-[15px] font-black leading-none text-[var(--text-muted)] group-hover:text-[#2563EB] transition">{{ String(i + 1).padStart(2, '0') }}</span>
                <div class="min-w-0">
                  <h4 class="text-[12.5px] font-semibold leading-snug text-[var(--text)] line-clamp-2 group-hover:text-[#2563EB] transition">{{ row.title }}</h4>
                  <div class="mt-1 flex items-center gap-1.5 text-[10.5px]">
                    <span class="inline-flex items-center gap-1 text-[var(--text-secondary)]">
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>
                      {{ formatViews(row.views) }}
                    </span>
                    <span class="inline-flex items-center gap-0.5 font-bold text-emerald-600">
                      <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="m6 15 6-6 6 6"/></svg>
                      NAIK
                    </span>
                  </div>
                </div>
              </NuxtLink>
            </div>
          </div>

          <!-- Kategori populer -->
          <div class="bg-[var(--surface)] rounded-[18px] border border-[var(--border)] p-4">
            <h3 class="font-bold text-[13.5px] text-[var(--text)] mb-3">Kategori Populer</h3>
            <div class="flex flex-wrap gap-1.5">
              <button
                type="button"
                class="px-2.5 py-1 rounded-full text-[11px] font-semibold transition"
                :class="activeCategory === '' ? 'bg-[#2563EB] text-white' : 'bg-[var(--surface-2)] text-[var(--text-secondary)] hover:bg-[var(--border)]'"
                @click="activeCategory = ''"
              >
                Semua <span class="opacity-70">{{ totalCount }}</span>
              </button>
              <button
                v-for="cat in categories"
                :key="cat.name"
                type="button"
                class="px-2.5 py-1 rounded-full text-[11px] font-semibold transition"
                :class="activeCategory === cat.name ? 'bg-[#2563EB] text-white' : 'bg-[var(--surface-2)] text-[var(--text-secondary)] hover:bg-[var(--border)]'"
                @click="activeCategory = cat.name"
              >
                {{ cat.name }} <span class="opacity-70">{{ cat.count }}</span>
              </button>
            </div>
          </div>

          <!-- Agenda terdekat -->
          <div v-if="showAgenda && upcomingAgenda.length" class="bg-[var(--surface)] rounded-[18px] border border-[var(--border)] p-4">
            <h3 class="font-bold text-[13.5px] text-[var(--text)] mb-3">Agenda Terdekat</h3>
            <div class="space-y-2.5">
              <NuxtLink
                v-for="item in upcomingAgenda"
                :key="item.id"
                :to="localePath('/agenda')"
                class="group flex gap-2.5 p-2 -m-2 rounded-xl hover:bg-[var(--surface-2)] transition"
              >
                <div class="shrink-0 w-11 rounded-lg bg-[#0F4C75] text-white text-center py-1.5">
                  <div class="text-[15px] font-black leading-none">{{ dayOf(item.startAt) }}</div>
                  <div class="text-[8.5px] font-bold tracking-widest uppercase opacity-80 mt-0.5">{{ monthAbbr(item.startAt) }}</div>
                </div>
                <div class="min-w-0">
                  <h4 class="text-[12.5px] font-semibold leading-snug text-[var(--text)] line-clamp-2 group-hover:text-[#2563EB] transition">{{ item.title }}</h4>
                  <div class="mt-0.5 text-[10.5px] text-[var(--text-secondary)] truncate">{{ agendaTime(item) }}</div>
                </div>
              </NuxtLink>
            </div>
          </div>

          <!-- Galeri terbaru -->
          <div v-if="galleryPhotos.length" class="bg-[var(--surface)] rounded-[18px] border border-[var(--border)] p-4">
            <div class="flex items-center justify-between mb-3">
              <h3 class="font-bold text-[13.5px] text-[var(--text)]">Galeri Foto Terbaru</h3>
              <NuxtLink :to="localePath('/galeri')" class="text-[10.5px] font-bold text-[#2563EB] hover:underline">Lihat Semua</NuxtLink>
            </div>
            <div class="grid grid-cols-2 gap-2">
              <NuxtLink
                v-for="photo in galleryPhotos"
                :key="photo.id"
                :to="localePath('/galeri')"
                class="group relative rounded-xl overflow-hidden h-[68px]"
              >
                <img
                  v-if="photo.driveFileId"
                  :src="`/api/media/${photo.driveFileId}`"
                  :alt="photo.title || photo.albumTitle || 'Foto'"
                  class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
                <div v-else class="w-full h-full" :class="gradientClass(photo.albumTitle)"></div>
                <div class="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"></div>
                <span class="absolute bottom-1.5 left-2 right-2 text-[9.5px] font-bold text-white leading-tight line-clamp-1">
                  {{ photo.title || photo.albumTitle || 'Galeri' }}
                </span>
              </NuxtLink>
            </div>
          </div>

          <!-- Newsletter -->
          <div class="relative rounded-[18px] overflow-hidden bg-gradient-to-br from-[#0F4C75] to-[#2563EB] p-4 text-white">
            <div class="absolute inset-0 tenun-pattern opacity-60"></div>
            <div class="relative">
              <h3 class="font-bold text-[13.5px] flex items-center gap-1.5">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></svg>
                Dapatkan Berita Terbaru
              </h3>
              <p class="mt-1 text-[11px] leading-4 text-blue-100/90">
                Langganan newsletter {{ namaDinasSingkat }}, dapatkan info pendidikan &amp; kebudayaan langsung ke email.
              </p>
              <form class="mt-3 flex gap-1.5" @submit.prevent="subscribe">
                <input
                  v-model="email"
                  type="email"
                  name="email-newsletter"
                  aria-label="Email newsletter"
                  placeholder="Email Anda"
                  class="flex-1 min-w-0 h-9 px-3 rounded-full bg-white text-[12px] text-slate-700 placeholder:text-slate-400 outline-none"
                />
                <button type="submit" class="h-9 px-3.5 rounded-full bg-[#F59E0B] text-[#0F172A] text-[11.5px] font-black hover:bg-[#FBBF24] transition disabled:opacity-60" :disabled="subscribing">
                  Subscribe
                </button>
              </form>
              <p class="mt-2 text-[10px] text-blue-100/80" :class="newsletterError ? 'text-red-200' : ''">
                {{ newsletterMessage || 'Update mingguan • Gratis, tanpa spam' }}
              </p>
            </div>
          </div>

          <!-- Tag populer -->
          <div v-if="tags.length" class="bg-[var(--surface)] rounded-[18px] border border-[var(--border)] p-4">
            <h3 class="font-bold text-[13.5px] text-[var(--text)] mb-2.5">Tag Populer</h3>
            <div class="flex flex-wrap gap-1.5">
              <button
                v-for="tag in tags"
                :key="tag"
                type="button"
                class="px-2.5 py-1 rounded-full bg-[var(--bg)] border border-[var(--border)] text-[10.5px] font-semibold text-[var(--text-secondary)] hover:border-blue-300 hover:text-blue-600 transition"
                @click="search = tag"
              >
                #{{ tag }}
              </button>
            </div>
          </div>
        </aside>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { initials } from '~/composables/useAgendaFormat'

useSeoMeta({ title: 'Berita Pendidikan & Kebudayaan' })

const route = useRoute()
const router = useRouter()
const localePath = useLocalePath()

const MAX_ITEMS = 200
const PER_PAGE = 6

const { data: newsData, pending } = await useFetch<any[]>(() => `/api/berita?limit=${MAX_ITEMS}`)
const { data: kategoriData } = await useFetch<any[]>('/api/kategori')
const { data: countData } = await useFetch<{ total: number }>('/api/berita/count')
const { data: settingsData } = await useFetch<any>('/api/settings')
const { data: agendaData } = await useFetch<any[]>('/api/agenda?upcoming=true&showInPublic=true&limit=5')
const { data: galleryData } = await useFetch<any[]>('/api/galeri?status=aktif&limit=4')

const { isEnabled } = useModules()
const showAgenda = computed(() => isEnabled('agenda'))

const allItems = computed<any[]>(() => newsData.value || [])
const totalCount = computed(() => countData.value?.total ?? allItems.value.length)
const namaDinasSingkat = computed(() => settingsData.value?.singkatan || 'Disdikbud NTT')

const search = ref(String(route.query.search || ''))
const sort = ref<'newest' | 'oldest' | 'views'>('newest')
const activeCategory = ref(String(route.query.kategori || ''))
const monthFilter = ref('')
const page = ref(1)
const viewMode = ref<'grid' | 'list'>('grid')
const { stuck, sentinel } = useStickyToolbar()

onMounted(() => {
  try {
    const saved = localStorage.getItem('berita-view')
    if (saved === 'grid' || saved === 'list') viewMode.value = saved
  } catch { /* abaikan */ }
})
watch(viewMode, (v) => {
  try { localStorage.setItem('berita-view', v) } catch { /* abaikan */ }
})

watch(search, (q) => {
  page.value = 1
  router.replace({ query: { ...route.query, search: q || undefined } })
})
watch([activeCategory, monthFilter, sort], () => { page.value = 1 })

const categories = computed(() =>
  (kategoriData.value || [])
    .filter((k: any) => (k.status || 'Aktif') === 'Aktif' && Number(k.count) > 0)
    .map((k: any) => ({ name: k.name as string, count: Number(k.count) }))
    .sort((a, b) => b.count - a.count)
)

const tags = computed(() => {
  const map = new Map<string, number>()
  for (const row of allItems.value) {
    String(row.tags || '')
      .split(',')
      .map((t) => t.trim().toLowerCase().replace(/^#/, ''))
      .filter(Boolean)
      .forEach((t) => map.set(t, (map.get(t) || 0) + 1))
  }
  return Array.from(map.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([t]) => t)
})

const monthOptions = (() => {
  const now = new Date()
  return Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    return {
      value: `${d.getFullYear()}-${d.getMonth() + 1}`,
      label: d.toLocaleDateString(dateLocaleTag(), { month: 'long', year: 'numeric' }),
    }
  })
})()

function itemDate(row: any): Date {
  return new Date(row.publishedAt || row.createdAt || 0)
}

const filteredItems = computed(() => {
  const q = search.value.trim().toLowerCase()
  const rows = allItems.value.filter((row: any) => {
    if (activeCategory.value && row.categoryName !== activeCategory.value) return false
    if (monthFilter.value) {
      const d = itemDate(row)
      if (`${d.getFullYear()}-${d.getMonth() + 1}` !== monthFilter.value) return false
    }
    if (!q) return true
    return [row.title, row.excerpt, row.categoryName, row.tags, row.authorName]
      .some((v) => String(v ?? '').toLowerCase().includes(q))
  })
  return rows.sort((a: any, b: any) => {
    if (sort.value === 'oldest') return itemDate(a).getTime() - itemDate(b).getTime()
    if (sort.value === 'views') return (Number(b.views) || 0) - (Number(a.views) || 0)
    return itemDate(b).getTime() - itemDate(a).getTime()
  })
})

const resultCount = computed(() => filteredItems.value.length)
const totalPages = computed(() => Math.max(1, Math.ceil(filteredItems.value.length / PER_PAGE)))
const pageStart = computed(() =>
  filteredItems.value.length ? (page.value - 1) * PER_PAGE + 1 : 0,
)

const pagedItems = computed(() => {
  const start = (page.value - 1) * PER_PAGE
  return filteredItems.value.slice(start, start + PER_PAGE)
})

const featured = computed<any | null>(() => {
  const rows = pagedItems.value
  if (!rows.length) return null
  return rows.find((r) => r.isHeadline) || rows[0]
})

const gridItems = computed(() =>
  pagedItems.value.filter((r) => r !== featured.value).slice(0, 4)
)

const pageNumbers = computed(() => {
  const tp = totalPages.value
  if (tp <= 3) return Array.from({ length: tp }, (_, i) => i + 1)
  const cur = page.value
  const start = Math.min(Math.max(1, cur - 1), tp - 2)
  return [start, start + 1, start + 2]
})

const trending = computed(() =>
  [...allItems.value]
    .sort((a: any, b: any) => (Number(b.views) || 0) - (Number(a.views) || 0))
    .slice(0, 5)
)

const upcomingAgenda = computed(() => (agendaData.value || []).slice(0, 3))
const galleryPhotos = computed(() => (galleryData.value || []).slice(0, 4))

const newThisWeek = computed(() => {
  const cutoff = Date.now() - 7 * 86400000
  return allItems.value.filter((row: any) => itemDate(row).getTime() >= cutoff).length
})

const todayLabel = computed(() =>
  new Date().toLocaleDateString(dateLocaleTag(), { day: '2-digit', month: 'short', year: 'numeric' }),
)

function goToPage(p: number) {
  page.value = Math.min(Math.max(1, p), totalPages.value)
}

function resetFilters() {
  search.value = ''
  activeCategory.value = ''
  monthFilter.value = ''
  sort.value = 'newest'
  page.value = 1
}

function formatDate(input: any) {
  if (!input) return ''
  const d = new Date(input)
  if (Number.isNaN(d.getTime())) return String(input)
  return d.toLocaleDateString(dateLocaleTag(), { day: '2-digit', month: 'short', year: 'numeric' })
}

function dayOf(input: any) {
  const d = new Date(input)
  return Number.isNaN(d.getTime()) ? '--' : String(d.getDate()).padStart(2, '0')
}

function monthAbbr(input: any) {
  const d = new Date(input)
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString(dateLocaleTag(), { month: 'short' }).toUpperCase()
}

function agendaTime(item: any) {
  const d = new Date(item.startAt)
  const time = Number.isNaN(d.getTime()) ? '' : d.toLocaleTimeString(dateLocaleTag(), { hour: '2-digit', minute: '2-digit' })
  const loc = item.location || item.linkOnline || ''
  return [time, loc].filter(Boolean).join(' • ')
}

function formatViews(n: any) {
  const v = Number(n) || 0
  if (v >= 1000) return (v / 1000).toFixed(1).replace('.0', '') + 'K'
  return String(v)
}

function categoryAbbr(name: string) {
  if (!name) return 'XN'
  return name
    .split(/\s+/)
    .map((w) => w.charAt(0))
    .join('')
    .slice(0, 4)
    .toUpperCase()
}

function hashClass(seed: string, list: string[]) {
  let h = 0
  for (let i = 0; i < (seed || '').length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0
  return list[h % list.length]
}

function gradientClass(seed: string) {
  return hashClass(seed || '', [
    'bg-gradient-to-br from-[#0F4C75] to-[#2563EB]',
    'bg-gradient-to-br from-[#334155] to-[#0F172A]',
    'bg-gradient-to-br from-[#15803D] to-[#10B981]',
    'bg-gradient-to-br from-[#6D28D9] to-[#9333EA]',
    'bg-gradient-to-br from-[#B45309] to-[#F59E0B]',
    'bg-gradient-to-br from-[#B91C1C] to-[#F97316]',
  ])
}

function dotClass(seed: string) {
  return hashClass(seed || '', ['bg-blue-500', 'bg-emerald-500', 'bg-amber-500', 'bg-violet-500', 'bg-rose-500', 'bg-teal-500'])
}

const email = ref('')
const subscribing = ref(false)
const newsletterMessage = ref('')
const newsletterError = ref(false)

async function subscribe() {
  if (!email.value.trim() || subscribing.value) return
  subscribing.value = true
  newsletterMessage.value = ''
  newsletterError.value = false
  try {
    const res = await $fetch<{ message?: string }>('/api/newsletter', {
      method: 'POST',
      body: { email: email.value.trim(), source: 'berita' },
    })
    newsletterMessage.value = res?.message || 'Berhasil berlangganan'
    email.value = ''
  } catch (e: any) {
    newsletterError.value = true
    newsletterMessage.value = e?.data?.statusMessage || 'Gagal berlangganan, coba lagi.'
  } finally {
    subscribing.value = false
  }
}
</script>