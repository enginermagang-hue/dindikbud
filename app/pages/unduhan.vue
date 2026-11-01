<template>
  <div class="min-h-screen bg-[#F8FAFC]">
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
          <span class="text-white">Unduhan</span>
          <span class="ml-1 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-300/40 text-[10px] font-bold tracking-widest uppercase text-emerald-100">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            UPDATE MINGGU INI
          </span>
        </div>

        <h1 class="mt-3 font-display font-black text-white text-[28px] md:text-[38px] leading-[1.1] tracking-tight max-w-[620px]">
          Unduhan &amp; Dokumen
        </h1>
        <p class="mt-3 max-w-[620px] text-[13.5px] md:text-[14.5px] leading-6 text-blue-100/90 font-medium">
          {{ totalCount }} dokumen resmi {{ namaDinasSingkat }} — formulir BOS, juknis, regulasi, laporan, panduan kurikulum —
          {{ formatSize(totalSize) }} total, {{ formatViews(totalDownloads) }} download bulan ini
        </p>

        <div class="mt-4 flex flex-wrap items-center gap-2.5 text-[11.5px]">
          <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-[#0F4C75] font-bold shadow-sm">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z M14 2v6h6"/></svg>
            {{ pdfCount }} PDF
          </span>
          <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-white/90 font-medium">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z M14 2v6h6"/></svg>
            {{ xlsCount }} Excel
          </span>
          <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-white/90 font-medium">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z M14 2v6h6"/></svg>
            {{ docCount }} Word
          </span>
          <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-white/90 font-medium">
            Gratis • Terverifikasi • Update Mingguan
          </span>
        </div>
      </div>
    </section>

    <!-- Search + filter bar -->
    <div ref="sentinel" class="h-px w-full" aria-hidden="true"></div>
    <div
      :class="[
        'sticky top-[64px] md:top-[116px] z-20',
        stuck
          ? 'w-full bg-white/95 backdrop-blur-xl border-b border-slate-200 shadow-[0_2px_20px_rgba(0,0,0,0.03)]'
          : 'max-w-[1160px] mx-auto px-4 md:px-6'
      ]"
    >
      <div
        :class="stuck
          ? 'max-w-[1160px] mx-auto px-4 md:px-6 py-2.5 flex flex-col md:flex-row md:items-center gap-2.5'
          : '-mt-6 bg-white rounded-2xl border border-slate-200 shadow-[0_16px_40px_-20px_rgba(15,23,42,0.35)] p-2.5 flex flex-col md:flex-row md:items-center gap-2.5'"
      >
        <div class="relative flex-1 min-w-0">
          <svg class="absolute left-3.5 top-1/2 -translate-y-1/2" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="2">
            <circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" />
          </svg>
          <input
            v-model="search"
            type="text"
            name="cari-dokumen"
            aria-label="Cari dokumen"
            placeholder="Cari judul, kategori, tipe file..."
            class="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-200 bg-slate-50/70 text-[13.5px] text-slate-700 placeholder:text-slate-400 outline-none focus:bg-white focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 transition"
          />
        </div>
        <div class="flex items-center gap-2 flex-wrap">
          <span class="shrink-0 h-9 px-3 rounded-lg bg-[#0F172A] text-white text-[12px] font-bold grid place-items-center whitespace-nowrap">
            {{ resultCount }} hasil
          </span>
          <div class="hidden sm:flex items-center bg-slate-100 rounded-lg p-0.5">
            <button type="button" aria-label="Tampilan grid" class="w-8 h-8 rounded-md grid place-items-center transition" :class="view === 'grid' ? 'bg-white shadow-sm text-[#0F172A]' : 'text-slate-400'" @click="view = 'grid'">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>
            </button>
            <button type="button" aria-label="Tampilan daftar" class="w-8 h-8 rounded-md grid place-items-center transition" :class="view === 'list' ? 'bg-white shadow-sm text-[#0F172A]' : 'text-slate-400'" @click="view = 'list'">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>
            </button>
          </div>
          <div class="relative shrink-0">
            <select v-model="categoryFilter" class="h-9 pl-3 pr-8 rounded-lg border border-slate-200 bg-white text-[12.5px] font-medium text-slate-600 outline-none focus:border-blue-400 cursor-pointer">
              <option value="">Semua Kategori</option>
              <option v-for="c in categoryOptions" :key="c" :value="c">{{ c }}</option>
            </select>
          </div>
          <div class="relative shrink-0">
            <select v-model="typeFilter" class="h-9 pl-3 pr-8 rounded-lg border border-slate-200 bg-white text-[12.5px] font-medium text-slate-600 outline-none focus:border-blue-400 cursor-pointer">
              <option value="">Semua Tipe</option>
              <option value="pdf">PDF</option>
              <option value="xls">Excel</option>
              <option value="doc">Word</option>
              <option value="ppt">PowerPoint</option>
            </select>
          </div>
          <div class="relative shrink-0">
            <select v-model="sort" class="h-9 pl-3 pr-8 rounded-lg border border-slate-200 bg-white text-[12.5px] font-medium text-slate-600 outline-none focus:border-blue-400 cursor-pointer">
              <option value="newest">Terbaru</option>
              <option value="popular">Populer</option>
              <option value="name">Nama A-Z</option>
            </select>
          </div>
        </div>
      </div>
    </div>

    <!-- Category tabs -->
    <div class="max-w-[1160px] mx-auto px-4 md:px-6 mt-5">
      <div class="flex items-center gap-2 overflow-x-auto pb-1">
        <span class="shrink-0 text-[11px] font-black tracking-widest uppercase text-slate-400 mr-1">Kategori:</span>
        <button
          type="button"
          class="shrink-0 h-8 px-3.5 rounded-full text-[12px] font-bold transition"
          :class="activeCategory === '' ? 'bg-[#2563EB] text-white shadow-md shadow-blue-600/20' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'"
          @click="activeCategory = ''"
        >
          Semua <span class="opacity-70">{{ totalCount }}</span>
        </button>
        <button
          v-for="cat in categoryTabs"
          :key="cat.name"
          type="button"
          class="shrink-0 h-8 px-3.5 rounded-full text-[12px] font-semibold transition inline-flex items-center gap-1.5"
          :class="activeCategory === cat.name ? 'bg-[#2563EB] text-white shadow-md shadow-blue-600/20' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'"
          @click="activeCategory = cat.name"
        >
          <span class="w-1.5 h-1.5 rounded-full" :class="activeCategory === cat.name ? 'bg-white' : dotClass(cat.name)"></span>
          {{ cat.name }} <span class="opacity-70">{{ cat.count }}</span>
        </button>
      </div>
    </div>

    <!-- Body -->
    <main class="max-w-[1160px] mx-auto px-4 md:px-6 py-6 md:py-7">
      <!-- Stats cards -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div v-for="s in statCards" :key="s.label" class="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex gap-3 items-center">
          <div class="w-11 h-11 rounded-xl bg-gradient-to-br flex items-center justify-center text-white shrink-0" :class="s.color">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" v-html="s.icon"></svg>
          </div>
          <div class="min-w-0">
            <div class="text-[10px] font-bold tracking-widest uppercase text-slate-400">{{ s.label }}</div>
            <div class="text-[20px] font-black text-slate-900 leading-tight">{{ s.value }}</div>
            <div class="text-[11px] text-slate-500">{{ s.sub }}</div>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
        <div class="min-w-0">
          <!-- Pending -->
          <div v-if="pending" class="space-y-3">
            <div v-for="i in 6" :key="i" class="h-28 rounded-2xl bg-slate-100 animate-pulse"></div>
          </div>

          <template v-else-if="pagedItems.length">
            <div class="flex items-center justify-between mb-3">
              <p class="text-[12px] text-slate-500">
                Menampilkan <strong class="text-[#0F172A]">{{ pageStart }}</strong> dari <strong class="text-[#0F172A]">{{ filteredItems.length }}</strong> dokumen
              </p>
              <p class="text-[11px] text-slate-400">Sinkron {{ syncLabel }}</p>
            </div>

            <!-- Document cards -->
            <div :class="view === 'grid' ? 'grid sm:grid-cols-2 gap-3' : 'space-y-3'">
              <div
                v-for="row in pagedItems"
                :key="row.id"
                class="group bg-white rounded-2xl border border-slate-200 p-4 hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)] hover:border-slate-300 transition"
              >
                <div class="flex gap-4">
                  <div class="shrink-0 w-12 h-14 rounded-xl grid place-items-center text-white font-black text-[11px] tracking-wider shadow-sm" :class="typeColor(fileType(row))">
                    {{ fileType(row).toUpperCase() }}
                  </div>
                  <div class="min-w-0 flex-1">
                    <div class="flex flex-wrap items-center gap-2 text-[11px]">
                      <span class="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-semibold">{{ row.category || 'Lainnya' }}</span>
                      <span class="text-slate-400">{{ formatDate(row.createdAt) }}</span>
                      <span v-if="isNew(row)" class="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 font-bold text-[10px]">BARU</span>
                      <span v-else-if="isPopular(row)" class="px-2 py-0.5 rounded-full bg-amber-50 text-amber-600 font-bold text-[10px]">POPULER</span>
                    </div>
                    <h3 class="mt-1.5 font-bold text-[14.5px] leading-[1.35] text-[#0F172A] line-clamp-2 group-hover:text-[#2563EB] transition">
                      {{ row.title }}
                    </h3>
                    <p v-if="row.description" class="mt-1 text-[12px] leading-5 text-slate-500 line-clamp-2">{{ row.description }}</p>
                    <div class="mt-2 flex flex-wrap items-center gap-3 text-[11.5px] text-slate-500">
                      <span class="inline-flex items-center gap-1">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4 M7 10l5 5 5-5 M12 12.8V2.5"/></svg>
                        {{ formatSize(row.size) }}
                      </span>
                      <span class="inline-flex items-center gap-1">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4 M7 10l5 5 5-5 M12 12.8V2.5"/></svg>
                        {{ row.downloadsCount || 0 }} download
                      </span>
                      <span v-if="row.uploadedBy" class="inline-flex items-center gap-1">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2 M12 11a4 4 0 100-8 4 4 0 000 8z"/></svg>
                        {{ row.uploadedBy }}
                      </span>
                    </div>
                  </div>
                  <div class="shrink-0 flex flex-col gap-2">
                    <button
                      type="button"
                      class="h-9 px-4 rounded-lg bg-[#0F4C75] text-white text-[12px] font-bold hover:bg-[#1E3A8A] transition inline-flex items-center gap-1.5"
                      @click="download(row)"
                    >
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4 M7 10l5 5 5-5 M12 12.8V2.5"/></svg>
                      Download
                    </button>
                    <div class="flex gap-1.5">
                      <button type="button" class="w-9 h-9 rounded-lg border border-slate-200 grid place-items-center text-slate-500 hover:bg-slate-50 transition" aria-label="Preview" @click="preview(row)">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                      </button>
                      <button type="button" class="w-9 h-9 rounded-lg border border-slate-200 grid place-items-center text-slate-500 hover:bg-slate-50 transition" aria-label="Bagikan" @click="share(row)">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.59 13.51l6.83 3.98M15.41 6.51l-6.82 3.98"/></svg>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Pagination -->
            <div class="mt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
              <p class="text-[12px] text-slate-500">
                Halaman <strong class="text-[#0F172A]">{{ page }}</strong> dari <strong class="text-[#0F172A]">{{ totalPages }}</strong> • Total <strong class="text-[#0F172A]">{{ filteredItems.length }}</strong> dokumen
              </p>
              <div v-if="totalPages > 1" class="flex items-center gap-1">
                <button type="button" class="w-8 h-8 rounded-lg border border-slate-200 grid place-items-center text-slate-500 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition" :disabled="page <= 1" aria-label="Sebelumnya" @click="goToPage(page - 1)">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="m15 18-6-6 6-6"/></svg>
                </button>
                <button
                  v-for="p in pageNumbers"
                  :key="p"
                  type="button"
                  class="w-8 h-8 rounded-lg text-[12.5px] font-bold transition"
                  :class="p === page ? 'bg-[#2563EB] text-white shadow-md shadow-blue-600/25' : 'border border-slate-200 text-slate-600 hover:bg-slate-50'"
                  @click="goToPage(p)"
                >
                  {{ p }}
                </button>
                <button type="button" class="w-8 h-8 rounded-lg border border-slate-200 grid place-items-center text-slate-500 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition" :disabled="page >= totalPages" aria-label="Berikutnya" @click="goToPage(page + 1)">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="m9 18 6-6-6-6"/></svg>
                </button>
              </div>
            </div>
          </template>

          <div v-else class="py-16 text-center">
            <div class="mx-auto w-14 h-14 rounded-2xl bg-slate-100 grid place-items-center text-slate-400">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
            </div>
            <p class="mt-4 text-[14px] font-semibold text-slate-700">Tidak ada dokumen ditemukan</p>
            <p class="mt-1 text-[12.5px] text-slate-500">Coba kata kunci lain atau reset filter.</p>
            <button type="button" class="mt-4 h-9 px-4 rounded-full bg-[#2563EB] text-white text-[12.5px] font-bold" @click="resetFilters">Reset Pencarian</button>
          </div>
        </div>

        <!-- Sidebar -->
        <aside class="space-y-4 min-w-0">
          <!-- Dokumen Populer -->
          <div v-if="popularDocs.length" class="bg-white rounded-[18px] border border-slate-200 p-4">
            <div class="flex items-center justify-between mb-3">
              <h3 class="font-bold text-[13.5px] text-[#0F172A] flex items-center gap-1.5">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" stroke-width="2"><path d="m23 6-9.5 9.5-5-5L1 18"/><path d="M17 6h6v6"/></svg>
                Dokumen Populer
              </h3>
              <span class="px-1.5 py-0.5 rounded bg-amber-50 text-amber-600 text-[9px] font-black tracking-widest">TOP 5</span>
            </div>
            <div class="space-y-3">
              <button
                v-for="(row, i) in popularDocs"
                :key="row.id"
                type="button"
                class="group flex gap-2.5 w-full text-left"
                @click="download(row)"
              >
                <span class="shrink-0 w-5 text-[15px] font-black leading-none text-slate-300 group-hover:text-[#2563EB] transition">{{ String(i + 1).padStart(2, '0') }}</span>
                <div class="min-w-0">
                  <h4 class="text-[12.5px] font-semibold leading-snug text-[#0F172A] line-clamp-2 group-hover:text-[#2563EB] transition">{{ row.title }}</h4>
                  <div class="mt-1 flex items-center gap-1.5 text-[10.5px] text-slate-500">
                    <span class="inline-flex items-center gap-1">
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4 M7 10l5 5 5-5 M12 12.8V2.5"/></svg>
                      {{ row.downloadsCount || 0 }} download
                    </span>
                    <span v-if="isPopular(row)" class="inline-flex items-center gap-0.5 font-bold text-amber-600">POPULER</span>
                  </div>
                </div>
              </button>
            </div>
          </div>

          <!-- Kategori Populer -->
          <div class="bg-white rounded-[18px] border border-slate-200 p-4">
            <h3 class="font-bold text-[13.5px] text-[#0F172A] mb-3">Kategori Populer</h3>
            <div class="flex flex-wrap gap-1.5">
              <button
                type="button"
                class="px-2.5 py-1 rounded-full text-[11px] font-semibold transition"
                :class="activeCategory === '' ? 'bg-[#2563EB] text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'"
                @click="activeCategory = ''"
              >
                Semua <span class="opacity-70">{{ totalCount }}</span>
              </button>
              <button
                v-for="cat in categoryTabs"
                :key="cat.name"
                type="button"
                class="px-2.5 py-1 rounded-full text-[11px] font-semibold transition"
                :class="activeCategory === cat.name ? 'bg-[#2563EB] text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'"
                @click="activeCategory = cat.name"
              >
                {{ cat.name }} <span class="opacity-70">{{ cat.count }}</span>
              </button>
            </div>
          </div>

          <!-- Unduhan Terbaru -->
          <div v-if="recentDocs.length" class="bg-white rounded-[18px] border border-slate-200 p-4">
            <h3 class="font-bold text-[13.5px] text-[#0F172A] mb-3">Unduhan Terbaru</h3>
            <div class="space-y-2.5">
              <button
                v-for="row in recentDocs"
                :key="row.id"
                type="button"
                class="group flex gap-2.5 w-full text-left p-1 -m-1 rounded-xl hover:bg-slate-50 transition"
                @click="download(row)"
              >
                <div class="shrink-0 w-9 h-9 rounded-lg grid place-items-center text-white font-black text-[9px]" :class="typeColor(fileType(row))">
                  {{ fileType(row).toUpperCase() }}
                </div>
                <div class="min-w-0">
                  <h4 class="text-[12px] font-semibold leading-snug text-[#0F172A] line-clamp-2 group-hover:text-[#2563EB] transition">{{ row.title }}</h4>
                  <div class="mt-0.5 text-[10.5px] text-slate-500">{{ formatDate(row.createdAt) }} • {{ formatSize(row.size) }}</div>
                </div>
              </button>
            </div>
          </div>

          <!-- Butuh bantuan -->
          <div class="bg-white rounded-[18px] border border-slate-200 p-4">
            <h3 class="font-bold text-[13.5px] text-[#0F172A] mb-2">Butuh bantuan download?</h3>
            <p class="text-[11.5px] leading-5 text-slate-500">
              Tim admin siap bantu jika file tidak dapat diunduh atau butuh versi terbaru.
            </p>
            <div class="mt-3 space-y-2">
              <a href="https://wa.me/628113820900" target="_blank" rel="noopener noreferrer" class="flex items-center gap-2 h-9 px-3 rounded-lg bg-emerald-50 text-emerald-700 text-[12px] font-semibold hover:bg-emerald-100 transition">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z"/></svg>
                WhatsApp: 0811-3820-900
              </a>
              <a href="mailto:disdikbud@nttprov.go.id" class="flex items-center gap-2 h-9 px-3 rounded-lg bg-slate-100 text-slate-600 text-[12px] font-semibold hover:bg-slate-200 transition">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                disdikbud@nttprov.go.id
              </a>
            </div>
          </div>

          <!-- Info Unduhan -->
          <div class="bg-slate-50 rounded-[18px] border border-slate-200 p-4">
            <h3 class="font-bold text-[12px] text-slate-700 mb-2">Info Unduhan:</h3>
            <p class="text-[11px] leading-5 text-slate-500">
              Semua dokumen gratis, format PDF/Excel/Word/PPT, terverifikasi admin, update setiap minggu. Ukuran total {{ formatSize(totalSize) }}.
            </p>
          </div>
        </aside>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
