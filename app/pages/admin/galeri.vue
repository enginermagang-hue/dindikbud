<template>
  <div>
    <!-- Topbar -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
      <div>
        <div class="flex items-center gap-2 text-[13px] text-slate-500">
          <span>Admin</span><span class="text-slate-300">/</span>
          <span>Galeri</span><span class="text-slate-300">/</span>
          <span class="font-semibold text-slate-900 dark:text-white">Foto</span>
        </div>
        <h1 class="text-[22px] font-bold tracking-tight text-slate-900 dark:text-white mt-0.5">Galeri Foto Kegiatan Dinas</h1>
      </div>
      <div class="flex items-center gap-2.5 w-full sm:w-auto">
        <button type="button" class="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] text-sm font-medium hover:bg-slate-50 dark:hover:bg-[var(--surface-2)] transition" @click="albumModal?.open()">
          <svg class="w-4 h-4 text-slate-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" /></svg>
          Buat Album Baru
        </button>
        <button type="button" class="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold shadow-lg shadow-blue-600/20 hover:bg-blue-700 transition" @click="uploadModal?.open()">
          <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>
          Upload Foto Baru
        </button>
      </div>
    </div>

    <!-- Stats -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <div class="bg-white dark:bg-[var(--surface)] rounded-[16px] border border-slate-200 dark:border-[var(--border)] shadow-sm p-5">
        <div class="flex items-center justify-between">
          <div class="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-500/15 text-blue-600 flex items-center justify-center">
            <svg class="w-[18px] h-[18px]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" /></svg>
          </div>
          <span class="text-[11px] font-medium px-2 py-1 rounded-full bg-emerald-50 text-emerald-700">+12% bulan ini</span>
        </div>
        <div class="mt-4 text-[28px] font-extrabold tracking-tight text-slate-900 dark:text-white">{{ photos.length }}</div>
        <div class="text-[13px] text-slate-500 font-medium">Total Foto</div>
      </div>
      <div class="bg-white dark:bg-[var(--surface)] rounded-[16px] border border-slate-200 dark:border-[var(--border)] shadow-sm p-5">
        <div class="flex items-center justify-between">
          <div class="w-10 h-10 rounded-xl bg-violet-50 dark:bg-violet-500/15 text-violet-600 flex items-center justify-center">
            <svg class="w-[18px] h-[18px]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" /></svg>
          </div>
          <span class="text-[11px] font-medium px-2 py-1 rounded-full bg-slate-100 dark:bg-[var(--surface-2)] text-slate-600 dark:text-[var(--text-muted)]">{{ activeAlbums }} aktif</span>
        </div>
        <div class="mt-4 text-[28px] font-extrabold tracking-tight text-slate-900 dark:text-white">{{ albums.length }}</div>
        <div class="text-[13px] text-slate-500 font-medium">Album</div>
      </div>
      <div class="bg-white dark:bg-[var(--surface)] rounded-[16px] border border-slate-200 dark:border-[var(--border)] shadow-sm p-5">
        <div class="flex items-center justify-between">
          <div class="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-500/15 text-amber-600 flex items-center justify-center">
            <svg class="w-[18px] h-[18px]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
          </div>
          <span class="text-[11px] font-medium px-2 py-1 rounded-full bg-blue-50 text-blue-700">Trending</span>
        </div>
        <div class="mt-4 text-[28px] font-extrabold tracking-tight text-slate-900 dark:text-white">{{ formatViews(totalViews) }}</div>
        <div class="text-[13px] text-slate-500 font-medium">Total Views bulan ini</div>
      </div>
      <div class="bg-white dark:bg-[var(--surface)] rounded-[16px] border border-slate-200 dark:border-[var(--border)] shadow-sm p-5">
        <div class="flex items-center justify-between">
          <div class="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-500/15 text-rose-600 flex items-center justify-center">
            <svg class="w-[18px] h-[18px]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>
          </div>
          <span class="text-[11px] font-medium px-2 py-1 rounded-full bg-slate-100 dark:bg-[var(--surface-2)] text-slate-600 dark:text-[var(--text-muted)]">{{ Math.round(storagePercent) }}%</span>
        </div>
        <div class="mt-4 text-[28px] font-extrabold tracking-tight text-slate-900 dark:text-white">{{ formatSize(storageUsage) }}</div>
        <div class="text-[13px] text-slate-500 font-medium">Storage Foto</div>
      </div>
    </div>

    <!-- Main layout -->
    <div class="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-6 mt-6">
      <!-- Main -->
      <div class="space-y-6 min-w-0">
        <!-- Albums -->
        <div v-if="albums.length">
          <div class="flex items-center justify-between mb-3">
            <h3 class="font-semibold text-[14px] text-slate-900 dark:text-white flex items-center gap-2">
              <svg class="w-[18px] h-[18px] text-slate-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" /></svg>
              Album Kegiatan
            </h3>
            <button type="button" class="text-[13px] font-medium text-blue-600 hover:underline" @click="albumFilter = ''; statusFilter = 'Semua'; search = ''; sortBy = 'terbaru'"> Lihat semua album → </button>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div v-for="a in albums" :key="a.id" class="group relative rounded-2xl bg-white dark:bg-[var(--surface)] border border-slate-200 dark:border-[var(--border)] shadow-sm overflow-hidden">
              <div class="aspect-[16/10] bg-slate-100 dark:bg-[var(--surface-2)]">
                <img v-if="a.coverImageId" :src="`/api/media/${a.coverImageId}`" alt="" class="w-full h-full object-cover" loading="lazy" />
                <div v-else class="w-full h-full flex items-center justify-center text-slate-400">
                  <svg class="w-8 h-8" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" /></svg>
                </div>
              </div>
              <div class="p-3">
                <p class="text-[13.5px] font-semibold text-slate-900 dark:text-white truncate">{{ a.title }}</p>
                <p class="text-[12px] text-slate-500 mt-0.5">{{ a.photoCount }} foto</p>
              </div>
              <span class="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-semibold" :class="a.status === 'aktif' || !a.status ? 'bg-emerald-500/90 text-white' : 'bg-slate-500/90 text-white'">{{ a.status === 'aktif' || !a.status ? 'Aktif' : 'Arsip' }}</span>
              <div class="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button type="button" class="w-8 h-8 rounded-lg bg-black/60 text-white flex items-center justify-center hover:bg-black/80" @click="albumModal?.open(a)" aria-label="Edit album">
                  <svg class="w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9" /><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z" /></svg>
                </button>
                <button type="button" class="w-8 h-8 rounded-lg bg-black/60 text-white flex items-center justify-center hover:bg-red-600" @click="askDeleteAlbum(a)" aria-label="Hapus album">
                  <svg class="w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /></svg>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Photos -->
        <div class="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] shadow-sm overflow-hidden">
          <div class="p-5 border-b border-slate-100 dark:border-[var(--border)] space-y-4">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 class="font-semibold text-[14px] text-slate-900 dark:text-white flex items-center gap-2">
                  <svg class="w-[18px] h-[18px] text-slate-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" /></svg>
                  Semua Foto
                </h3>
                <p class="text-[12.5px] text-slate-500 mt-0.5">{{ filtered.length }} foto ditemukan</p>
              </div>
              <div class="flex items-center gap-2 w-full sm:w-auto flex-wrap">
                <button v-if="selected.size" type="button" class="px-3 py-1.5 rounded-full bg-red-50 text-red-600 text-[12px] font-medium hover:bg-red-100" @click="askDeleteSelected">Hapus ({{ selected.size }})</button>
                <button v-if="selected.size" type="button" class="px-3 py-1.5 rounded-full border border-slate-200 bg-white text-[12px] font-medium hover:bg-slate-50" @click="showMoveAlbum = true">Pindah Album</button>
                <select v-model="albumFilter" class="h-9 px-2 rounded-xl bg-slate-50 dark:bg-[var(--surface-2)] border border-slate-200 dark:border-[var(--border)] text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all">
                  <option value="">Semua Album</option>
                  <option v-for="a in albums" :key="a.id" :value="String(a.id)">{{ a.title }}</option>
                </select>
                <select v-model="statusFilter" class="h-9 px-2 rounded-xl bg-slate-50 dark:bg-[var(--surface-2)] border border-slate-200 dark:border-[var(--border)] text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all">
                  <option value="Semua">Status: Semua</option>
                  <option value="aktif">Aktif</option>
                  <option value="arsip">Arsip</option>
                </select>
                <select v-model="sortBy" class="h-9 px-2 rounded-xl bg-slate-50 dark:bg-[var(--surface-2)] border border-slate-200 dark:border-[var(--border)] text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all">
                  <option value="terbaru">Terbaru</option>
                  <option value="terlama">Terlama</option>
                  <option value="nama">Nama</option>
                  <option value="populer">Populer</option>
                </select>
                <div class="flex items-center rounded-xl border border-slate-200 dark:border-[var(--border)] p-1 bg-slate-50 dark:bg-[var(--surface-2)]">
                  <button type="button" @click="viewMode = 'grid'" class="w-8 h-8 rounded-lg flex items-center justify-center transition" :class="viewMode === 'grid' ? 'bg-white dark:bg-[var(--surface)] shadow-sm text-slate-900 dark:text-white' : 'text-slate-400'">
                    <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>
                  </button>
                  <button type="button" @click="viewMode = 'list'" class="w-8 h-8 rounded-lg flex items-center justify-center transition" :class="viewMode === 'list' ? 'bg-white dark:bg-[var(--surface)] shadow-sm text-slate-900 dark:text-white' : 'text-slate-400'">
                    <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>
                  </button>
                </div>
                <div class="relative flex-1 sm:flex-none">
                  <input v-model="search" type="text" placeholder="Cari foto..." class="h-9 pl-3 pr-3 rounded-xl bg-slate-50 dark:bg-[var(--surface-2)] border border-slate-200 dark:border-[var(--border)] text-[13px] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all w-full sm:w-56" />
                </div>
              </div>
            </div>
            <div class="flex items-center justify-between">
              <div class="text-[12px] text-slate-500">{{ filtered.length }} foto ditemukan</div>
              <button v-if="search || albumFilter || statusFilter !== 'Semua' || sortBy !== 'terbaru'" type="button" @click="resetFilters" class="text-[12px] text-blue-600 hover:underline">Reset Filter</button>
            </div>
          </div>

          <div class="p-5">
            <div v-if="pending" class="py-10 text-center text-[13px] text-slate-500">Memuat...</div>
            <div v-else-if="!filtered.length" class="bg-white dark:bg-[var(--surface)] rounded-[16px] border border-dashed border-slate-300 dark:border-[var(--border)] p-12 text-center">
              <div class="w-14 h-14 mx-auto rounded-2xl bg-slate-100 dark:bg-[var(--surface-2)] flex items-center justify-center text-slate-400">
                <svg class="w-6 h-6" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" /></svg>
              </div>
              <div class="mt-4 font-semibold text-slate-900 dark:text-white">Tidak ada foto ditemukan</div>
              <div class="mt-1 text-[13px] text-slate-500">Coba ubah filter atau kata kunci pencarian</div>
              <button type="button" @click="resetFilters" class="mt-4 px-4 py-2 rounded-xl bg-slate-900 text-white text-[13px] font-medium">Reset Filter</button>
            </div>

            <!-- Grid view -->
            <div v-else-if="viewMode === 'grid'" class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              <div v-for="p in filtered" :key="p.id" class="group relative aspect-square rounded-xl overflow-hidden border border-slate-200 dark:border-[var(--border)] bg-slate-100 dark:bg-[var(--surface-2)]">
                <img :src="`/api/media/${p.driveFileId}`" :alt="p.altText || p.caption || ''" class="w-full h-full object-cover" loading="lazy" />
                <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <label class="absolute top-2 left-2 w-6 h-6 rounded-md bg-black/50 flex items-center justify-center cursor-pointer">
                  <input type="checkbox" class="w-3.5 h-3.5 accent-blue-600" :checked="selected.has(p.id)" @change="toggleSelect(p.id)" />
                </label>
                <div class="absolute bottom-2 left-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <p class="text-[11.5px] text-white truncate">{{ p.title || p.caption || 'Tanpa judul' }}</p>
                  <p class="text-[10.5px] text-white/70 truncate">{{ p.albumTitle || 'Tanpa album' }}</p>
                </div>
                <div class="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button type="button" class="w-7 h-7 rounded-lg bg-black/60 text-white flex items-center justify-center hover:bg-black/80" @click="photoModal?.open(p)" aria-label="Edit foto">
                    <svg class="w-3 h-3" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9" /><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z" /></svg>
                  </button>
                  <button type="button" class="w-7 h-7 rounded-lg bg-black/60 text-white flex items-center justify-center hover:bg-red-600" @click="askDeletePhoto(p)" aria-label="Hapus foto">
                    <svg class="w-3 h-3" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /></svg>
                  </button>
                </div>
                <span v-if="p.showInSlider" class="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-amber-500/90 text-white text-[9px] font-semibold">Slider</span>
              </div>
            </div>

            <!-- List view -->
            <div v-else class="space-y-2">
              <div v-for="p in filtered" :key="p.id" class="flex items-center gap-3 p-3 rounded-xl border border-slate-200 dark:border-[var(--border)] hover:bg-slate-50 dark:hover:bg-[var(--surface-2)] transition">
                <input type="checkbox" class="w-4 h-4 accent-blue-600" :checked="selected.has(p.id)" @change="toggleSelect(p.id)" />
                <img :src="`/api/media/${p.driveFileId}`" :alt="p.altText || p.caption || ''" class="w-14 h-14 rounded-lg object-cover shrink-0" loading="lazy" />
                <div class="flex-1 min-w-0">
                  <div class="font-medium text-[13.5px] text-slate-900 dark:text-white truncate">{{ p.title || p.caption || 'Tanpa judul' }}</div>
                  <div class="text-[11.5px] text-slate-500 truncate">{{ p.albumTitle || 'Tanpa album' }} • {{ formatSize(p.size) }}</div>
                </div>
                <div class="flex items-center gap-1">
                  <button type="button" class="w-8 h-8 rounded-lg border border-slate-200 dark:border-[var(--border)] hover:bg-slate-50 dark:hover:bg-[var(--surface-2)] bg-white dark:bg-[var(--surface)] flex items-center justify-center" @click="photoModal?.open(p)" aria-label="Edit">
                    <svg class="w-3.5 h-3.5 text-slate-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9" /><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z" /></svg>
                  </button>
                  <button type="button" class="w-8 h-8 rounded-lg border border-slate-200 dark:border-[var(--border)] hover:bg-red-50 hover:text-red-600 bg-white dark:bg-[var(--surface)] flex items-center justify-center" @click="askDeletePhoto(p)" aria-label="Hapus">
                    <svg class="w-3.5 h-3.5 text-slate-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /></svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Aside -->
      <aside class="space-y-4 xl:sticky xl:top-[84px]">
        <div class="bg-white dark:bg-[var(--surface)] rounded-[16px] border border-slate-200 dark:border-[var(--border)] shadow-sm p-5">
          <div class="flex items-center justify-between">
            <h3 class="font-semibold text-[14px] text-slate-900 dark:text-white flex items-center gap-2">
              <svg class="w-4 h-4 text-slate-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>
              Penyimpanan
            </h3>
            <span class="text-[11px] font-medium px-2 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200">{{ Math.round(storagePercent) }}%</span>
          </div>
          <div class="mt-4">
            <div class="flex justify-between text-[12px] mb-2">
              <span class="text-slate-500">{{ formatSize(storageUsage) }} / {{ formatSize(storageLimit) }}</span>
              <span class="font-medium text-slate-900 dark:text-white">{{ formatSize(storageFree) }} sisa</span>
            </div>
            <div class="h-2.5 rounded-full bg-slate-100 dark:bg-[var(--surface-2)] overflow-hidden">
              <div class="h-full bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full" :style="{ width: Math.min(100, storagePercent) + '%' }"></div>
            </div>
            <div v-if="storageSource === 'fallback'" class="mt-2 text-[10px] text-slate-400">Kuota Drive tidak tersedia, menggunakan estimasi dari database.</div>
          </div>
          <div class="mt-4 grid grid-cols-2 gap-2">
            <button type="button" class="py-2 rounded-xl bg-blue-600 text-white text-[12px] font-semibold hover:bg-blue-700">Kompres Semua</button>
            <button type="button" class="py-2 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] text-[12px] font-medium hover:bg-slate-50 dark:hover:bg-[var(--surface-2)]" @click="showStorageModal = true">Kelola</button>
          </div>
          <div class="mt-4 text-[11px] text-slate-500 leading-relaxed">Tip: Aktifkan kompresi otomatis saat upload untuk hemat 40% storage tanpa kehilangan kualitas signifikan.</div>
        </div>
        <div class="bg-white dark:bg-[var(--surface)] rounded-[16px] border border-slate-200 dark:border-[var(--border)] shadow-sm p-5">
          <h3 class="font-semibold text-[14px] text-slate-900 dark:text-white flex items-center gap-2">
            <svg class="w-4 h-4 text-amber-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
            Foto Populer Bulan Ini
          </h3>
          <div class="mt-4 space-y-3">
            <div v-for="p in popularPhotos" :key="p.id" class="flex gap-3 group cursor-pointer" @click="photoModal?.open(p)">
              <img :src="`/api/media/${p.driveFileId}`" alt="" class="w-14 h-14 rounded-xl object-cover shrink-0" loading="lazy" />
              <div class="flex-1 min-w-0">
                <div class="text-[13px] font-medium text-slate-900 dark:text-white truncate">{{ p.title || p.caption || 'Tanpa judul' }}</div>
                <div class="text-[11px] text-slate-500 truncate">{{ p.albumTitle || 'Tanpa album' }}</div>
                <div class="mt-1 flex items-center gap-2 text-[11px] text-slate-500">
                  <span class="flex items-center gap-1"><svg class="w-3 h-3" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg> {{ formatViews(p.views) }}</span>
                </div>
              </div>
            </div>
            <div v-if="!popularPhotos.length" class="text-[12px] text-slate-500">Belum ada data.</div>
          </div>
        </div>
      </aside>
    </div>

    <!-- Move album dialog -->
    <div v-if="showMoveAlbum" class="fixed inset-0 z-[100] flex items-center justify-center bg-black/50">
      <div class="bg-white dark:bg-[var(--surface)] rounded-2xl p-5 w-full max-w-sm shadow-xl">
        <h3 class="text-[15px] font-semibold mb-3 text-slate-900 dark:text-white">Pindah Album</h3>
        <select v-model="moveTargetAlbum" class="w-full h-9 px-2 rounded-xl bg-slate-50 dark:bg-[var(--surface-2)] border border-slate-200 dark:border-[var(--border)] text-[13px] mb-4">
          <option :value="null">Tanpa Album</option>
          <option v-for="a in albums" :key="a.id" :value="a.id">{{ a.title }}</option>
        </select>
        <div class="flex justify-end gap-2">
          <button type="button" class="px-4 py-2 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] text-[13px] font-medium" @click="showMoveAlbum = false">Batal</button>
          <button type="button" class="px-4 py-2 rounded-xl bg-[#2563eb] text-white text-[13px] font-semibold" @click="runMoveAlbum">Pindahkan</button>
        </div>
      </div>
    </div>

    <!-- Storage detail modal -->
    <div v-if="showStorageModal" class="fixed inset-0 z-[100] flex items-center justify-center bg-black/50" @click.self="showStorageModal = false">
      <div class="bg-white dark:bg-[var(--surface)] rounded-2xl p-6 w-full max-w-md shadow-xl">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-[16px] font-semibold text-slate-900 dark:text-white">Detail Penyimpanan</h3>
          <button type="button" class="w-8 h-8 rounded-full bg-slate-100 dark:bg-[var(--surface-2)] flex items-center justify-center text-slate-500 hover:bg-slate-200" @click="showStorageModal = false">✕</button>
        </div>
        <div class="space-y-3 text-[13px]">
          <div class="flex justify-between">
            <span class="text-slate-500">Sumber data</span>
            <span class="font-medium text-slate-900 dark:text-white">{{ storageSource === 'drive' ? 'Google Drive' : 'Estimasi (Database)' }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-slate-500">Terpakai</span>
            <span class="font-medium text-slate-900 dark:text-white">{{ formatSize(storageUsage) }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-slate-500">Limit</span>
            <span class="font-medium text-slate-900 dark:text-white">{{ formatSize(storageLimit) }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-slate-500">Sisa</span>
            <span class="font-medium text-slate-900 dark:text-white">{{ formatSize(storageFree) }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-slate-500">Persentase</span>
            <span class="font-medium text-slate-900 dark:text-white">{{ Math.round(storagePercent) }}%</span>
          </div>
          <div v-if="storageSource === 'fallback'" class="mt-2 p-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 text-[12px] text-amber-700 dark:text-amber-300">
            Kuota Google Drive tidak tersedia. Nilai di atas merupakan estimasi dari total ukuran file yang tercatat di database.
          </div>
        </div>
        <div class="mt-5 flex justify-end">
          <button type="button" class="px-4 py-2 rounded-xl bg-[#2563eb] text-white text-[13px] font-semibold" @click="showStorageModal = false">Tutup</button>
        </div>
      </div>
    </div>

    <AdminGaleriUploadModal ref="uploadModal" :albums="albums" @saved="reload" />
    <AdminGaleriAlbumModal ref="albumModal" @saved="reload" />
    <AdminGaleriPhotoModal ref="photoModal" :albums="albums" :is-penulis="isPenulis" @saved="reload" />

    <ConfirmDeleteModal
      v-model:open="confirm.open"
      :title="confirm.title"
      :message="confirm.message"
      :loading="deleting"
      @confirm="runDelete"
    />
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'auth' })

useSeoMeta({ title: 'Galeri - Admin' })

const { data: meData } = await useFetch('/api/auth/me')
const me = computed(() => (meData.value as any)?.user)
const isPenulis = computed(() => me.value?.role === 'penulis')

const uploadModal = ref<any>(null)
const albumModal = ref<any>(null)
const photoModal = ref<any>(null)

const albums = ref<any[]>([])
const photos = ref<any[]>([])
const pending = ref(true)
const search = ref('')
const albumFilter = ref('')
const statusFilter = ref('Semua')
const sortBy = ref('terbaru')
const viewMode = ref<'grid' | 'list'>('grid')
const selected = ref(new Set<number>())
const deleting = ref(false)
const showMoveAlbum = ref(false)
const showStorageModal = ref(false)
const moveTargetAlbum = ref<number | null>(null)

const confirm = reactive({
  open: false,
  title: '',
  message: '',
  action: '' as '' | 'photo' | 'photos' | 'album',
  id: 0 as number,
})

const filtered = computed(() => {
  const term = search.value.trim().toLowerCase()
  let list = photos.value.filter((p) => {
    if (albumFilter.value && String(p.albumId || '') !== albumFilter.value) return false
    if (statusFilter.value !== 'Semua' && p.status !== statusFilter.value) return false
    if (term && !((p.title || p.caption || '').toLowerCase().includes(term))) return false
    return true
  })
  if (sortBy.value === 'terlama') list = [...list].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
  else if (sortBy.value === 'nama') list = [...list].sort((a, b) => String(a.title || a.caption || '').localeCompare(String(b.title || b.caption || '')))
  else if (sortBy.value === 'populer') list = [...list].sort((a, b) => (b.views || 0) - (a.views || 0))
  else list = [...list].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  return list
})

const popularPhotos = computed(() => [...photos.value].sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 5))

const activeAlbums = computed(() => albums.value.filter((a) => a.status === 'aktif' || !a.status).length)
const totalViews = computed(() => photos.value.reduce((s: number, p: any) => s + (Number(p?.views) || 0), 0))
const totalSize = computed(() => photos.value.reduce((s: number, p: any) => s + (Number(p?.size) || 0), 0))

const storageLimit = computed(() => storage.value?.limit ?? (10 * 1024 * 1024 * 1024))
const storageUsage = computed(() => storage.value?.usage ?? totalSize.value)
const storagePercent = computed(() => storage.value?.percent ?? Math.min(100, (totalSize.value / storageLimit.value) * 100))
const storageFree = computed(() => storage.value?.free ?? (storageLimit.value - totalSize.value))
const storageSource = computed(() => storage.value?.source ?? 'fallback')

const storage = ref<{ source: string; limit: number | null; usage: number | null; free: number | null; percent: number | null } | null>(null)
async function loadStorage() {
  try { storage.value = await $fetch<any>('/api/admin/storage') } catch (e) { storage.value = null }
}
onMounted(() => { reload(); loadStorage() })

function formatSize(bytes: any) {
  const b = Number(bytes) || 0
  if (!b) return '—'
  if (b < 1024) return b + ' B'
  if (b < 1024 * 1024) return (b / 1024).toFixed(1) + ' KB'
  if (b < 1024 * 1024 * 1024) return (b / (1024 * 1024)).toFixed(1) + ' MB'
  return (b / (1024 * 1024 * 1024)).toFixed(1) + ' GB'
}
function formatViews(v: any) {
  const n = Number(v) || 0
  if (n >= 1000) return (n / 1000).toFixed(1) + 'K'
  return String(n)
}

async function reload() {
  pending.value = true
  try {
    const [a, p] = await Promise.all([
      $fetch<any[]>('/api/galeri/albums'),
      $fetch<any[]>('/api/galeri', { query: { limit: 500 } }),
    ])
    albums.value = a
    photos.value = p
    selected.value = new Set()
  } catch (e) {
    console.error('galeri reload', e)
  } finally {
    pending.value = false
  }
}

function toggleSelect(id: number) {
  const next = new Set(selected.value)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  selected.value = next
}

function askDeletePhoto(p: any) {
  confirm.action = 'photo'
  confirm.id = p.id
  confirm.title = 'Hapus Foto'
  confirm.message = 'Yakin ingin menghapus foto ini dari galeri?'
  confirm.open = true
}

function askDeleteSelected() {
  confirm.action = 'photos'
  confirm.title = 'Hapus Foto Terpilih'
  confirm.message = `Yakin ingin menghapus ${selected.value.size} foto terpilih?`
  confirm.open = true
}

function askDeleteAlbum(a: any) {
  confirm.action = 'album'
  confirm.id = a.id
  confirm.title = 'Hapus Album'
  confirm.message = `Album "${a.title}" beserta ${a.photoCount} fotonya akan dihapus. Lanjutkan?`
  confirm.open = true
}

async function runDelete() {
  deleting.value = true
  try {
    if (confirm.action === 'photo') {
      await $fetch(`/api/galeri/${confirm.id}`, { method: 'DELETE' })
    } else if (confirm.action === 'photos') {
      const ids = Array.from(selected.value).join(',')
      await $fetch(`/api/galeri?ids=${ids}`, { method: 'DELETE' })
    } else if (confirm.action === 'album') {
      await $fetch(`/api/galeri/albums/${confirm.id}`, { method: 'DELETE' })
    }
    confirm.open = false
    await reload()
  } catch (e: any) {
    console.error('galeri delete', e)
  } finally {
    deleting.value = false
  }
}

async function runMoveAlbum() {
  const ids = Array.from(selected.value)
  for (const id of ids) {
    await $fetch(`/api/galeri/${id}`, { method: 'PUT', body: { albumId: moveTargetAlbum.value } }).catch(() => {})
  }
  showMoveAlbum.value = false
  selected.value = new Set()
  await reload()
}

function resetFilters() {
  search.value = ''
  albumFilter.value = ''
  statusFilter.value = 'Semua'
  sortBy.value = 'terbaru'
}

// onMounted handled above
</script>