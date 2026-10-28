<template>
  <div>
    <!-- Header -->
    <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
      <div>
        <div class="hidden md:flex items-center gap-2 text-[12.5px] text-slate-500 dark:text-[var(--text-muted)] mb-1">
          <span>Admin</span><span class="text-slate-300 dark:text-[var(--border)]">/</span><span>Berita & Artikel</span><span class="text-slate-300 dark:text-[var(--border)]">/</span><span class="text-slate-900 dark:text-white font-medium">Kategori Berita</span>
        </div>
        <h1 class="text-[22px] lg:text-[26px] font-bold tracking-tight text-slate-900 dark:text-white">Kategori Berita</h1>
        <p class="mt-1 text-[13.5px] text-slate-500 dark:text-[var(--text-muted)]">Kelola kategori berita untuk pengelompokan konten</p>
      </div>
      <div class="flex items-center gap-2 shrink-0">
        <button type="button" class="hidden sm:flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 h-9 rounded-xl text-[13px] font-semibold transition shadow-sm" @click="openCreate">
          + Tambah Kategori Baru
        </button>
        <button type="button" class="sm:hidden w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center" @click="openCreate">+</button>
      </div>
    </div>

    <div class="grid grid-cols-12 gap-6">
      <!-- Main -->
      <div class="col-span-12 xl:col-span-9 space-y-4 min-w-0">
        <div class="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] shadow-sm overflow-hidden">
          <!-- Card header: search + status filter -->
          <div class="p-4 lg:p-5 border-b border-slate-200 dark:border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div class="flex items-center gap-2">
              <h3 class="text-[14px] font-semibold text-slate-900 dark:text-white">Daftar Detail Kategori</h3>
              <span class="text-[11px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-[var(--surface-2)] border border-slate-200 dark:border-[var(--border)] text-slate-600 dark:text-[var(--text-muted)]">{{ filtered.length }} hasil</span>
            </div>
            <div class="flex gap-2">
              <div class="relative flex-1 sm:w-[280px]">
                <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
                <input v-model="search" type="text" placeholder="Cari kategori, slug, deskripsi..." class="w-full h-9 pl-9 pr-3 rounded-xl border border-slate-200 dark:border-[var(--border)] text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 placeholder:text-slate-400 bg-white dark:bg-[var(--surface)] text-slate-900 dark:text-white" />
              </div>
              <div class="relative">
                <select v-model="statusFilter" class="h-9 pl-3 pr-8 rounded-xl border border-slate-200 dark:border-[var(--border)] text-[13px] bg-white dark:bg-[var(--surface)] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600/20">
                  <option value="Semua">Semua Status</option>
                  <option value="Aktif">Aktif</option>
                  <option value="Arsip">Arsip</option>
                </select>
              </div>
            </div>
          </div>

          <!-- Bulk action bar -->
          <div v-if="selected.size" class="flex items-center gap-2 px-4 py-2.5 bg-slate-50 dark:bg-[var(--surface-2)]/60 border-b border-slate-200 dark:border-[var(--border)]">
            <span class="text-[12px] font-medium text-slate-700 dark:text-white">{{ selected.size }} dipilih</span>
            <button type="button" @click="removeSelected" class="h-7 px-3 rounded-full bg-red-600 text-white text-[11px] font-bold hover:bg-red-700">Hapus</button>
            <button type="button" @click="selected.clear()" class="ml-auto h-7 px-3 rounded-full border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] text-[11px] font-bold hover:bg-slate-50 dark:hover:bg-[var(--surface-2)]">Batal</button>
          </div>

          <div class="overflow-x-auto max-w-full">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="bg-[#F9FAFB] dark:bg-[var(--surface-2)]/60 border-b border-slate-200 dark:border-[var(--border)] text-[11px] tracking-wide font-semibold text-slate-500 dark:text-[var(--text-muted)]">
                  <th class="px-4 py-3 w-[52px]">
                    <div class="flex items-center gap-2">
                      <input type="checkbox" class="rounded border-slate-300 text-blue-600" :checked="allSelected" :indeterminate.prop="someSelected" @change="toggleAll" />
                    </div>
                  </th>
                  <th class="px-4 py-3">KATEGORI</th>
                  <th class="px-4 py-3">WARNA & BADGE</th>
                  <th class="px-4 py-3">JUMLAH BERITA</th>
                  <th class="px-4 py-3">STATUS</th>
                  <th class="px-4 py-3 w-[92px]">URUTAN</th>
                  <th class="px-4 py-3 w-[68px]">AKSI</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in paginated" :key="row.id" class="border-b border-slate-100 dark:border-[var(--border)] hover:bg-slate-50 dark:hover:bg-[var(--surface-2)]/50 group transition" draggable="true" @dragstart="onDragStart(row.id)" @dragover.prevent @drop="onDrop(row.id)">
                  <td class="px-4 py-3">
                    <div class="flex items-center gap-2">
                      <svg class="w-3.5 h-3.5 text-slate-300 cursor-grab active:cursor-grabbing" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="5" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="19" r="1"/></svg>
                      <input type="checkbox" class="rounded border-slate-300 text-blue-600" :checked="selected.has(row.id)" @change="toggleRow(row.id)" />
                    </div>
                  </td>
                  <td class="px-4 py-3 min-w-[260px]">
                    <div class="flex gap-3">
                      <div class="w-9 h-9 rounded-xl flex items-center justify-center border shrink-0 mt-0.5" :style="{ background: row.color || '#2563eb', borderColor: row.color || '#2563eb', color: '#fff' }">
                        <svg class="w-[18px] h-[18px]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z"/><path d="M7 7h.01"/></svg>
                      </div>
                      <div class="min-w-0">
                        <div class="font-semibold text-[13.5px] text-slate-900 dark:text-white flex items-center gap-2">
                          {{ row.name }}
                          <span class="text-[10px] font-normal text-slate-400">#{{ row.order ?? 0 }}</span>
                        </div>
                        <div class="flex items-center gap-1 text-[11px] text-slate-500 dark:text-[var(--text-muted)]">
                          <svg class="w-[11px] h-[11px]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
                          /kategori/{{ row.slug }}
                        </div>
                        <div v-if="row.description" class="text-[11.5px] text-slate-500 dark:text-[var(--text-muted)] mt-1 line-clamp-1">{{ row.description }}</div>
                      </div>
                    </div>
                  </td>
                  <td class="px-4 py-3">
                    <div class="flex flex-col gap-2">
                      <span class="inline-flex items-center px-2.5 py-1 rounded-full text-[12px] font-medium border w-fit" :style="{ background: (row.color || '#2563eb') + '1a', color: row.color || '#2563eb', borderColor: (row.color || '#2563eb') + '40' }">{{ row.name }}</span>
                      <div class="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-[var(--text-muted)]">
                        <span class="w-3 h-3 rounded-full border border-black/10 inline-block" :style="{ background: row.color || '#2563eb' }"></span>
                        {{ row.color || '#2563eb' }}
                      </div>
                    </div>
                  </td>
                  <td class="px-4 py-3">
                    <div class="text-[18px] font-bold text-slate-900 dark:text-white">{{ row.count ?? 0 }}</div>
                    <div class="text-[11px] text-slate-500 dark:text-[var(--text-muted)] flex items-center gap-1">
                      <svg class="w-[11px] h-[11px]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>
                      {{ (row.count ?? 0) > 100 ? '↗ Tinggi' : ((row.count ?? 0) > 20 ? '→ Stabil' : '↘ Rendah') }}
                    </div>
                    <button type="button" @click="navigateToBerita(row)" class="text-[11px] text-blue-600 hover:underline mt-1 inline-block">Lihat {{ row.count ?? 0 }} berita</button>
                  </td>
                  <td class="px-4 py-3">
                    <span v-if="row.status === 'Aktif'" class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                      <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span> Aktif
                    </span>
                    <span v-else class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-[var(--surface-2)] border border-slate-200 dark:border-[var(--border)] text-[11px] font-medium text-slate-500 dark:text-[var(--text-muted)]">
                      <svg class="w-3 h-3" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8v13H3V8"/><path d="M1 3h22v5H1z"/><path d="M10 12h4"/></svg>
                      Arsip
                    </span>
                  </td>
                  <td class="px-4 py-3">
                    <input type="number" min="1" max="20" :value="row.order ?? 0" @change="updateOrder(row, ($event.target as HTMLInputElement).value)" class="w-[56px] h-8 rounded-lg border border-slate-200 dark:border-[var(--border)] text-center text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 bg-white dark:bg-[var(--surface)] text-slate-900 dark:text-white" />
                  </td>
                  <td class="px-4 py-3">
                    <div class="hs-dropdown relative inline-flex [--scope:window] [--placement:bottom-right] [--auto-close:inside]">
                      <button type="button" class="hs-dropdown-toggle w-8 h-8 rounded-xl border border-[var(--border)] flex items-center justify-center hover:bg-[var(--surface-2)] bg-[var(--surface)] shadow-sm transition-colors" aria-label="Aksi">
                        <svg class="w-4 h-4 text-[var(--text-muted)]" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></svg>
                      </button>
                      <div class="hs-dropdown-menu transition-[opacity,margin] duration hs-dropdown-open:opacity-100 opacity-0 hidden z-20 mt-2 min-w-40 bg-[var(--surface)] border border-[var(--border)] rounded-xl shadow-[0_16px_40px_-12px_rgba(0,0,0,0.25)] overflow-hidden" role="menu">
                        <button type="button" class="hs-dropdown-close w-full flex items-center gap-2.5 px-3 py-2 text-[13px] font-medium hover:bg-[var(--surface-2)] text-left transition-colors" data-hs-overlay="#hs-kategori-modal" @click="openEdit(row)">
                          <svg class="w-4 h-4 text-[var(--text-muted)]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
                          Edit
                        </button>
                        <div class="h-px bg-[var(--border)]"></div>
                        <button type="button" class="hs-dropdown-close w-full flex items-center gap-2.5 px-3 py-2 text-[13px] font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 text-left transition-colors" @click="remove(row.id)">
                          <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M10 11v6M14 11v6"/></svg>
                          Hapus
                        </button>
                      </div>
                    </div>
                  </td>
                </tr>
                <tr v-if="!paginated.length">
                  <td colspan="7" class="px-4 py-10 text-center">
                    <p class="text-[14px] font-medium text-slate-600 dark:text-[var(--text)]">Tidak ada kategori ditemukan</p>
                    <p class="text-[12.5px] text-slate-500 mt-1">Coba ubah kata kunci pencarian atau filter status</p>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Pagination -->
          <div class="p-4 border-t border-slate-200 dark:border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div class="flex items-center gap-2">
              <select v-model.number="pageSize" class="h-8 px-2 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] text-[12.5px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all">
                <option :value="5">5</option>
                <option :value="10">10</option>
                <option :value="25">25</option>
              </select>
              <span class="text-[12.5px] text-[var(--text-muted)]">Halaman {{ page }} dari {{ totalPages }} · {{ filtered.length }} hasil</span>
            </div>
            <div class="flex items-center gap-1">
              <button type="button" @click="prevPage" :disabled="page <= 1" class="h-8 px-3 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] text-[12.5px] font-medium hover:bg-[var(--border)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors">Prev</button>
              <button v-for="p in pageNumbers" :key="p" type="button" @click="page = p" class="w-8 h-8 rounded-lg text-[12.5px] font-medium transition-colors" :class="p === page ? 'bg-blue-600 text-white shadow-sm' : 'bg-[var(--surface-2)] border border-[var(--border)] hover:bg-[var(--border)] text-[var(--text)]'">{{ p }}</button>
              <button type="button" @click="nextPage" :disabled="page >= totalPages" class="h-8 px-3 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] text-[12.5px] font-medium hover:bg-[var(--border)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors">Next</button>
            </div>
          </div>

          <!-- Simpan Urutan button -->
          <div class="px-4 pb-4 flex justify-end">
            <button type="button" @click="saveOrder" :disabled="savingOrder" class="h-9 px-4 rounded-xl bg-blue-600 text-white text-[13px] font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors">{{ savingOrder ? 'Menyimpan...' : 'Simpan Urutan' }}</button>
          </div>
        </div>
      </div>

      <!-- Sidebar -->
      <div class="col-span-12 xl:col-span-3 space-y-4 min-w-0">
        <div class="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] shadow-sm p-4">
          <h3 class="text-[13px] font-bold text-slate-900 dark:text-white mb-3">Panduan Kategori</h3>
          <p class="text-[12px] text-slate-500 dark:text-[var(--text-muted)] mb-3">Best practice:</p>
          <ul class="text-[12px] text-slate-600 dark:text-[var(--text-secondary)] space-y-1.5 list-disc list-inside">
            <li>Nama singkat & jelas</li>
            <li>Slug tanpa spasi, lowercase</li>
            <li>Warna kontras berbeda tiap kategori</li>
            <li>max 8-10 kategori</li>
          </ul>
          <p class="text-[11.5px] text-slate-400 dark:text-[var(--text-muted)] mt-3">Data 30 hari terakhir • Sumber: Google Analytics</p>
        </div>
        <div class="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] shadow-sm p-4">
          <h3 class="text-[13px] font-bold text-slate-900 dark:text-white mb-2">Tips SEO</h3>
          <div class="text-[12px] text-slate-600 dark:text-[var(--text-secondary)] space-y-1.5">
            <div>URL: <span class="font-mono text-blue-600">/kategori/pendidikan</span></div>
            <div>Meta title otomatis dari nama kategori</div>
            <div>Gunakan #tag konsisten: <span class="text-blue-600">#SEO</span> <span class="text-blue-600">#NTT</span></div>
          </div>
        </div>
        <div class="bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/20 rounded-2xl p-4">
          <h3 class="text-[13px] font-bold text-blue-900 dark:text-blue-300 mb-2">Preview badge</h3>
          <p class="text-[11.5px] text-blue-800 dark:text-blue-200 mb-2">Preview badge kategori di website publik akan seperti ini:</p>
          <span class="inline-flex items-center px-2.5 py-1 rounded-full text-[12px] font-medium border" :style="{ background: '#2563eb1a', color: '#2563eb', borderColor: '#2563eb40' }">Pendidikan</span>
          <div class="mt-2 text-[11px] text-blue-700 dark:text-blue-300 font-mono">/kategori/</div>
        </div>
      </div>
    </div>

    <p v-if="error" class="mt-3 text-sm text-red-600">{{ error }}</p>

    <ConfirmDeleteModal :open="confirmOpen" title="Hapus kategori?" :message="confirmMessage" confirm-text="Hapus" :loading="confirmLoading" @update:open="confirmOpen = $event" @confirm="onConfirmDelete" />

    <button ref="triggerBtn" type="button" class="hidden" data-hs-overlay="#hs-kategori-modal">open</button>

    <!-- Preline Modal -->
    <div id="hs-kategori-modal" class="hs-overlay hidden size-full fixed top-0 start-0 z-[80] overflow-x-hidden overflow-y-auto pointer-events-none hs-overlay-backdrop-open:bg-black/50">
      <div class="hs-overlay-open:mt-7 hs-overlay-open:opacity-100 hs-overlay-open:duration-500 mt-0 opacity-0 ease-out transition-all sm:max-w-lg sm:w-full m-3 sm:mx-auto min-h-[calc(100%-3.5rem)] flex items-center">
        <div class="w-full flex flex-col bg-[var(--surface)] border border-[var(--border)] shadow-[0_16px_40px_-12px_rgba(0,0,0,0.25)] rounded-2xl pointer-events-auto">
          <div class="flex justify-between items-center py-3 px-5 border-b border-[var(--border)]">
            <h3 class="text-[15px] font-semibold text-[var(--text)]">{{ editingId ? 'Edit Kategori' : 'Tambah Kategori Baru' }}</h3>
            <button type="button" class="text-[var(--text-muted)] hover:text-[var(--text)]" data-hs-overlay="#hs-kategori-modal" aria-label="Close">
              <svg class="shrink-0 w-4 h-4" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
            </button>
          </div>
          <div class="p-5 space-y-4">
            <div>
              <label class="block text-[13px] font-medium mb-1 text-[var(--text)]">Nama</label>
              <input v-model="form.name" required class="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all text-[var(--text)]" />
            </div>
            <div>
              <label class="block text-[13px] font-medium mb-1 text-[var(--text)]">Slug (opsional)</label>
              <input v-model="form.slug" class="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all text-[var(--text)]" />
            </div>
            <div>
              <label class="block text-[13px] font-medium mb-1 text-[var(--text)]">Deskripsi (1 baris)</label>
              <input v-model="form.description" class="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all text-[var(--text)]" />
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-[13px] font-medium mb-1 text-[var(--text)]">Warna Badge</label>
                <div class="flex items-center gap-2">
                  <input type="color" v-model="form.color" class="w-10 h-9 rounded-lg border border-[var(--border)] cursor-pointer" />
                  <input v-model="form.color" class="flex-1 px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all text-[var(--text)]" />
                </div>
              </div>
              <div>
                <label class="block text-[13px] font-medium mb-1 text-[var(--text)]">Icon Kategori</label>
                <select v-model="form.icon" class="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all text-[var(--text)]">
                  <option value="tag">Tag</option>
                  <option value="book">Buku</option>
                  <option value="calendar">Kalender</option>
                  <option value="users">Pengguna</option>
                  <option value="file">File</option>
                  <option value="star">Bintang</option>
                </select>
              </div>
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-[13px] font-medium mb-1 text-[var(--text)]">Urutan Tampil</label>
                <input v-model.number="form.order" type="number" min="1" max="20" class="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all text-[var(--text)]" />
                <p class="text-[11px] text-slate-400 mt-1">1 = paling atas di website</p>
              </div>
              <div>
                <label class="block text-[13px] font-medium mb-1 text-[var(--text)]">Status</label>
                <select v-model="form.status" class="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all text-[var(--text)]">
                  <option value="Aktif">Aktif</option>
                  <option value="Arsip">Arsip</option>
                </select>
              </div>
            </div>
            <div>
              <label class="block text-[13px] font-medium mb-1 text-[var(--text)]">Gambar Header Kategori (opsional)</label>
              <label class="flex items-center justify-center w-full h-20 rounded-xl border-2 border-dashed border-slate-200 dark:border-[var(--border)] bg-slate-50 dark:bg-[var(--surface-2)] cursor-pointer hover:bg-slate-100 dark:hover:bg-[var(--surface)] transition">
                <span v-if="uploadingHeader" class="text-[12px] text-slate-500">Mengupload...</span>
                <span v-else-if="form.headerImageId" class="text-[12px] text-emerald-600">✓ Gambar terupload</span>
                <span v-else class="text-[12px] text-slate-500">Klik untuk upload (PNG, JPG max 2MB)</span>
                <input type="file" accept="image/*" class="hidden" @change="onHeaderFile" />
              </label>
              <button v-if="form.headerImageId" type="button" @click="form.headerImageId = ''" class="mt-1 text-[11px] text-red-500 hover:underline">Hapus gambar</button>
            </div>
            <p v-if="error" class="text-sm text-red-600">{{ error }}</p>
          </div>
          <div class="flex justify-end items-center gap-x-2 py-3 px-5 border-t border-[var(--border)]">
            <button type="button" class="px-4 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] hover:bg-[var(--border)] text-[13px] font-medium transition-colors text-[var(--text)]" data-hs-overlay="#hs-kategori-modal">Batal</button>
            <button type="button" @click="save" :disabled="loading" class="px-4 py-2 rounded-xl bg-blue-600 text-white text-[13px] font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors inline-flex items-center gap-2">
              <svg v-if="loading" class="w-4 h-4 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4z"></path></svg>
              {{ loading ? 'Menyimpan...' : 'Simpan' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'auth' })
