<template>
  <div>
    <!-- Header -->
    <div class="flex flex-col lg:flex-row lg:items-start justify-between gap-6 mb-6">
      <div>
        <h1 class="text-[26px] lg:text-[30px] font-bold tracking-tight text-slate-900 dark:text-white">FAQ & Bantuan</h1>
        <p class="text-[14px] text-slate-500 mt-1.5 max-w-[520px] leading-relaxed">
          Kelola {{ items.length }} FAQ untuk bantu masyarakat pahami layanan Disdikbud NTT — atur urutan, kategori, dan status tampil di website publik.
        </p>
      </div>
      <button type="button" class="h-10 px-4 rounded-xl bg-[#2563eb] text-white text-[13px] font-semibold flex items-center gap-1.5 hover:bg-blue-700 shadow-sm shrink-0" @click="modal?.open()">
        <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14" /><path d="M12 5v14" /></svg>
        <span class="hidden sm:inline">Tambah FAQ Baru</span>
        <span class="sm:hidden">Tambah</span>
      </button>
    </div>

    <!-- Stats -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <div class="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] p-4 lg:p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
        <div class="flex items-start justify-between">
          <div class="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center">
            <svg class="w-4.5 h-4.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/></svg>
          </div>
          <span class="text-[11px] font-medium px-2 py-1 rounded-full bg-slate-50 border text-slate-500">Live</span>
        </div>
        <div class="mt-4">
          <div class="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">Total FAQ</div>
          <div class="text-[18px] lg:text-[20px] font-bold text-slate-900 dark:text-white mt-1">{{ items.length }}</div>
          <div class="text-[12px] text-slate-500 mt-1">{{ categories.length }} kategori aktif</div>
        </div>
      </div>
      <div class="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] p-4 lg:p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
        <div class="flex items-start justify-between">
          <div class="w-9 h-9 rounded-xl bg-violet-600 text-white flex items-center justify-center">
            <svg class="w-4.5 h-4.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>
          </div>
          <span class="text-[11px] font-medium px-2 py-1 rounded-full bg-slate-50 border text-slate-500">Live</span>
        </div>
        <div class="mt-4">
          <div class="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">Kategori</div>
          <div class="text-[18px] lg:text-[20px] font-bold text-slate-900 dark:text-white mt-1">{{ categories.length }}</div>
          <div class="text-[12px] text-slate-500 mt-1">Paling banyak {{ topCategory }}</div>
        </div>
      </div>
      <div class="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] p-4 lg:p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
        <div class="flex items-start justify-between">
          <div class="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
            <svg class="w-4.5 h-4.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
          </div>
          <span class="text-[11px] font-medium px-2 py-1 rounded-full bg-slate-50 border text-slate-500">Naik</span>
        </div>
        <div class="mt-4">
          <div class="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">Total Dilihat</div>
          <div class="text-[18px] lg:text-[20px] font-bold text-slate-900 dark:text-white mt-1">{{ formatViews(totalViews) }}</div>
          <div class="text-[12px] text-slate-500 mt-1">+18% minggu ini</div>
        </div>
      </div>
      <div class="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] p-4 lg:p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
        <div class="flex items-start justify-between">
          <div class="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center">
            <svg class="w-4.5 h-4.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
          </div>
          <span class="text-[11px] font-medium px-2 py-1 rounded-full bg-slate-50 border text-slate-500">Live</span>
        </div>
        <div class="mt-4">
          <div class="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">FAQ Populer</div>
          <div class="text-[18px] lg:text-[20px] font-bold text-slate-900 dark:text-white mt-1 truncate">{{ popularName }}</div>
          <div class="text-[12px] text-slate-500 mt-1">{{ formatViews(popularViews) }} views — Top 1</div>
        </div>
      </div>
    </div>

    <!-- Main card -->
    <div class="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] shadow-sm">
      <!-- Category chips + filters -->
      <div class="p-4 lg:p-5 border-b border-slate-100 dark:border-[var(--border)] space-y-4">
        <div class="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            v-for="c in chipCategories"
            :key="c"
            type="button"
            @click="activeCategory = c"
            class="whitespace-nowrap inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-[13px] font-medium border transition"
            :class="activeCategory === c ? 'bg-slate-900 text-white border-slate-900' : 'bg-white dark:bg-[var(--surface-2)] text-slate-600 dark:text-[var(--text-secondary)] border-slate-200 dark:border-[var(--border)] hover:border-slate-300 hover:text-slate-900'"
          >
            {{ c }}
            <span class="text-[11px] px-1.5 py-0.5 rounded-full" :class="activeCategory === c ? 'bg-white/15 text-white' : 'bg-slate-100 dark:bg-[var(--surface)] text-slate-600 dark:text-[var(--text-muted)]'">{{ countByCategory(c) }}</span>
          </button>
        </div>
        <div class="flex flex-col lg:flex-row gap-3">
          <div class="flex-1 relative">
            <svg class="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>
            <input v-model="search" type="text" placeholder="Cari pertanyaan, jawaban, atau tag..." class="w-full h-[42px] pl-10 pr-4 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-slate-50/60 dark:bg-[var(--surface-2)] focus:bg-white dark:focus:bg-[var(--surface)] focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none text-[14px] transition" />
          </div>
          <div class="flex items-center gap-2">
            <div class="relative">
              <svg class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
              <select v-model="statusFilter" class="h-[42px] pl-9 pr-8 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] text-[13px] font-medium outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10">
                <option value="Semua">Semua Status</option>
                <option value="Aktif">Aktif</option>
                <option value="Nonaktif">Nonaktif</option>
              </select>
            </div>
            <div class="flex items-center rounded-xl border border-slate-200 dark:border-[var(--border)] p-1 bg-slate-50 dark:bg-[var(--surface-2)]">
              <button type="button" @click="viewMode = 'accordion'" class="h-[32px] px-3 rounded-lg inline-flex items-center gap-1.5 text-[13px] font-medium transition" :class="viewMode === 'accordion' ? 'bg-white dark:bg-[var(--surface)] shadow-sm border border-slate-200 dark:border-[var(--border)] text-slate-900 dark:text-white' : 'text-slate-500'">
                <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
                Accordion
              </button>
              <button type="button" @click="viewMode = 'table'" class="h-[32px] px-3 rounded-lg inline-flex items-center gap-1.5 text-[13px] font-medium transition" :class="viewMode === 'table' ? 'bg-white dark:bg-[var(--surface)] shadow-sm border border-slate-200 dark:border-[var(--border)] text-slate-900 dark:text-white' : 'text-slate-500'">
                <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/></svg>
                Table
              </button>
            </div>
          </div>
        </div>
        <div class="flex items-center gap-2 text-[12px] text-slate-500">
          <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
          Drag &amp; drop kartu untuk ubah urutan tampil di website. Status nonaktif tidak tampil publik.
        </div>
      </div>

      <!-- Accordion view -->
      <div v-if="viewMode === 'accordion'" class="p-3 lg:p-4 space-y-3">
        <div v-if="filtered.length === 0" class="py-16 text-center">
          <div class="w-12 h-12 rounded-full bg-slate-100 dark:bg-[var(--surface-2)] mx-auto flex items-center justify-center mb-3">
            <svg class="w-5 h-5 text-slate-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/></svg>
          </div>
          <div class="text-[14px] font-semibold text-slate-900 dark:text-white">Tidak ada FAQ ditemukan</div>
          <div class="text-[13px] text-slate-500 mt-1">Coba ubah kata kunci atau filter kategori</div>
        </div>
        <div
          v-for="row in paginated"
          :key="row.id"
          draggable="true"
          @dragstart="handleDragStart(row.id)"
          @dragover.prevent="handleDragOver(row.id)"
          @drop.prevent="handleDrop()"
          @dragend="handleDragEnd"
          class="group bg-white dark:bg-[var(--surface)] rounded-xl border shadow-sm hover:shadow-md transition-all"
          :class="[dragId === row.id ? 'border-blue-400 ring-4 ring-blue-500/10 opacity-60' : 'border-slate-200 dark:border-[var(--border)]', canReorder ? 'cursor-move' : '']"
        >
          <div class="flex items-center gap-2 lg:gap-3 p-3 lg:p-4">
            <button type="button" class="cursor-grab active:cursor-grabbing p-1.5 rounded-lg hover:bg-slate-50 dark:hover:bg-[var(--surface-2)] text-slate-400 hover:text-slate-600 shrink-0" aria-label="Drag">
              <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="5" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="19" r="1"/></svg>
            </button>
            <div class="w-7 h-7 rounded-full bg-slate-900 text-white flex items-center justify-center text-[12px] font-bold shrink-0">{{ row.order ?? 0 }}</div>
            <div class="flex-1 min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <h3 class="text-[14px] font-semibold text-slate-900 dark:text-white leading-snug truncate max-w-[520px]">{{ row.question }}</h3>
                <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border" :class="categoryClass(row.category)">
                  <span class="w-1.5 h-1.5 rounded-full" :class="categoryDot(row.category)"></span>
                  {{ row.category || 'Umum' }}
                </span>
              </div>
              <div class="flex items-center gap-3 mt-1.5 text-[12px] text-slate-500">
                <span class="inline-flex items-center gap-1">
                  <svg class="w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                  {{ formatViews(row.views) }} views
                </span>
                <span class="hidden sm:inline-flex items-center gap-1">
                  <svg class="w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                  {{ row.updated || row.createdAt }}
                </span>
                <span v-if="row.showHomepage && row.active" class="inline-flex items-center gap-1 text-amber-600">
                  <svg class="w-3 h-3" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                  Homepage
                </span>
              </div>
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <!-- active toggle -->
              <label class="relative inline-flex items-center cursor-pointer" @click.stop>
                <input type="checkbox" :checked="!!row.active" @change="toggleActive(row)" class="sr-only peer" />
                <div class="w-9 h-5 bg-slate-200 rounded-full peer peer-checked:bg-[#2563eb] transition after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-4 after:w-4 after:transition peer-checked:after:translate-x-4"></div>
              </label>
              <button type="button" @click="modal?.open(row)" class="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 dark:border-[var(--border)] hover:bg-slate-50 dark:hover:bg-[var(--surface-2)] bg-white dark:bg-[var(--surface)] transition-colors" aria-label="Edit">
                <svg class="w-4 h-4 text-slate-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9" /><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z" /></svg>
              </button>
              <button type="button" @click="remove(row.id)" class="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 dark:border-[var(--border)] hover:bg-red-50 hover:text-red-600 hover:border-red-200 bg-white dark:bg-[var(--surface)] transition-colors" aria-label="Hapus">
                <svg class="w-4 h-4 text-slate-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /></svg>
              </button>
            </div>
          </div>
          <!-- expanded answer -->
          <div v-if="expanded.has(row.id)" class="px-4 pb-4 pt-0 border-t border-slate-100 dark:border-[var(--border)]">
            <div class="mt-3 text-[13.5px] text-slate-600 dark:text-[var(--text-secondary)] leading-relaxed prose-content" v-html="row.answer"></div>
            <div v-if="row.tags" class="mt-3 flex flex-wrap gap-1.5">
              <span v-for="t in (row.tags || '').split(',').filter(Boolean)" :key="t" class="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-white dark:bg-[var(--surface-2)] border border-slate-200 dark:border-[var(--border)] text-[11px] text-slate-600 dark:text-[var(--text-secondary)]">{{ t.trim() }}</span>
            </div>
            <div v-if="row.link" class="mt-2">
              <a :href="row.link" target="_blank" class="inline-flex items-center gap-1 text-[12px] text-blue-600 hover:underline">
                <svg class="w-3 h-3" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
                Lampiran
              </a>
            </div>
          </div>
          <button type="button" @click="toggleExpand(row.id)" class="w-full text-center text-[12px] text-slate-400 hover:text-slate-600 py-2 border-t border-slate-100 dark:border-[var(--border)]">
            {{ expanded.has(row.id) ? 'Tutup' : 'Lihat jawaban' }}
          </button>
        </div>
      </div>

      <!-- Table view -->
      <div v-else class="overflow-x-auto">
        <table class="min-w-[880px] w-full">
          <thead>
            <tr class="border-b border-slate-100 dark:border-[var(--border)]">
              <th class="w-10 px-4 py-3">
                <input type="checkbox" class="w-4 h-4 rounded border-slate-200 text-blue-600" :checked="allSelected" :indeterminate.prop="someSelected" @change="toggleAll" />
              </th>
              <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-slate-500 uppercase">Pertanyaan</th>
              <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-slate-500 uppercase">Kategori</th>
              <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-slate-500 uppercase">Jawaban Ringkas</th>
              <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-slate-500 uppercase">Views</th>
              <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-slate-500 uppercase">Urutan</th>
              <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-slate-500 uppercase">Status</th>
              <th class="px-4 py-3 text-right text-[11px] font-semibold tracking-widest text-slate-500 uppercase">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 dark:divide-[var(--border)]">
            <tr v-for="row in paginated" :key="row.id" class="hover:bg-slate-50/50 dark:hover:bg-[var(--surface-2)]/40 transition-colors">
              <td class="px-4 py-3.5">
                <input type="checkbox" class="w-4 h-4 rounded border-slate-200 text-blue-600" :checked="selected.has(row.id)" @change="toggleRow(row.id)" />
              </td>
              <td class="px-4 py-3.5">
                <div class="font-medium text-[13.5px] text-slate-900 dark:text-white max-w-[260px] line-clamp-2">{{ row.question }}</div>
              </td>
              <td class="px-4 py-3.5">
                <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border" :class="categoryClass(row.category)">{{ row.category || 'Umum' }}</span>
              </td>
              <td class="px-4 py-3.5">
                <div class="text-[13px] text-slate-500 max-w-[280px] line-clamp-2" v-html="stripHtml(row.answer)"></div>
              </td>
              <td class="px-4 py-3.5 text-[13px] text-slate-500">{{ formatViews(row.views) }}</td>
              <td class="px-4 py-3.5 text-[13px] text-slate-500">{{ row.order ?? 0 }}</td>
              <td class="px-4 py-3.5">
                <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border" :class="row.active ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-100 text-slate-500 border-slate-200'">
                  <span class="w-1.5 h-1.5 rounded-full" :class="row.active ? 'bg-emerald-500' : 'bg-slate-400'"></span>
                  {{ row.active ? 'Aktif' : 'Nonaktif' }}
                </span>
              </td>
              <td class="px-4 py-3.5">
                <div class="flex items-center justify-end gap-1">
                  <button type="button" @click="modal?.open(row)" class="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 dark:border-[var(--border)] hover:bg-slate-50 dark:hover:bg-[var(--surface-2)] bg-white dark:bg-[var(--surface)] transition-colors" aria-label="Edit">
                    <svg class="w-4 h-4 text-slate-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9" /><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z" /></svg>
                  </button>
                  <button type="button" @click="remove(row.id)" class="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 dark:border-[var(--border)] hover:bg-red-50 hover:text-red-600 hover:border-red-200 bg-white dark:bg-[var(--surface)] transition-colors" aria-label="Hapus">
                    <svg class="w-4 h-4 text-slate-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /></svg>
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="!filtered.length">
              <td colspan="8" class="px-4 py-10 text-center">
                <div class="flex flex-col items-center gap-2">
                  <div class="w-12 h-12 rounded-full bg-slate-100 dark:bg-[var(--surface-2)] flex items-center justify-center">
                    <svg class="w-5 h-5 text-slate-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/></svg>
                  </div>
                  <p class="text-[13px] text-slate-500">{{ items.length ? 'Tidak ada hasil pencarian' : 'Belum ada FAQ' }}</p>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div class="p-4 border-t border-slate-100 dark:border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="flex items-center gap-2">
          <select v-model.number="pageSize" class="h-8 px-2 rounded-lg bg-slate-50 dark:bg-[var(--surface-2)] border border-slate-200 dark:border-[var(--border)] text-[12.5px] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all">
            <option :value="5">5</option>
            <option :value="10">10</option>
            <option :value="25">25</option>
          </select>
          <span class="text-[12.5px] text-slate-500">Halaman {{ page }} dari {{ totalPages }} · {{ filtered.length }} hasil</span>
        </div>
        <div class="flex items-center gap-1">
          <button type="button" @click="prevPage" :disabled="page <= 1" class="h-8 px-3 rounded-lg bg-slate-50 dark:bg-[var(--surface-2)] border border-slate-200 dark:border-[var(--border)] text-[12.5px] font-medium hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">Prev</button>
          <button v-for="p in pageNumbers" :key="p" type="button" @click="page = p" class="w-8 h-8 rounded-lg text-[12.5px] font-medium transition-colors" :class="p === page ? 'bg-[#2563eb] text-white shadow-sm' : 'bg-slate-50 dark:bg-[var(--surface-2)] border border-slate-200 dark:border-[var(--border)] hover:bg-slate-100 text-slate-700 dark:text-[var(--text)]'">{{ p }}</button>
          <button type="button" @click="nextPage" :disabled="page >= totalPages" class="h-8 px-3 rounded-lg bg-slate-50 dark:bg-[var(--surface-2)] border border-slate-200 dark:border-[var(--border)] text-[12.5px] font-medium hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">Next</button>
        </div>
      </div>

      <!-- Pengaturan Tampil -->
      <div class="p-5 lg:p-6 border-t border-slate-100 dark:border-[var(--border)]">
        <div class="text-[13px] font-semibold text-slate-900 dark:text-white">Pengaturan Tampil</div>
        <div class="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div class="flex items-center justify-between p-3 rounded-xl border bg-slate-50 dark:bg-[var(--surface-2)] dark:border-[var(--border)]">
            <div>
              <div class="text-[13px] font-medium text-slate-900 dark:text-white">Total FAQ Aktif</div>
              <div class="text-[11px] text-slate-500">Yang tampil di publik</div>
            </div>
            <div class="text-[20px] font-bold text-slate-900 dark:text-white">{{ activeCount }}</div>
          </div>
          <div class="flex items-center justify-between p-3 rounded-xl border bg-white dark:bg-[var(--surface)] dark:border-[var(--border)]">
            <div>
              <div class="text-[13px] text-slate-900 dark:text-white">Tampilkan di Homepage</div>
            </div>
            <div class="text-[13px] font-bold text-slate-900 dark:text-white">{{ homepageCount }} FAQ</div>
          </div>
          <div class="rounded-xl bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/20 p-3.5">
            <div class="text-[12px] font-semibold text-blue-900 dark:text-blue-300 flex items-center gap-1.5">
              <svg class="w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
              Tips SEO
            </div>
            <div class="text-[11.5px] text-blue-700/80 dark:text-blue-300/80 mt-1 leading-relaxed">FAQ dengan views tinggi otomatis di-highlight Google. Pastikan jawaban mengandung kata kunci seperti "Disdikbud NTT", "gratis", dan "Kupang".</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Bulk delete -->
    <div v-if="selected.size" class="mt-4 flex justify-end">
      <button type="button" @click="removeSelected" class="h-9 px-3 rounded-xl bg-red-50 text-red-600 border border-red-200 text-[13px] font-medium flex items-center gap-1.5 hover:bg-red-100 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20 transition-colors">
        <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /></svg>
        Hapus ({{ selected.size }})
      </button>
    </div>

    <div class="text-center text-[11px] text-slate-400 py-4">
      Disdikbud NTT — Admin FAQ Setting v2.5 — Terakhir sync 2 Des 2025 14:30 WITA
    </div>

    <AdminFaqModal ref="modal" :categories="categories" @saved="reload" />
    <ConfirmDeleteModal :open="confirmOpen" title="Hapus FAQ?" :message="confirmMessage" confirm-text="Hapus" :loading="confirmLoading" @update:open="confirmOpen = $event" @confirm="onConfirmDelete" />
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'auth' })
const { data, refresh } = await useFetch<any[]>('/api/faq')
const items = computed(() => data.value || [])
const modal = ref<any>(null)
async function reload() { await refresh() }