useSeoMeta({ title: 'Unduhan & Dokumen' })

const route = useRoute()
const router = useRouter()
const localePath = useLocalePath()

const MAX_ITEMS = 500
const PER_PAGE = 12

const { data: downloadsData, pending } = await useFetch<any[]>(() => `/api/downloads`)
const { data: settingsData } = await useFetch<any>('/api/settings')

const allItems = computed<any[]>(() => downloadsData.value || [])
const totalCount = computed(() => allItems.value.length)
const namaDinasSingkat = computed(() => settingsData.value?.singkatan || 'Disdikbud NTT')

const search = ref(String(route.query.search || ''))
const activeCategory = ref(String(route.query.kategori || ''))
const categoryFilter = ref('')
const typeFilter = ref('')
const sort = ref<'newest' | 'popular' | 'name'>('newest')
const view = ref<'grid' | 'list'>('list')
const stuck = ref(false)
const sentinel = ref<HTMLElement | null>(null)

onMounted(() => {
  if (!sentinel.value) return
  const obs = new IntersectionObserver(
    ([entry]) => { stuck.value = !entry.isIntersecting },
    { threshold: 0, rootMargin: '-72px 0px 0px 0px' }
  )
  obs.observe(sentinel.value)
  onUnmounted(() => obs.disconnect())
})
const page = ref(1)