const triggerBtn = ref<HTMLButtonElement | null>(null)
const { data, refresh } = await useFetch<any[]>('/api/kategori')
const items = computed(() => data.value || [])
const loading = ref(false)
const error = ref('')
const form = reactive({ name: '', slug: '', description: '', color: '#2563eb', icon: 'tag', order: 1, status: 'Aktif', headerImageId: '' })
const uploadingHeader = ref(false)

onMounted(() => {
  // @ts-ignore
  window.HSStaticMethods?.autoInit?.()
  // @ts-ignore
  window.HSOverlay?.autoInit?.()
})
function initPreline() {
  // @ts-ignore
  window.HSStaticMethods?.autoInit?.()
}

const modalOpen = ref(false)
const editingId = ref<number | null>(null)

const confirmOpen = ref(false)
const confirmIds = ref<number[]>([])
const confirmLoading = ref(false)
const confirmMessage = computed(() => {
  if (confirmIds.value.length > 1) return `Hapus ${confirmIds.value.length} kategori terpilih? Tindakan ini tidak dapat dibatalkan.`
  return 'Hapus kategori ini? Tindakan ini tidak dapat dibatalkan.'
})

const search = ref('')
const statusFilter = ref('Semua')
const pageSize = ref(10)
const page = ref(1)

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
function removeSelected() {
  if (!selected.value.size) return
  confirmIds.value = Array.from(selected.value)
  confirmOpen.value = true
}