const search = ref('')
const statusFilter = ref('Semua')
const activeCategory = ref('Semua')
const viewMode = ref<'accordion' | 'table'>('accordion')
const expanded = ref<Set<number>>(new Set())
const selected = ref<Set<number>>(new Set())

const categories = computed(() => {
  const set = new Set<string>()
  items.value.forEach((r: any) => { if (r?.category) set.add(r.category) })
  const defaults = ['Pendaftaran Sekolah', 'Legalisir Ijazah', 'BOS & Bantuan', 'Izin Operasional', 'Kebudayaan', 'Umum']
  defaults.forEach((c) => set.add(c))
  return Array.from(set)
})

const chipCategories = computed(() => ['Semua', ...categories.value])

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase()
  return items.value.filter((r: any) => {
    if (activeCategory.value !== 'Semua' && r?.category !== activeCategory.value) return false
    if (statusFilter.value === 'Aktif' && !r?.active) return false
    if (statusFilter.value === 'Nonaktif' && r?.active) return false
    if (!q) return true
    const tags = r?.tags ? String(r.tags) : ''
    return [r?.question, r?.answer, tags].some((v) => String(v ?? '').toLowerCase().includes(q))
  })
})

const canReorder = computed(() => activeCategory.value === 'Semua' && statusFilter.value === 'Semua' && !search.value.trim() && page.value === 1 && pageSize.value >= filtered.value.length)

