<template>
  <div>
    <!-- Header -->
    <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
      <div>
        <h1 class="text-[22px] lg:text-[26px] font-bold tracking-tight text-slate-900 dark:text-white">Daftar Berita & Artikel</h1>
        <p class="mt-1 text-[13.5px] text-slate-500 dark:text-[var(--text-muted)]">
          Kelola <span class="font-semibold text-slate-700 dark:text-white">{{ items.length }} artikel</span> berita pendidikan dan kebudayaan —
          <span class="text-blue-600 dark:text-blue-400">disdikbud.nttprov.go.id</span>
        </p>
        <div class="mt-3 flex flex-wrap items-center gap-3 text-[12px]">
          <span class="inline-flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-slate-400"></span> Total {{ items.length }}</span>
          <span class="inline-flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-emerald-500"></span> Published {{ countPublished }}</span>
          <span class="inline-flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-amber-400"></span> Menunggu {{ countPending }}</span>
          <span class="inline-flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-slate-400"></span> Draft {{ countDraft }}</span>
          <span class="inline-flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-amber-400"></span> Scheduled {{ countScheduled }}</span>
        </div>
      </div>
      <div class="flex flex-wrap items-center gap-2 shrink-0">
        <button type="button" class="h-10 px-4 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] text-[13px] font-medium text-slate-700 dark:text-white hover:bg-slate-50 dark:hover:bg-[var(--surface-2)] inline-flex items-center gap-2">
          <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          Export CSV
        </button>
        <button type="button" class="h-10 px-4 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] text-[13px] font-medium text-slate-700 dark:text-white hover:bg-slate-50 dark:hover:bg-[var(--surface-2)] inline-flex items-center gap-2">
          <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
          Import
        </button>
        <NuxtLink to="/admin/berita/baru" class="h-10 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-[13.5px] font-semibold inline-flex items-center gap-2 shadow-[0_4px_12px_rgba(37,99,235,0.25)]">
          <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12h14"/></svg>
          Tulis Berita Baru
        </NuxtLink>
      </div>
    </div>

    <div class="grid grid-cols-12 gap-6">
      <!-- Main -->
      <div class="col-span-12 xl:col-span-9 space-y-4 min-w-0">
        <div class="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] shadow-sm overflow-hidden">
          <div class="p-4 lg:p-5 space-y-4">
            <!-- Search -->
            <div class="relative">
              <svg class="absolute left-3.5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-slate-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
              <input v-model="search" type="text" placeholder="Cari judul berita, penulis, atau kata kunci..." class="w-full h-[44px] pl-11 pr-4 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-slate-50/60 dark:bg-[var(--surface-2)] focus:bg-white dark:focus:bg-[var(--surface)] focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none text-[14px] placeholder:text-slate-400 transition" />
              <button v-if="search" type="button" @click="search = ''" class="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-slate-100 dark:hover:bg-[var(--surface-2)]">
                <svg class="w-4 h-4 text-slate-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
              </button>
            </div>
            <!-- Filter dropdowns -->
            <div class="flex flex-wrap gap-2.5">
              <div class="relative">
                <button type="button" @click="toggleDrop('kategori')" class="h-9 px-3.5 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] text-[13px] font-medium text-slate-700 dark:text-white inline-flex items-center gap-2 hover:bg-slate-50 dark:hover:bg-[var(--surface-2)]">
                  <svg class="w-4 h-4 text-slate-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
                  {{ kategoriFilter === 'Semua' ? 'Semua Kategori' : kategoriFilter }}
                  <svg class="w-4 h-4 text-slate-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
                </button>
                <div v-if="openDrop === 'kategori'" class="absolute z-20 mt-2 w-[220px] bg-white dark:bg-[var(--surface)] border border-slate-200 dark:border-[var(--border)] rounded-xl shadow-xl p-1.5">
                  <button v-for="k in kategoriOptions" :key="k" type="button" @click="kategoriFilter = k; openDrop = null" class="w-full text-left px-3 py-2 rounded-lg text-[13px]" :class="kategoriFilter === k ? 'bg-slate-900 text-white' : 'hover:bg-slate-50 dark:hover:bg-[var(--surface-2)] text-slate-700 dark:text-white'">{{ k === 'Semua' ? 'Semua Kategori' : k }}</button>
                </div>
              </div>
              <div class="relative">
                <button type="button" @click="toggleDrop('penulis')" class="h-9 px-3.5 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] text-[13px] font-medium text-slate-700 dark:text-white inline-flex items-center gap-2 hover:bg-slate-50 dark:hover:bg-[var(--surface-2)]">
                  <svg class="w-4 h-4 text-slate-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                  {{ penulisFilter === 'Semua' ? 'Semua Penulis' : penulisFilter }}
                  <svg class="w-4 h-4 text-slate-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
                </button>
                <div v-if="openDrop === 'penulis'" class="absolute z-20 mt-2 w-[220px] bg-white dark:bg-[var(--surface)] border border-slate-200 dark:border-[var(--border)] rounded-xl shadow-xl p-1.5">
                  <button v-for="p in penulisOptions" :key="p" type="button" @click="penulisFilter = p; openDrop = null" class="w-full text-left px-3 py-2 rounded-lg text-[13px]" :class="penulisFilter === p ? 'bg-slate-900 text-white' : 'hover:bg-slate-50 dark:hover:bg-[var(--surface-2)] text-slate-700 dark:text-white'">{{ p === 'Semua' ? 'Semua Penulis' : p }}</button>
                </div>
              </div>
              <select v-model="statusFilter" class="h-9 px-3.5 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] text-[13px] font-medium text-slate-700 dark:text-white outline-none focus:border-blue-500">
                <option value="">Semua Status</option>
                <option value="published">Published</option>
                <option value="pending">Menunggu review</option>
                <option value="draft">Draft</option>
                <option value="scheduled">Scheduled</option>
                <option value="archived">Archived</option>
              </select>
              <select v-model="sortFilter" class="h-9 px-3.5 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] text-[13px] font-medium text-slate-700 dark:text-white outline-none focus:border-blue-500">
                <option value="newest">Urutkan: Terbaru</option>
                <option value="oldest">Urutkan: Terlama</option>
                <option value="views">Urutkan: Paling Banyak Dilihat</option>
                <option value="az">Urutkan: A-Z</option>
              </select>
              <div class="flex items-center gap-2">
                <div class="relative">
                  <svg class="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
                  <input v-model="dateFrom" type="date" class="h-9 w-[140px] pl-8 pr-3 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] text-[13px] text-slate-700 dark:text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none" />
                </div>
                <span class="text-slate-400 text-[13px]">—</span>
                <div class="relative">
                  <svg class="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
                  <input v-model="dateTo" type="date" class="h-9 w-[140px] pl-8 pr-3 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] text-[13px] text-slate-700 dark:text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none" />
                </div>
              </div>
              <div class="flex rounded-xl bg-slate-100 dark:bg-[var(--surface-2)] border border-slate-200 dark:border-[var(--border)] overflow-hidden">
                <button type="button" @click="viewMode = 'list'" class="h-7 px-3 rounded-lg inline-flex items-center gap-1.5 text-[12px] font-medium transition" :class="viewMode === 'list' ? 'bg-white dark:bg-[var(--surface)] shadow-sm border border-slate-200 dark:border-[var(--border)] text-slate-900 dark:text-white' : 'text-slate-500 dark:text-[var(--text-muted)]'">
                  <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>
                  List View
                </button>
                <button type="button" @click="viewMode = 'grid'" class="h-7 px-3 rounded-lg inline-flex items-center gap-1.5 text-[12px] font-medium transition" :class="viewMode === 'grid' ? 'bg-white dark:bg-[var(--surface)] shadow-sm border border-slate-200 dark:border-[var(--border)] text-slate-900 dark:text-white' : 'text-slate-500 dark:text-[var(--text-muted)]'">
                  <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>
                  Grid
                </button>
              </div>
              <button type="button" @click="resetFilters" class="h-9 px-3.5 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] text-[13px] font-medium text-slate-700 dark:text-white hover:bg-slate-50 dark:hover:bg-[var(--surface-2)]">Reset Filter</button>
            </div>

            <!-- Bulk action bar -->
            <div v-if="selected.size" class="flex items-center gap-2 px-3 py-2.5 bg-slate-50 dark:bg-[var(--surface-2)]/60 border border-slate-200 dark:border-[var(--border)] rounded-xl">
              <span class="text-[12px] font-medium text-slate-700 dark:text-white">{{ selected.size }} dipilih</span>
              <button v-if="!isPenulis" type="button" @click="bulkPublish" class="h-7 px-3 rounded-full bg-emerald-600 text-white text-[11px] font-bold hover:bg-emerald-700">Publish</button>
              <button v-if="!isPenulis" type="button" @click="bulkDraft" class="h-7 px-3 rounded-full bg-slate-700 text-white text-[11px] font-bold hover:bg-slate-800">Pindahkan ke Draft</button>
              <button type="button" @click="bulkDelete" class="h-7 px-3 rounded-full bg-red-600 text-white text-[11px] font-bold hover:bg-red-700">Hapus</button>
              <button type="button" @click="selected.clear()" class="ml-auto h-7 px-3 rounded-full border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] text-[11px] font-bold hover:bg-slate-50 dark:hover:bg-[var(--surface-2)]">Batal</button>
            </div>

            <!-- List view (table) -->
            <div v-if="viewMode === 'list'">
              <div class="overflow-x-auto max-w-full">
                <table class="min-w-[900px] w-full divide-y divide-slate-100 dark:divide-[var(--border)]">
                  <thead>
                    <tr class="bg-[#F8FAFC] dark:bg-[var(--surface-2)]/60 border-b border-slate-200 dark:border-[var(--border)] text-[11px] font-semibold tracking-widest text-slate-500 uppercase">
                      <th class="w-10 px-4 py-3"><input type="checkbox" class="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600/20" :checked="allSelected" :indeterminate.prop="someSelected" @change="toggleAll" /></th>
                      <th class="px-4 py-3 min-w-[360px] text-left">Berita</th>
                      <th class="px-4 py-3 text-left">Kategori</th>
                      <th class="px-4 py-3 text-left">Penulis</th>
                      <th class="px-4 py-3 text-left">Tanggal</th>
                      <th class="px-4 py-3 text-left">Views</th>
                      <th class="px-4 py-3 text-left">Status</th>
                      <th class="px-4 py-3 w-[56px] text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-100 dark:divide-[var(--border)]">
                    <tr v-for="row in paginated" :key="row.id" class="group hover:bg-[#F8FAFC] dark:hover:bg-[var(--surface-2)]/50 transition">
                      <td class="px-4 py-4"><input type="checkbox" class="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600/20" :checked="selected.has(row.id)" @change="toggleRow(row.id)" /></td>
                      <td class="px-4 py-4">
                        <div class="flex gap-3">
                          <div class="w-[64px] h-[64px] rounded-xl shrink-0 flex items-center justify-center text-white font-bold text-[20px] relative overflow-hidden" :class="thumbClass(row.categoryName)">
                            {{ (row.title || '?').charAt(0) }}
                            <div class="absolute inset-0 bg-gradient-to-br from-white/20 to-black/10"></div>
                            <div class="absolute bottom-1 right-1 w-5 h-5 rounded-full bg-white/90 flex items-center justify-center">
                              <svg class="w-3 h-3 text-slate-700" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                            </div>
                          </div>
                          <div class="min-w-0 flex-1">
                            <div class="font-semibold text-[13.5px] leading-[1.35] text-slate-900 dark:text-white line-clamp-2 group-hover:text-blue-600 transition">{{ row.title }}</div>
                            <div v-if="row.excerpt" class="mt-1 text-[12px] text-slate-500 dark:text-[var(--text-muted)] line-clamp-1">{{ row.excerpt }}</div>
                            <div class="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-blue-600 bg-blue-50 dark:bg-blue-500/10 px-2 py-0.5 rounded-full">/ {{ row.slug }}</div>
                            <div v-if="isEdited(row)" class="text-[11px] text-amber-600 mt-0.5">• Edited</div>
                          </div>
                        </div>
                      </td>
                      <td class="px-4 py-4">
                        <span class="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-medium" :class="kategoriBadgeClass(row.categoryName)">
                          <span class="w-1.5 h-1.5 rounded-full mr-1.5" :class="kategoriDotClass(row.categoryName)"></span>
                          {{ row.categoryName || '—' }}
                        </span>
                      </td>
                      <td class="px-4 py-4">
                        <div class="flex items-center gap-2.5">
                          <div class="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center text-[11px] font-bold shrink-0">{{ initials(row.authorName) }}</div>
                          <div class="leading-tight">
                            <div class="text-[13px] font-medium text-slate-900 dark:text-white">{{ row.authorName || '—' }}</div>
                            <div class="text-[11px] text-slate-500 dark:text-[var(--text-muted)]">Penulis</div>
                          </div>
                        </div>
                      </td>
                      <td class="px-4 py-4">
                        <div class="text-[13px] font-medium text-slate-900 dark:text-white">{{ formatDate(row.publishedAt || row.createdAt) }}</div>
                        <div class="text-[11px] text-slate-500 flex items-center gap-1"><svg class="w-3 h-3" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg> {{ formatTime(row.publishedAt || row.createdAt) }} WITA</div>
                        <div v-if="row.scheduledAt && row.status !== 'published'" class="text-[11px] text-amber-600 mt-0.5 flex items-center gap-1"><svg class="w-3 h-3" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg> Jadwal {{ formatDate(row.scheduledAt) }}</div>
                        <div v-if="isEdited(row)" class="text-[11px] text-amber-600 mt-0.5">• Edited</div>
                      </td>
                      <td class="px-4 py-4">
                        <div class="inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-900 dark:text-white">
                          <svg class="w-4 h-4 text-slate-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                          {{ row.views || 0 }}
                        </div>
                        <div class="text-[11px] mt-1 flex items-center gap-1">
                          <span v-if="(row.trend ?? 0) >= 0" class="text-emerald-600 flex items-center gap-0.5"><svg class="w-3 h-3" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg> +{{ row.trend ?? 0 }}%</span>
                          <span v-else class="text-red-500">{{ row.trend ?? 0 }}%</span>
                        </div>
                      </td>
                      <td class="px-4 py-4">
                        <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium ring-1 ring-inset" :class="statusBadgeClass(row.status, row.scheduledAt)">
                          <span class="w-1.5 h-1.5 rounded-full" :class="statusDotClass(row.status, row.scheduledAt)"></span>
                          <svg v-if="row.status === 'scheduled' || (row.scheduledAt && row.status !== 'published')" class="w-3 h-3" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
                          {{ statusLabel(row.status, row.scheduledAt) }}
                        </span>
                      </td>
                      <td class="px-4 py-4 text-right">
                        <div class="hs-dropdown relative inline-flex [--scope:window] [--placement:bottom-right] [--auto-close:inside]">
                          <button type="button" class="hs-dropdown-toggle w-8 h-8 rounded-xl border border-[var(--border)] flex items-center justify-center hover:bg-[var(--surface-2)] bg-[var(--surface)] shadow-sm transition-colors" aria-label="Aksi">
                            <svg class="w-4 h-4 text-[var(--text-muted)]" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></svg>
                          </button>
                          <div class="hs-dropdown-menu transition-[opacity,margin] duration hs-dropdown-open:opacity-100 opacity-0 hidden z-20 mt-2 min-w-40 bg-[var(--surface)] border border-[var(--border)] rounded-xl shadow-[0_16px_40px_-12px_rgba(0,0,0,0.25)] overflow-hidden" role="menu">
                            <NuxtLink :to="`/admin/berita/${row.id}/edit`" class="hs-dropdown-close w-full flex items-center gap-2.5 px-3 py-2 text-[13px] font-medium hover:bg-[var(--surface-2)] text-left transition-colors">
                              <svg class="w-4 h-4 text-[var(--text-muted)]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
                              Edit
                            </NuxtLink>
                            <button type="button" @click="toggleComments(row)" class="hs-dropdown-close w-full flex items-center gap-2.5 px-3 py-2 text-[13px] font-medium hover:bg-[var(--surface-2)] text-left transition-colors">
                              {{ row.allowComments ? 'Block Komentar' : 'Allow Komentar' }}
                            </button>
                            <div class="h-px bg-[var(--border)]"></div>
                            <button type="button" @click="remove(row.id)" class="hs-dropdown-close w-full flex items-center gap-2.5 px-3 py-2 text-[13px] font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 text-left transition-colors">
                              <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M10 11v6M14 11v6"/></svg>
                              Hapus
                            </button>
                          </div>
                        </div>
                      </td>
                    </tr>
                    <tr v-if="!paginated.length">
                      <td colspan="8" class="px-4 py-6 text-center text-[var(--text-muted)] text-sm">
                        {{ items.length ? 'Tidak ada hasil pencarian' : 'Tidak ada berita ditemukan' }}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <!-- Grid view -->
            <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div v-if="!paginated.length" class="col-span-full py-12 text-center text-[var(--text-muted)] text-sm">
                {{ items.length ? 'Tidak ada hasil pencarian' : 'Tidak ada berita ditemukan' }}
              </div>
              <div v-for="row in paginated" :key="row.id" class="group rounded-2xl border border-slate-200 dark:border-[var(--border)] overflow-hidden hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)] hover:border-slate-300 dark:hover:border-[var(--border)] transition bg-white dark:bg-[var(--surface)]">
                <div class="h-[132px] relative p-4 flex flex-col justify-between text-white" :class="thumbClass(row.categoryName)">
                  <div class="flex justify-between items-start">
                    <span class="px-2.5 py-1 rounded-full bg-white/20 backdrop-blur text-[11px] font-medium border border-white/20">{{ row.categoryName || 'Kategori' }}</span>
                    <input type="checkbox" class="w-4 h-4 rounded border-white/30 bg-white/20 text-white" :checked="selected.has(row.id)" @change="toggleRow(row.id)" />
                  </div>
                  <div class="text-[36px] font-bold leading-none opacity-20">{{ (row.title || '?').charAt(0) }}</div>
                  <div class="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none"></div>
                </div>
                <div class="p-4">
                  <h4 class="font-semibold text-[14px] leading-snug line-clamp-2 text-slate-900 dark:text-white group-hover:text-blue-600 transition">{{ row.title }}</h4>
                  <p v-if="row.excerpt" class="mt-1.5 text-[12px] text-slate-500 dark:text-[var(--text-muted)] line-clamp-2">{{ row.excerpt }}</p>
                  <div class="mt-3 flex items-center gap-2">
                    <div class="w-7 h-7 rounded-full bg-slate-900 text-white flex items-center justify-center text-[10px] font-bold shrink-0">{{ initials(row.authorName) }}</div>
                    <div class="leading-tight min-w-0">
                      <div class="text-[12px] font-medium text-slate-900 dark:text-white truncate">{{ row.authorName || '—' }}</div>
                      <div class="text-[10px] text-slate-500 dark:text-[var(--text-muted)]">{{ formatDate(row.publishedAt || row.createdAt) }}</div>
                    </div>
                    <div class="ml-auto flex items-center gap-1 text-[12px] font-medium text-slate-700 dark:text-white">
                      <svg class="w-3.5 h-3.5 text-slate-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                      {{ row.views || 0 }}
                    </div>
                  </div>
                  <div class="mt-3 flex items-center justify-between">
                    <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium ring-1 ring-inset" :class="statusBadgeClass(row.status, row.scheduledAt)">
                      <span class="w-1.5 h-1.5 rounded-full" :class="statusDotClass(row.status, row.scheduledAt)"></span>
                      {{ statusLabel(row.status, row.scheduledAt) }}
                    </span>
                    <NuxtLink :to="`/admin/berita/${row.id}/edit`" class="text-[12px] text-blue-600 hover:underline font-medium">Edit →</NuxtLink>
                  </div>
                </div>
              </div>
            </div>

            <!-- Pagination (shared) -->
            <div v-if="paginated.length" class="p-4 border-t border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div class="flex items-center gap-2">
                <span class="text-[12.5px] text-[var(--text-muted)]">Baris per halaman:</span>
                <select v-model.number="pageSize" class="h-8 px-2 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] text-[12.5px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all">
                  <option :value="10">10</option>
                  <option :value="12">12</option>
                  <option :value="25">25</option>
                  <option :value="50">50</option>
                </select>
                <span class="text-[12.5px] text-[var(--text-muted)]">Halaman {{ page }} dari {{ totalPages }} · {{ filtered.length }} hasil</span>
              </div>
              <div class="flex items-center gap-1">
                <button type="button" @click="prevPage" :disabled="page <= 1" class="h-8 px-3 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] text-[12.5px] font-medium hover:bg-[var(--border)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors">Prev</button>
                <button v-for="p in pageNumbers" :key="p" type="button" @click="page = p" class="w-8 h-8 rounded-lg text-[12.5px] font-medium transition-colors" :class="p === page ? 'bg-blue-600 text-white shadow-sm' : 'bg-[var(--surface-2)] border border-[var(--border)] hover:bg-[var(--border)] text-[var(--text)]'">{{ p }}</button>
                <button type="button" @click="nextPage" :disabled="page >= totalPages" class="h-8 px-3 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] text-[12.5px] font-medium hover:bg-[var(--border)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors">Next</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Sidebar -->
      <div class="col-span-12 xl:col-span-3 space-y-4 min-w-0">
        <div class="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] shadow-sm p-4">
          <h3 class="text-[13px] font-bold text-slate-900 dark:text-white mb-3">Kategori</h3>
          <div class="space-y-1">
            <button v-for="k in kategoriSummary" :key="k.name" type="button" @click="kategoriFilter = k.name; search=''" class="w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-[13px] hover:bg-slate-50 dark:hover:bg-[var(--surface-2)] transition" :class="kategoriFilter === k.name ? 'bg-slate-900 text-white' : 'text-slate-700 dark:text-white'">
              <span class="flex items-center gap-2">
                <span class="w-2 h-2 rounded-full" :class="kategoriDotClass(k.name)"></span>
                {{ k.name }}
              </span>
              <span class="text-[11px] font-semibold" :class="kategoriFilter === k.name ? 'text-white/80' : 'text-slate-400'">{{ k.count }}</span>
            </button>
          </div>
          <button type="button" class="mt-2 text-[12px] text-blue-600 hover:underline font-medium">Lihat semua kategori →</button>
        </div>
        <div class="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] shadow-sm p-4">
          <h3 class="text-[13px] font-bold text-slate-900 dark:text-white mb-2">Total kontribusi</h3>
          <div class="text-[24px] font-bold text-slate-900 dark:text-white">{{ items.length }} <span class="text-[13px] font-normal text-slate-500">artikel</span></div>
          <div class="mt-1 text-[11.5px] text-slate-500 dark:text-[var(--text-muted)]">Dari {{ penulisOptions.length - 1 }} penulis</div>
        </div>
        <div class="bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/20 rounded-2xl p-4">
          <h3 class="text-[13px] font-bold text-blue-900 dark:text-blue-300 mb-2">Tips Manajemen Berita</h3>
          <ul class="text-[12px] text-blue-800 dark:text-blue-200 space-y-1.5 list-disc list-inside">
            <li>Gunakan judul yang jelas dan informatif</li>
            <li>Tambahkan gambar cover untuk menarik perhatian</li>
            <li>Set status Draft sebelum publish</li>
            <li>Jadwalkan publish untuk waktu terbaik</li>
          </ul>
        </div>
      </div>
    </div>

    <p v-if="error" class="mt-3 text-sm text-red-600">{{ error }}</p>

    <ConfirmDeleteModal :open="confirmOpen" title="Hapus berita?" :message="confirmMessage" confirm-text="Hapus" :loading="confirmLoading" @update:open="confirmOpen = $event" @confirm="onConfirmDelete" />
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'auth' })
const { data: meData } = await useFetch('/api/auth/me')
const me = computed(() => (meData.value as any)?.user)
const isPenulis = computed(() => me.value?.role === 'penulis')
const { data, refresh } = await useFetch<any[]>('/api/berita?status=all&limit=200')
const items = computed(() => data.value || [])
const loading = ref(false)
const error = ref('')