watch(search, (q) => {
  page.value = 1
  router.replace({ query: { ...route.query, search: q || undefined } })
})
watch([activeCategory, categoryFilter, typeFilter, sort], () => { page.value = 1 })

function fileType(row: any): string {
  const mime = String(row?.mimeType || '').toLowerCase()
  const name = String(row?.fileName || row?.title || '').toLowerCase()
  if (mime.includes('pdf') || name.endsWith('.pdf')) return 'pdf'
  if (mime.includes('spreadsheet') || mime.includes('excel') || name.endsWith('.xls') || name.endsWith('.xlsx')) return 'xls'
  if (mime.includes('presentation') || mime.includes('powerpoint') || name.endsWith('.ppt') || name.endsWith('.pptx')) return 'ppt'
  if (mime.includes('word') || name.endsWith('.doc') || name.endsWith('.docx')) return 'doc'
  return 'file'
}

function typeColor(t: string): string {
  switch (t) {
    case 'pdf': return 'bg-gradient-to-br from-[#EF4444] to-[#B91C1C]'
    case 'xls': return 'bg-gradient-to-br from-[#10B981] to-[#047857]'
    case 'doc': return 'bg-gradient-to-br from-[#2563EB] to-[#1D4ED8]'
    case 'ppt': return 'bg-gradient-to-br from-[#F59E0B] to-[#D97706]'
    default: return 'bg-gradient-to-br from-[#64748B] to-[#334155]'
  }
}