watch(items, (newItems) => {
  const ids = new Set((newItems || []).map((r: any) => r.id))
  const next = new Set(Array.from(selected.value).filter((id) => ids.has(id)))
  if (next.size !== selected.value.size) selected.value = next
})

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase()
  return (items.value || []).filter((r: any) => {
    if (statusFilter.value !== 'Semua' && r.status !== statusFilter.value) return false
    if (!q) return true
    return [r?.name, r?.slug, r?.description].some((v) => String(v ?? '').toLowerCase().includes(q))
  })
})

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / pageSize.value)))
const paginated = computed(() => {
  const start = (page.value - 1) * pageSize.value
  return filtered.value.slice(start, start + pageSize.value)
})
watch([search, statusFilter, pageSize], () => { page.value = 1 })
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

// Drag reorder
const draggedId = ref<number | null>(null)
function onDragStart(id: number) { draggedId.value = id }
function onDrop(targetId: number) {
  if (draggedId.value == null || draggedId.value === targetId) return
  const arr = [...items.value]
  const from = arr.findIndex((r: any) => r.id === draggedId.value)
  const to = arr.findIndex((r: any) => r.id === targetId)
  if (from < 0 || to < 0) return
  const [moved] = arr.splice(from, 1)
  arr.splice(to, 0, moved)
  // update order field
  arr.forEach((r: any, i: number) => { r.order = i + 1 })
  // persist via refresh not auto; store in a temp map
  draggedOrder.value = arr.map((r: any) => ({ id: r.id, order: r.order }))
  draggedId.value = null
}
const draggedOrder = ref<{ id: number; order: number }[]>([])