// Pagination
const pageSize = ref(10)
const page = ref(1)
const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / pageSize.value)))
const paginated = computed(() => {
  const start = (page.value - 1) * pageSize.value
  return filtered.value.slice(start, start + pageSize.value)
})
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
watch([search, statusFilter, activeCategory, pageSize], () => { page.value = 1 })
watch(totalPages, (tp) => { if (page.value > tp) page.value = tp })

// drag state
const dragId = ref<number | null>(null)
function handleDragStart(id: number) { if (!canReorder.value) return; dragId.value = id }
function handleDragOver(id: number) {
  if (!canReorder.value || dragId.value == null || dragId.value === id) return
  const from = items.value.findIndex((r: any) => r.id === dragId.value)
  const to = items.value.findIndex((r: any) => r.id === id)
  if (from < 0 || to < 0) return
  const arr = [...items.value]
  const [moved] = arr.splice(from, 1)
  arr.splice(to, 0, moved)
  // update data via refresh? data is readonly from useFetch; mutate data.value
  if (data.value) data.value = arr as any
}
async function handleDrop() {
  if (!canReorder.value || dragId.value == null) { dragId.value = null; return }
  dragId.value = null
  try {
    await $fetch('/api/faq/reorder', { method: 'POST', body: { ids: items.value.map((r: any) => r.id) } })
  } catch (e) {
    // ignore
  }
  await refresh()
}
function handleDragEnd() { dragId.value = null }