const search = ref('')
const statusFilter = ref('')
const kategoriFilter = ref('Semua')
const penulisFilter = ref('Semua')
const sortFilter = ref('newest')
const dateFrom = ref('')
const dateTo = ref('')
const pageSize = ref(10)
const page = ref(1)
const viewMode = ref<'list' | 'grid'>('list')
const openDrop = ref<string | null>(null)

function toggleDrop(name: string) { openDrop.value = openDrop.value === name ? null : name }

const kategoriOptions = computed(() => {
  const set = new Set<string>(['Semua'])
  items.value.forEach((r: any) => { if (r.categoryName) set.add(r.categoryName) })
  return Array.from(set)
})
const penulisOptions = computed(() => {
  const set = new Set<string>(['Semua'])
  items.value.forEach((r: any) => { if (r.authorName) set.add(r.authorName) })
  return Array.from(set)
})
const kategoriSummary = computed(() => {
  const map = new Map<string, number>()
  items.value.forEach((r: any) => {
    const k = r.categoryName || 'Tanpa Kategori'
    map.set(k, (map.get(k) || 0) + 1)
  })
  const arr = Array.from(map.entries()).map(([name, count]) => ({ name, count }))
  arr.unshift({ name: 'Semua', count: items.value.length })
  return arr
})