async function saveOrder() {
  savingOrder.value = true
  try {
    const orderMap = new Map(draggedOrder.value.map((o) => [o.id, o.order]))
    for (const r of items.value) {
      const newOrder = orderMap.has(r.id) ? orderMap.get(r.id)! : r.order
      if (newOrder !== r.order) {
        await $fetch(`/api/kategori/${r.id}`, { method: 'PUT', body: { ...r, order: newOrder } }).catch(() => {})
      }
    }
    draggedOrder.value = []
    await refresh()
  } finally {
    savingOrder.value = false
  }
}
const savingOrder = ref(false)

function updateOrder(row: any, val: string) {
  row.order = Number(val) || 1
  if (!draggedOrder.value.find((o) => o.id === row.id)) {
    draggedOrder.value.push({ id: row.id, order: row.order })
  } else {
    const o = draggedOrder.value.find((o) => o.id === row.id)!
    o.order = row.order
  }
}

function openCreate() {
  editingId.value = null
  form.name = ''
  form.slug = ''
  form.description = ''
  form.color = '#2563eb'
  form.icon = 'tag'
  form.order = (items.value.length || 0) + 1
  form.status = 'Aktif'
  form.headerImageId = ''
  error.value = ''
  // @ts-ignore
  window.HSStaticMethods?.autoInit?.()
  triggerBtn.value?.click()
}
function openEdit(row: any) {
  editingId.value = row.id
  form.name = row.name || ''
  form.slug = row.slug || ''
  form.description = row.description || ''
  form.color = row.color || '#2563eb'
  form.icon = row.icon || 'tag'
  form.order = row.order ?? 1
  form.status = row.status || 'Aktif'
  form.headerImageId = row.headerImageId || ''
  error.value = ''
  // @ts-ignore
  window.HSStaticMethods?.autoInit?.()
  triggerBtn.value?.click()
}