const totalViews = computed(() => items.value.reduce((s: number, r: any) => s + (Number(r?.views) || 0), 0))
const activeCount = computed(() => items.value.filter((r: any) => r?.active).length)
const homepageCount = computed(() => items.value.filter((r: any) => r?.active && r?.showHomepage).length)
const popular = computed(() => {
  if (!items.value.length) return null
  return items.value.reduce((acc: any, r: any) => (!acc || (Number(r?.views) || 0) > (Number(acc?.views) || 0)) ? r : acc, null)
})
const popularName = computed(() => popular.value?.question ? (popular.value.question.length > 22 ? popular.value.question.slice(0, 22) + '…' : popular.value.question) : '—')
const popularViews = computed(() => Number(popular.value?.views) || 0)

const topCategory = computed(() => {
  const counts: Record<string, number> = {}
  items.value.forEach((r: any) => { const c = r?.category || 'Umum'; counts[c] = (counts[c] || 0) + 1 })
  let top = 'BOS'
  let max = -1
  Object.entries(counts).forEach(([k, v]) => { if (v > max) { max = v; top = k } })
  return top
})

function countByCategory(c: string) {
  if (c === 'Semua') return items.value.length
  return items.value.filter((r: any) => r?.category === c).length
}

function categoryClass(c: string) {
  const map: Record<string, string> = {
    'Pendaftaran Sekolah': 'bg-blue-50 text-blue-700 border-blue-200',
    'Legalisir Ijazah': 'bg-amber-50 text-amber-700 border-amber-200',
    'BOS & Bantuan': 'bg-emerald-50 text-emerald-700 border-emerald-200',
    'Izin Operasional': 'bg-violet-50 text-violet-700 border-violet-200',
    'Kebudayaan': 'bg-rose-50 text-rose-700 border-rose-200',
    'Umum': 'bg-slate-100 text-slate-700 border-slate-200',
  }
  return map[c] || 'bg-slate-100 text-slate-700 border-slate-200'
}
function categoryDot(c: string) {
  const map: Record<string, string> = {
    'Pendaftaran Sekolah': 'bg-blue-500',
    'Legalisir Ijazah': 'bg-amber-500',
    'BOS & Bantuan': 'bg-emerald-500',
    'Izin Operasional': 'bg-violet-500',
    'Kebudayaan': 'bg-rose-500',
    'Umum': 'bg-slate-500',
  }
  return map[c] || 'bg-slate-500'
}