const countPublished = computed(() => items.value.filter((r: any) => r.status === 'published').length)
const countPending = computed(() => items.value.filter((r: any) => r.status === 'pending').length)
const countDraft = computed(() => items.value.filter((r: any) => r.status === 'draft').length)
const countScheduled = computed(() => items.value.filter((r: any) => r.status === 'scheduled' || (r.scheduledAt && r.status !== 'published')).length)

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase()
  return items.value.filter((r: any) => {
    if (statusFilter.value && r.status !== statusFilter.value) return false
    if (kategoriFilter.value !== 'Semua' && r.categoryName !== kategoriFilter.value) return false
    if (penulisFilter.value !== 'Semua' && r.authorName !== penulisFilter.value) return false
    if (dateFrom.value) {
      if (new Date(r.publishedAt || r.createdAt) < new Date(dateFrom.value)) return false
    }
    if (dateTo.value) {
      const to = new Date(dateTo.value); to.setDate(to.getDate() + 1)
      if (new Date(r.publishedAt || r.createdAt) >= to) return false
    }
    if (!q) return true
    return [r?.title, r?.slug, r?.authorName, r?.categoryName].some((v) => String(v ?? '').toLowerCase().includes(q))
  }).sort((a: any, b: any) => {
    if (sortFilter.value === 'oldest') return new Date(a.publishedAt || a.createdAt).getTime() - new Date(b.publishedAt || b.createdAt).getTime()
    if (sortFilter.value === 'az') return String(a.title || '').localeCompare(String(b.title || ''))
    if (sortFilter.value === 'views') return (b.views || 0) - (a.views || 0)
    return new Date(b.publishedAt || b.createdAt).getTime() - new Date(a.publishedAt || a.createdAt).getTime()
  })
})

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / pageSize.value)))
const paginated = computed(() => {
  const start = (page.value - 1) * pageSize.value
  return filtered.value.slice(start, start + pageSize.value)
})
watch([search, statusFilter, kategoriFilter, penulisFilter, sortFilter, dateFrom, dateTo, pageSize, viewMode], () => { page.value = 1 })
watch(totalPages, (tp) => { if (page.value > tp) page.value = tp })