async function onHeaderFile(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  uploadingHeader.value = true
  try {
    const fd = new FormData()
    fd.append('file', file)
    const res: any = await $fetch('/api/upload', { method: 'POST', body: fd })
    form.headerImageId = res.id
  } catch (err: any) {
    error.value = err?.data?.statusMessage || 'Gagal upload'
  } finally {
    uploadingHeader.value = false
  }
  input.value = ''
}

async function save() {
  loading.value = true
  error.value = ''
  try {
    if (editingId.value) {
      await $fetch(`/api/kategori/${editingId.value}`, { method: 'PUT', body: { ...form } })
    } else {
      await $fetch('/api/kategori', { method: 'POST', body: { ...form } })
    }
    // @ts-ignore
    window.HSOverlay?.close?.('#hs-kategori-modal')
    const modalEl = document.getElementById('hs-kategori-modal')
    if (modalEl) {
      modalEl.classList.remove('open', 'opened')
      modalEl.classList.add('hidden')
      modalEl.setAttribute('aria-hidden', 'true')
    }
    document.body.style.overflow = ''
    await refresh()
    initPreline()
  } catch (e: any) {
    error.value = e?.data?.statusMessage || 'Gagal menyimpan'
  } finally {
    loading.value = false
  }
}

function remove(id: number) {
  confirmIds.value = [id]
  confirmOpen.value = true
}
async function onConfirmDelete() {
  confirmLoading.value = true
  try {
    for (const id of confirmIds.value) {
      await $fetch(`/api/kategori/${id}`, { method: 'DELETE' }).catch(() => {})
    }
    const next = new Set(selected.value)
    for (const id of confirmIds.value) next.delete(id)
    selected.value = next
    confirmOpen.value = false
    confirmIds.value = []
    await refresh()
    initPreline()
  } finally {
    confirmLoading.value = false
  }
}

function navigateToBerita(row: any) {
  navigateTo(`/admin/berita?kategori=${row.id}`)
}

function iconSvg(name: string) {
  return name
}
</script>