function formatViews(v: any) {
  const n = Number(v) || 0
  if (n >= 1000) return (n / 1000).toFixed(1) + 'K'
  return String(n)
}
function stripHtml(html: string) {
  return String(html || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
}

function toggleExpand(id: number) {
  const next = new Set(expanded.value)
  if (next.has(id)) next.delete(id); else next.add(id)
  expanded.value = next
}

async function toggleActive(row: any) {
  try {
    await $fetch(`/api/faq/${row.id}`, { method: 'PUT', body: { ...row, active: !row.active } })
    await refresh()
  } catch (e) {}
}

// selection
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

// delete
const confirmOpen = ref(false)
const confirmIds = ref<number[]>([])
const confirmLoading = ref(false)
const confirmMessage = computed(() => confirmIds.value.length > 1 ? `Hapus ${confirmIds.value.length} FAQ terpilih? Tindakan ini tidak dapat dibatalkan.` : 'Hapus FAQ ini? Tindakan ini tidak dapat dibatalkan.')
function remove(id: number) { confirmIds.value = [id]; confirmOpen.value = true }
function removeSelected() { if (!selected.value.size) return; confirmIds.value = Array.from(selected.value); confirmOpen.value = true }
async function onConfirmDelete() {
  confirmLoading.value = true
  try {
    for (const id of confirmIds.value) await $fetch(`/api/faq/${id}`, { method: 'DELETE' }).catch(() => {})
    const next = new Set(selected.value)
    for (const id of confirmIds.value) next.delete(id)
    selected.value = next
    confirmOpen.value = false
    confirmIds.value = []
    await refresh()
  } finally { confirmLoading.value = false }
}
</script>