function prevPage() { if (page.value > 1) page.value-- }
function nextPage() { if (page.value < totalPages.value) page.value++ }
const pageNumbers = computed(() => {
  const tp = totalPages.value
  if (tp <= 7) return Array.from({ length: tp }, (_, i) => i + 1)
  const cur = page.value
  const set = new Set<number>([1, tp])
  for (let i = Math.max(2, cur - 1); i <= Math.min(tp - 1, cur + 1); i++) set.add(i)
  return Array.from(set).sort((a, b) => a - b)
})

// Selection
const selected = ref<Set<number>>(new Set())
const allSelected = computed(() => paginated.value.length > 0 && paginated.value.every((r: any) => selected.value.has(r.id)))
const someSelected = computed(() => paginated.value.some((r: any) => selected.value.has(r.id)) && !allSelected.value)
function toggleAll(e: Event) {
  const checked = (e.target as HTMLInputElement).checked
  const next = new Set(selected.value)
  for (const r of paginated.value) { if (checked) next.add(r.id); else next.delete(r.id) }
  selected.value = next
}
function toggleRow(id: number) {
  const next = new Set(selected.value)
  if (next.has(id)) next.delete(id); else next.add(id)
  selected.value = next
}
watch(items, (newItems) => {
  const ids = new Set((newItems || []).map((r: any) => r.id))
  const next = new Set(Array.from(selected.value).filter((id) => ids.has(id)))
  if (next.size !== selected.value.size) selected.value = next
})