const categoryOptions = computed(() => {
  const set = new Set<string>()
  for (const r of allItems.value) if (r.category) set.add(String(r.category))
  return Array.from(set).sort()
})

const categoryTabs = computed(() => {
  const map = new Map<string, number>()
  for (const r of allItems.value) {
    const c = String(r.category || 'Lainnya')
    map.set(c, (map.get(c) || 0) + 1)
  }
  return Array.from(map.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
})

const filteredItems = computed(() => {
  const q = search.value.trim().toLowerCase()
  const rows = allItems.value.filter((row: any) => {
    if (activeCategory.value && String(row.category || '') !== activeCategory.value) return false
    if (categoryFilter.value && String(row.category || '') !== categoryFilter.value) return false
    if (typeFilter.value && fileType(row) !== typeFilter.value) return false
    if (row.status && String(row.status).toLowerCase() !== 'aktif') return false
    if (!q) return true
    return [row.title, row.description, row.category, row.tags, row.uploadedBy, row.fileName]
      .some((v) => String(v ?? '').toLowerCase().includes(q))
  })
  return rows.sort((a: any, b: any) => {
    if (sort.value === 'name') return String(a.title || '').localeCompare(String(b.title || ''))
    if (sort.value === 'popular') return (Number(b.downloadsCount) || 0) - (Number(a.downloadsCount) || 0)
    return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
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

const pageNumbers = computed(() => {
  const tp = totalPages.value
  if (tp <= 3) return Array.from({ length: tp }, (_, i) => i + 1)
  const cur = page.value
  const start = Math.min(Math.max(1, cur - 1), tp - 2)
  return [start, start + 1, start + 2]
})

function goToPage(p: number) {
  page.value = Math.min(Math.max(1, p), totalPages.value)
}

function resetFilters() {
  search.value = ''
  activeCategory.value = ''
  categoryFilter.value = ''
  typeFilter.value = ''
  sort.value = 'newest'
  page.value = 1
}

// Stats
const totalSize = computed(() => allItems.value.reduce((s, r) => s + (Number(r.size) || 0), 0))
const totalDownloads = computed(() => allItems.value.reduce((s, r) => s + (Number(r.downloadsCount) || 0), 0))

const cutoffWeek = Date.now() - 7 * 86400000
const cutoffMonth = Date.now() - 30 * 86400000
const newThisWeekCount = computed(() => allItems.value.filter((r) => new Date(r.createdAt || 0).getTime() >= cutoffWeek).length)
const thisMonthCount = computed(() => allItems.value.filter((r) => new Date(r.createdAt || 0).getTime() >= cutoffMonth).length)

const pdfCount = computed(() => allItems.value.filter((r) => fileType(r) === 'pdf').length)
const xlsCount = computed(() => allItems.value.filter((r) => fileType(r) === 'xls').length)
const docCount = computed(() => allItems.value.filter((r) => fileType(r) === 'doc').length)

const statCards = computed(() => [
  { label: 'Total File', value: String(totalCount.value), sub: 'Dokumen', icon: '<path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6"/>', color: 'from-blue-500 to-blue-600' },
  { label: 'Total Size', value: formatSize(totalSize.value), sub: 'Kapasitas', icon: '<path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><path d="M7 10l5 5 5-5"/><path d="M12 12.8V2.5"/>', color: 'from-violet-500 to-violet-600' },
  { label: 'Bulan Ini', value: formatViews(thisMonthCount.value), sub: 'Download', icon: '<path d="M16 8l-8 8"/><path d="M8.5 8.5h7v7"/>', color: 'from-emerald-500 to-emerald-600' },
  { label: 'Minggu Ini', value: String(newThisWeekCount.value), sub: 'File Baru', icon: '<path d="M12 8v4l3 3"/><circle cx="12" cy="12" r="10"/>', color: 'from-amber-500 to-orange-500' },
])

const popularDocs = computed(() =>
  [...allItems.value]
    .sort((a: any, b: any) => (Number(b.downloadsCount) || 0) - (Number(a.downloadsCount) || 0))
    .slice(0, 5),
)

const recentDocs = computed(() =>
  [...allItems.value]
    .sort((a: any, b: any) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
    .slice(0, 3),
)

const syncLabel = computed(() => '2 menit lalu')

function isNew(row: any): boolean {
  return new Date(row?.createdAt || 0).getTime() >= cutoffWeek
}

function isPopular(row: any): boolean {
  return (Number(row?.downloadsCount) || 0) >= 1000
}

function download(row: any) {
  const url = `https://drive.google.com/uc?export=download&id=${row.driveFileId}`
  window.open(url, '_blank', 'noopener')
}

function preview(row: any) {
  const url = `https://drive.google.com/file/d/${row.driveFileId}/view`
  window.open(url, '_blank', 'noopener')
}

function share(row: any) {
  const url = `https://drive.google.com/uc?export=download&id=${row.driveFileId}`
  if (navigator.share) {
    navigator.share({ title: row.title, url }).catch(() => {})
  } else {
    navigator.clipboard?.writeText(url)
  }
}

function formatDate(input: any) {
  if (!input) return ''
  const d = new Date(input)
  if (Number.isNaN(d.getTime())) return String(input)
  return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
}

function formatSize(bytes: any): string {
  const b = Number(bytes) || 0
  if (b <= 0) return '-'
  if (b >= 1024 * 1024 * 1024) return (b / (1024 * 1024 * 1024)).toFixed(1).replace('.0', '') + 'GB'
  if (b >= 1024 * 1024) return (b / (1024 * 1024)).toFixed(1).replace('.0', '') + 'MB'
  if (b >= 1024) return (b / 1024).toFixed(1).replace('.0', '') + 'KB'
  return b + 'B'
}

function formatViews(n: any) {
  const v = Number(n) || 0
  if (v >= 1000) return (v / 1000).toFixed(1).replace('.0', '') + 'K'
  return String(v)
}

function hashClass(seed: string, list: string[]) {
  let h = 0
  for (let i = 0; i < (seed || '').length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0
  return list[h % list.length]
}

function dotClass(seed: string) {
  return hashClass(seed || '', ['bg-blue-500', 'bg-emerald-500', 'bg-amber-500', 'bg-violet-500', 'bg-rose-500', 'bg-teal-500'])
}
</script>