// Confirm delete
const confirmOpen = ref(false)
const confirmIds = ref<number[]>([])
const confirmLoading = ref(false)
const confirmMessage = computed(() => {
  if (confirmIds.value.length > 1) return `Hapus ${confirmIds.value.length} berita terpilih? Tindakan ini tidak dapat dibatalkan.`
  return 'Hapus berita ini? Tindakan ini tidak dapat dibatalkan.'
})

function resetFilters() {
  search.value = ''
  statusFilter.value = ''
  kategoriFilter.value = 'Semua'
  penulisFilter.value = 'Semua'
  sortFilter.value = 'newest'
  dateFrom.value = ''
  dateTo.value = ''
}

async function remove(id: number) {
  confirmIds.value = [id]
  confirmOpen.value = true
}

async function toggleComments(row: any) {
  try {
    await $fetch(`/api/berita/${row.id}`, { method: 'PUT', body: { allowComments: !row.allowComments } })
    row.allowComments = !row.allowComments
  } catch (e: any) {
    error.value = e?.data?.statusMessage || 'Gagal memperbarui'
  }
}

async function bulkPublish() {
  for (const id of Array.from(selected.value)) {
    await $fetch(`/api/berita/${id}`, { method: 'PUT', body: { status: 'published' } }).catch(() => {})
  }
  selected.value.clear()
  await refresh()
}
async function bulkDraft() {
  for (const id of Array.from(selected.value)) {
    await $fetch(`/api/berita/${id}`, { method: 'PUT', body: { status: 'draft' } }).catch(() => {})
  }
  selected.value.clear()
  await refresh()
}
async function bulkDelete() {
  confirmIds.value = Array.from(selected.value)
  confirmOpen.value = true
}

function navigateToComments(row: any) {
  navigateTo(`/admin/komentar?beritaId=${row.id}`)
}

async function onConfirmDelete() {
  confirmLoading.value = true
  try {
    for (const id of confirmIds.value) {
      await $fetch(`/api/berita/${id}`, { method: 'DELETE' }).catch(() => {})
    }
    const next = new Set(selected.value)
    for (const id of confirmIds.value) next.delete(id)
    selected.value = next
    confirmOpen.value = false
    confirmIds.value = []
    await refresh()
  } finally {
    confirmLoading.value = false
  }
}

// Helpers
function isEdited(row: any) {
  return row.updatedAt && row.createdAt && row.updatedAt !== row.createdAt
}
function initials(name: string) {
  return (name || '?').split(' ').map((w: string) => w[0]).join('').slice(0, 2).toUpperCase()
}
function thumbClass(cat: string) {
  const colors = ['bg-blue-500', 'bg-emerald-500', 'bg-violet-500', 'bg-amber-500', 'bg-rose-500', 'bg-teal-500', 'bg-indigo-500', 'bg-orange-500']
  let h = 0
  for (let i = 0; i < (cat || '').length; i++) h = (h * 31 + cat.charCodeAt(i)) >>> 0
  return colors[h % colors.length]
}
function kategoriBadgeClass(cat: string) {
  const map: Record<string, string> = {
    'Pendidikan': 'bg-blue-50 text-blue-700',
    'Kebudayaan': 'bg-emerald-50 text-emerald-700',
    'Pengumuman': 'bg-amber-50 text-amber-700',
    'Kegiatan Dinas': 'bg-violet-50 text-violet-700',
    'Informasi Publik': 'bg-teal-50 text-teal-700',
    'Siaran Pers': 'bg-rose-50 text-rose-700',
  }
  return map[cat || ''] || 'bg-slate-100 text-slate-600'
}
function kategoriDotClass(cat: string) {
  const map: Record<string, string> = {
    'Pendidikan': 'bg-blue-500',
    'Kebudayaan': 'bg-emerald-500',
    'Pengumuman': 'bg-amber-500',
    'Kegiatan Dinas': 'bg-violet-500',
    'Informasi Publik': 'bg-teal-500',
    'Siaran Pers': 'bg-rose-500',
  }
  return map[cat || ''] || 'bg-slate-400'
}
function statusLabel(status: string, scheduledAt: any) {
  if (status === 'published') return 'Published'
  if (status === 'draft') return 'Draft'
  if (status === 'scheduled' || scheduledAt) return 'Scheduled'
  if (status === 'archived') return 'Archived'
  return status || 'Draft'
}
function statusBadgeClass(status: string, scheduledAt: any) {
  if (status === 'published') return 'bg-emerald-50 text-emerald-700 ring-emerald-600/20'
  if (status === 'scheduled' || scheduledAt) return 'bg-amber-50 text-amber-700 ring-amber-600/20'
  if (status === 'archived') return 'bg-slate-100 text-slate-600 ring-slate-600/20'
  return 'bg-slate-100 text-slate-600 ring-slate-600/20'
}
function statusDotClass(status: string, scheduledAt: any) {
  if (status === 'published') return 'bg-emerald-500'
  if (status === 'scheduled' || scheduledAt) return 'bg-amber-500'
  return 'bg-slate-400'
}
function formatDate(input: any) {
  if (!input) return ''
  const d = new Date(input)
  return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
}
function formatTime(input: any) {
  if (!input) return ''
  const d = new Date(input)
  return d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
}

onMounted(() => {
  // @ts-ignore
  window.HSStaticMethods?.autoInit?.()
  // @ts-ignore
  window.HSDropdown?.autoInit?.()
})
</script>