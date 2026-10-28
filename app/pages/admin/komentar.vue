<template>
  <div>
    <!-- Header -->
    <div class="flex flex-col lg:flex-row lg:items-start justify-between gap-4 mb-5">
      <div>
        <div class="flex items-center gap-2 text-[12px] text-slate-500 dark:text-[var(--text-muted)]">
          <span>Admin</span><span class="opacity-40">/</span><span>Berita</span><span class="opacity-40">/</span><span class="font-semibold text-slate-700 dark:text-[var(--text)]">Komentar</span>
        </div>
        <h1 class="mt-1 text-[18px] lg:text-[20px] font-bold tracking-tight text-slate-900 dark:text-white">Manajemen Komentar Berita</h1>
      </div>
      <div class="flex items-center gap-2 lg:gap-3 shrink-0">
        <div class="hidden sm:flex items-center gap-2 px-3 py-2 rounded-full border border-slate-200 dark:border-[var(--border)] bg-slate-50 dark:bg-[var(--surface-2)]">
          <span class="text-[12px] font-medium text-slate-700 dark:text-white">Moderasi Otomatis</span>
          <button type="button" @click="toggleAutoMod" class="relative w-10 h-5 rounded-full transition-colors" :class="settings.moderasi_otomatis ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-600'">
            <span class="absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all" :class="settings.moderasi_otomatis ? 'left-[22px]' : 'left-0.5'"></span>
          </button>
        </div>
        <button type="button" @click="settingsOpen = true" class="w-9 h-9 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] hover:bg-slate-50 dark:hover:bg-[var(--surface-2)] flex items-center justify-center text-slate-600 dark:text-white">⚙️</button>
        <div class="w-9 h-9 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-[12px]">AD</div>
      </div>
    </div>

    <!-- Stats -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-5 min-w-0">
      <div v-for="(st, i) in statCards" :key="i" class="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] shadow-sm p-4 min-w-0">
        <div class="flex items-start justify-between">
          <div>
            <div class="text-[11px] uppercase tracking-wide font-semibold text-slate-500 dark:text-[var(--text-muted)]">{{ st.label }}</div>
            <div class="mt-2 text-[26px] font-bold leading-none" :class="st.color">{{ st.value }}</div>
            <div class="mt-1 flex items-center gap-1.5 text-[12px]">
              <span class="px-1.5 py-0.5 rounded-full text-[10px] font-bold" :class="st.trendClass">{{ st.trend }}</span>
              <span class="text-slate-500 dark:text-[var(--text-muted)]">7 hari terakhir</span>
            </div>
          </div>
          <div class="w-9 h-9 rounded-xl flex items-center justify-center text-[16px]" :class="st.accentBg">{{ st.icon }}</div>
        </div>
        <div class="mt-4 flex items-end gap-[3px] h-[32px]">
          <div v-for="(v, j) in st.data" :key="j" class="flex-1 rounded-full transition-all" :class="st.accent" :style="{ height: (v / Math.max(...st.data, 1)) * 100 + '%', opacity: 0.3 + (j / (st.data.length - 1 || 1)) * 0.7 }"></div>
        </div>
      </div>
    </div>

    <!-- Filters -->
    <div class="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] shadow-sm p-3 lg:p-4 mb-4 space-y-3 min-w-0">
      <div class="flex flex-col lg:flex-row gap-3">
        <div class="flex-1 relative">
          <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          <input v-model="search" type="text" placeholder="Cari komentar, nama, email, berita..." class="w-full h-10 pl-10 pr-4 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-slate-50/60 dark:bg-[var(--surface-2)] focus:bg-white dark:focus:bg-[var(--surface)] text-[13.5px] outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition" />
        </div>
        <div class="flex flex-wrap gap-2 items-center">
          <select v-model="statusFilter" class="h-10 px-3 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] text-[13px] font-medium outline-none focus:border-blue-500">
            <option value="all">Semua Status</option>
            <option value="pending">Menunggu</option>
            <option value="approved">Disetujui</option>
            <option value="rejected">Ditolak</option>
            <option value="spam">Spam</option>
          </select>
          <select v-model="beritaFilter" class="h-10 px-3 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] text-[13px] font-medium outline-none focus:border-blue-500 max-w-[180px]">
            <option value="all">Semua Berita</option>
            <option v-for="b in beritaOptions" :key="b.id" :value="b.id">{{ b.title.slice(0,30) }}</option>
          </select>
          <select v-model="sentimentFilter" class="h-10 px-3 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] text-[13px] font-medium outline-none focus:border-blue-500">
            <option value="all">Sentimen</option>
            <option value="positif">Positif</option>
            <option value="negatif">Negatif</option>
            <option value="netral">Netral</option>
          </select>
          <select v-model="dateFilter" class="h-10 px-3 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] text-[13px] font-medium outline-none focus:border-blue-500">
            <option value="all">Semua Tanggal</option>
            <option value="today">Hari ini</option>
            <option value="week">Minggu ini</option>
          </select>
          <select v-model="sortFilter" class="h-10 px-3 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] text-[13px] font-medium outline-none focus:border-blue-500">
            <option value="newest">Terbaru</option>
            <option value="oldest">Terlama</option>
            <option value="reported">Paling Dilaporkan</option>
          </select>
          <div class="flex rounded-xl border border-slate-200 dark:border-[var(--border)] overflow-hidden">
            <button type="button" @click="viewMode = 'list'" class="w-10 h-10 flex items-center justify-center text-[14px]" :class="viewMode === 'list' ? 'bg-slate-900 text-white' : 'bg-white dark:bg-[var(--surface)] text-slate-600 dark:text-white hover:bg-slate-50 dark:hover:bg-[var(--surface-2)]'">☰</button>
            <button type="button" @click="viewMode = 'table'" class="w-10 h-10 flex items-center justify-center text-[14px]" :class="viewMode === 'table' ? 'bg-slate-900 text-white' : 'bg-white dark:bg-[var(--surface)] text-slate-600 dark:text-white hover:bg-slate-50 dark:hover:bg-[var(--surface-2)]'">⊞</button>
          </div>
        </div>
      </div>

      <!-- Active filter chips -->
      <div v-if="activeFilters.length" class="flex flex-wrap items-center gap-2 pt-1">
        <span v-for="f in activeFilters" :key="f.key" class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-900 dark:bg-slate-700 text-white text-[11px] font-medium">
          {{ f.label }}
          <button type="button" @click="clearFilter(f.key)" class="w-4 h-4 rounded-full bg-white/20 flex items-center justify-center hover:bg-white/30">✕</button>
        </span>
        <div v-if="selected.size" class="ml-auto flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-[var(--border)]">
          <span class="text-[12px] font-semibold text-slate-700 dark:text-white">{{ selected.size }} terpilih</span>
          <button type="button" @click="bulkAction('approved')" class="h-7 px-3 rounded-full bg-emerald-600 text-white text-[11px] font-bold hover:bg-emerald-700">Setujui</button>
          <button type="button" @click="bulkAction('rejected')" class="h-7 px-3 rounded-full bg-red-600 text-white text-[11px] font-bold hover:bg-red-700">Tolak</button>
          <button type="button" @click="bulkAction('spam')" class="h-7 px-3 rounded-full bg-slate-700 text-white text-[11px] font-bold hover:bg-slate-800">Spam</button>
          <button type="button" @click="bulkDelete" class="h-7 px-3 rounded-full border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] text-[11px] font-bold hover:bg-slate-50 dark:hover:bg-[var(--surface-2)]">Hapus</button>
        </div>
      </div>
      <div v-else-if="selected.size" class="flex items-center gap-2 pt-1 border-t border-slate-100 dark:border-[var(--border)]">
        <span class="text-[12px] font-semibold text-slate-700 dark:text-white">{{ selected.size }} terpilih</span>
        <button type="button" @click="bulkAction('approved')" class="h-7 px-3 rounded-full bg-emerald-600 text-white text-[11px] font-bold hover:bg-emerald-700">Setujui</button>
        <button type="button" @click="bulkAction('rejected')" class="h-7 px-3 rounded-full bg-red-600 text-white text-[11px] font-bold hover:bg-red-700">Tolak</button>
        <button type="button" @click="bulkAction('spam')" class="h-7 px-3 rounded-full bg-slate-700 text-white text-[11px] font-bold hover:bg-slate-800">Spam</button>
        <button type="button" @click="bulkDelete" class="h-7 px-3 rounded-full border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] text-[11px] font-bold hover:bg-slate-50 dark:hover:bg-[var(--surface-2)]">Hapus</button>
        <button type="button" @click="selected.clear()" class="ml-auto text-[12px] text-slate-500 hover:text-slate-700 dark:text-[var(--text-muted)]">Batal</button>
      </div>
    </div>

    <!-- List view (cards) -->
    <div v-if="viewMode === 'list'" class="space-y-3 min-w-0">
      <div v-if="pending" class="py-10 text-center text-[13px] text-slate-500">Memuat...</div>
      <div v-else-if="!paginated.length" class="py-12 text-center bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)]">
        <p class="text-[14px] font-medium text-slate-600 dark:text-[var(--text)]">Tidak ada komentar</p>
        <p class="text-[12.5px] text-slate-500 mt-1">Coba ubah filter atau kata pencarian</p>
      </div>
      <div v-for="c in paginated" :key="c.id" class="group bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] shadow-sm transition-all hover:shadow-md hover:border-slate-300 dark:hover:border-[var(--border)] min-w-0" :class="c.status === 'pending' ? 'border-l-4 border-l-amber-400 bg-yellow-50/[0.4] dark:bg-amber-500/5' : (c.status === 'spam' ? 'opacity-70 bg-slate-50 dark:bg-[var(--surface-2)]' : (c.status === 'rejected' ? 'border-red-200 dark:border-red-500/20' : ''))">
        <div class="p-4 lg:p-5">
          <div class="flex items-start gap-3">
            <input type="checkbox" class="mt-1.5 w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600/20" :checked="selected.has(c.id)" @change="toggleRow(c.id)" />
            <div class="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-[12px] shrink-0" :style="{ backgroundColor: avatarColor(c.authorName) }">{{ initials(c.authorName) }}</div>
            <div class="flex-1 min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <span class="font-bold text-[14px] text-slate-900 dark:text-white">{{ c.authorName }}</span>
                <span class="text-[12px] text-slate-500 truncate">{{ c.authorEmail }}</span>
                <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border" :class="statusClass(c.status)">{{ statusLabel(c.status).toUpperCase() }}</span>
                <span v-if="c.reported" class="inline-flex px-2 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-bold animate-pulse">🚩 Dilaporkan {{ c.reported }}x</span>
                <span v-if="c.autoFlagged" class="px-2 py-0.5 rounded-full bg-slate-800 text-white text-[10px] font-bold">🤖 Auto Spam</span>
                <span class="px-2 py-0.5 rounded-full text-[10px] font-semibold border" :class="sentimentClass(c.sentiment)">{{ c.sentiment }}</span>
              </div>
              <div class="flex items-center gap-2 mt-1 text-[11px] text-slate-500 flex-wrap">
                <span>🕐 {{ timeAgo(c.createdAt) }}</span>
                <span>•</span>
                <span class="font-mono">IP {{ c.ipAddress || '—' }}</span>
                <button type="button" @click="openDetail(c)" class="ml-2 text-blue-600 hover:underline font-medium">Lihat detail →</button>
              </div>
              <div class="mt-3 ml-0">
                <p class="text-[14px] leading-[1.6] text-slate-800 dark:text-[var(--text)]" :class="expanded.has(c.id) ? '' : (c.content.length > 140 ? 'line-clamp-2' : '')">{{ c.content }}</p>
                <button v-if="c.content.length > 140" type="button" @click="toggleExpand(c.id)" class="mt-1 text-[12px] font-semibold text-blue-600 hover:underline">{{ expanded.has(c.id) ? 'Sembunyikan' : 'Baca selengkapnya' }}</button>
                <div v-if="repliesOf(c.id).length" class="mt-3 space-y-2">
                  <div v-for="r in repliesOf(c.id)" :key="r.id" class="ml-3 pl-4 border-l-2 rounded-r-xl py-2 pr-3" :class="r.authorName === 'Admin' ? 'border-blue-300 bg-blue-50/60 dark:bg-blue-500/10' : 'border-slate-200 bg-slate-50 dark:bg-[var(--surface-2)]'">
                    <div class="flex items-center gap-2">
                      <span class="text-[11px] font-bold px-1.5 py-0.5 rounded" :class="r.authorName === 'Admin' ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-700 dark:bg-[var(--surface-2)] dark:text-white'">{{ r.authorName === 'Admin' ? 'ADMIN' : r.authorName }}</span>
                      <span class="text-[11px] text-slate-500">{{ timeAgo(r.createdAt) }}</span>
                    </div>
                    <div class="text-[13px] text-slate-700 dark:text-[var(--text)] mt-1 leading-snug">{{ r.content }}</div>
                  </div>
                </div>
              </div>
            </div>
            <div class="relative shrink-0">
              <button type="button" @click="toggleMenu(c.id)" class="w-8 h-8 rounded-xl hover:bg-slate-100 dark:hover:bg-[var(--surface-2)] flex items-center justify-center text-slate-500" aria-label="Aksi">⋯</button>
              <div v-if="openMenu === c.id" class="absolute right-0 top-9 w-48 bg-white dark:bg-[var(--surface)] rounded-xl border border-slate-200 dark:border-[var(--border)] shadow-xl z-10 overflow-hidden">
                <button type="button" @click="copyText(c); openMenu=null" class="w-full text-left px-4 py-2.5 text-[12px] hover:bg-slate-50 dark:hover:bg-[var(--surface-2)] font-medium text-slate-700 dark:text-white">Salin teks</button>
                <button type="button" @click="openMenu=null" class="w-full text-left px-4 py-2.5 text-[12px] hover:bg-slate-50 dark:hover:bg-[var(--surface-2)] font-medium text-slate-700 dark:text-white">Ban user</button>
                <button type="button" @click="openMenu=null" class="w-full text-left px-4 py-2.5 text-[12px] hover:bg-slate-50 dark:hover:bg-[var(--surface-2)] font-medium text-slate-700 dark:text-white">Lihat user agent</button>
                <button type="button" @click="openMenu=null" class="w-full text-left px-4 py-2.5 text-[12px] hover:bg-slate-50 dark:hover:bg-[var(--surface-2)] font-medium text-red-600">Laporkan</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Pagination -->
      <div v-if="paginated.length" class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
        <div class="flex items-center gap-2">
          <select v-model.number="pageSize" class="h-8 px-2 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] text-[12.5px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all">
            <option :value="10">10</option>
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

    <!-- Table view -->
    <div v-else class="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] shadow-sm overflow-hidden min-w-0">
      <div class="overflow-x-auto max-w-full">
        <table class="min-w-[900px] w-full divide-y divide-[var(--border)]">
          <thead>
            <tr class="bg-[var(--surface-2)]/60">
              <th class="w-10 px-4 py-3"><input type="checkbox" class="w-4 h-4 rounded border-[var(--border)] text-blue-600 focus:ring-blue-600/20" :checked="allSelected" :indeterminate.prop="someSelected" @change="toggleAll" /></th>
              <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Berita</th>
              <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Komentar</th>
              <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Status</th>
              <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Tanggal</th>
              <th class="px-4 py-3 text-right text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[var(--border)]">
            <tr v-for="row in paginated" :key="row.id" class="hover:bg-[var(--surface-2)]/50 group">
              <td class="px-4 py-3.5"><input type="checkbox" class="w-4 h-4 rounded border-[var(--border)] text-blue-600 focus:ring-blue-600/20" :checked="selected.has(row.id)" @change="toggleRow(row.id)" /></td>
              <td class="px-4 py-3.5 text-[13px]">
                <NuxtLink v-if="row.beritaTitle" :to="`/admin/berita/${row.beritaId}/edit`" class="text-blue-600 hover:underline font-medium">{{ row.beritaTitle }}</NuxtLink>
                <span v-else class="text-[var(--text-muted)]">—</span>
              </td>
              <td class="px-4 py-3.5">
                <div class="text-[13px] text-gray-700 dark:text-gray-300 line-clamp-2"><span class="font-medium">{{ row.authorName }}</span>: {{ row.content }}</div>
                <span v-if="row.parentId" class="text-[11px] text-gray-500">(balas komentar)</span>
              </td>
              <td class="px-4 py-3.5"><span class="inline-flex items-center text-[11px] font-semibold px-2.5 py-1 rounded-full border" :class="statusClass(row.status)">{{ statusLabel(row.status) }}</span></td>
              <td class="px-4 py-3.5 text-[13px] text-[var(--text-secondary)] whitespace-nowrap">{{ formatDate(row.createdAt) }}</td>
              <td class="px-4 py-3.5 text-right">
                <div class="flex justify-end gap-1">
                  <button v-if="row.status !== 'approved'" type="button" @click="updateStatus(row, 'approved')" class="px-2.5 py-1 rounded-lg border border-emerald-200 text-emerald-700 text-[11px] font-semibold hover:bg-emerald-50">Setujui</button>
                  <button v-if="row.status !== 'spam'" type="button" @click="updateStatus(row, 'spam')" class="px-2.5 py-1 rounded-lg border border-amber-200 text-amber-700 text-[11px] font-semibold hover:bg-amber-50">Spam</button>
                  <button type="button" @click="remove(row)" class="px-2.5 py-1 rounded-lg border border-red-200 text-red-600 text-[11px] font-semibold hover:bg-red-50">Hapus</button>
                </div>
              </td>
            </tr>
            <tr v-if="!paginated.length"><td colspan="6" class="px-4 py-6 text-center text-[var(--text-muted)] text-sm">{{ items.length ? 'Tidak ada hasil pencarian' : 'Belum ada komentar' }}</td></tr>
          </tbody>
        </table>
      </div>
      <div v-if="paginated.length" class="p-4 border-t border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="flex items-center gap-2">
          <select v-model.number="pageSize" class="h-8 px-2 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] text-[12.5px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all">
            <option :value="10">10</option><option :value="25">25</option><option :value="50">50</option>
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

    <!-- Detail modal -->
    <div v-if="detailOpen && detailItem" class="fixed inset-0 z-[90] flex items-center justify-center p-4">
      <div class="absolute inset-0 bg-black/50 backdrop-blur-sm" @click="detailOpen = false"></div>
      <div class="relative w-full max-w-[640px] max-h-[90vh] bg-white dark:bg-[var(--surface)] rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        <div class="px-6 py-4 border-b border-slate-200 dark:border-[var(--border)] flex items-center justify-between shrink-0">
          <h3 class="font-bold text-[16px] text-slate-900 dark:text-white">Detail Komentar</h3>
          <button type="button" @click="detailOpen = false" class="w-8 h-8 rounded-full bg-slate-100 dark:bg-[var(--surface-2)] flex items-center justify-center hover:bg-slate-200 dark:hover:bg-[var(--border)] text-slate-500">✕</button>
        </div>
        <div class="flex-1 overflow-y-auto p-6 space-y-4">
          <div class="flex items-center gap-3">
            <div class="w-11 h-11 rounded-full flex items-center justify-center text-white font-bold" :style="{ backgroundColor: avatarColor(detailItem.authorName) }">{{ initials(detailItem.authorName) }}</div>
            <div>
              <div class="font-bold text-[14px] text-slate-900 dark:text-white">{{ detailItem.authorName }}</div>
              <div class="text-[12px] text-slate-500">{{ detailItem.authorEmail }}</div>
            </div>
            <span class="ml-auto inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border" :class="statusClass(detailItem.status)">{{ statusLabel(detailItem.status).toUpperCase() }}</span>
          </div>
          <div>
            <div class="text-[12px] font-bold uppercase tracking-wide text-slate-500 mb-1">Isi Komentar Lengkap</div>
            <p class="text-[14px] leading-[1.7] text-slate-800 dark:text-[var(--text)]">{{ detailItem.content }}</p>
          </div>
          <div>
            <div class="text-[12px] font-bold uppercase tracking-wide text-slate-500 mb-1">Berita Terkait</div>
            <div class="flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-slate-50 dark:bg-[var(--surface-2)]">
              <span class="text-[13px] font-medium text-slate-700 dark:text-white truncate">{{ detailItem.beritaTitle || '—' }}</span>
              <NuxtLink v-if="detailItem.beritaId" :to="`/admin/berita/${detailItem.beritaId}/edit`" class="text-[12px] text-blue-600 hover:underline font-medium shrink-0 ml-2">Lihat Berita →</NuxtLink>
            </div>
          </div>
          <div>
            <div class="text-[12px] font-bold uppercase tracking-wide text-slate-500 mb-1">Info</div>
            <div class="text-[12px] text-slate-600 dark:text-[var(--text-secondary)] space-y-1">
              <div>🕐 {{ formatDate(detailItem.createdAt) }}</div>
              <div class="font-mono">IP {{ detailItem.ipAddress || '—' }}</div>
              <div>Sentimen: {{ detailItem.sentiment || 'Netral' }}</div>
            </div>
          </div>
          <div>
            <div class="text-[12px] font-bold uppercase tracking-wide text-slate-500 mb-1">Riwayat Moderasi</div>
            <div class="text-[12.5px] text-slate-600 dark:text-[var(--text-secondary)] space-y-1.5">
              <div class="flex items-center gap-2"><span class="w-1.5 h-1.5 rounded-full bg-slate-400"></span>Dibuat {{ formatDate(detailItem.createdAt) }}</div>
              <div class="flex items-center gap-2"><span class="w-1.5 h-1.5 rounded-full" :class="statusClass(detailItem.status).split(' ')[1]"></span>Status saat ini: {{ statusLabel(detailItem.status) }}</div>
            </div>
          </div>
          <div>
            <div class="text-[12px] font-bold uppercase tracking-wide text-slate-500 mb-2">Balas sebagai Admin</div>
            <textarea v-model="replyText" rows="3" placeholder="Tulis balasan..." class="w-full rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] p-3 text-[13px] outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 resize-none"></textarea>
          </div>
        </div>
        <div class="px-6 py-4 border-t border-slate-200 dark:border-[var(--border)] bg-slate-50/40 dark:bg-[var(--surface-2)]/40 flex items-center justify-between gap-2 shrink-0 flex-wrap">
          <div class="flex items-center gap-2">
            <button v-if="detailItem.status !== 'approved'" type="button" @click="updateStatus(detailItem, 'approved'); detailOpen=false" class="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-[12px] font-semibold hover:bg-emerald-100">✓ Setujui</button>
            <button v-if="detailItem.status !== 'spam'" type="button" @click="updateStatus(detailItem, 'spam'); detailOpen=false" class="px-3 py-1.5 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 text-[12px] font-semibold hover:bg-amber-100">🚫 Spam</button>
            <button type="button" @click="remove(detailItem); detailOpen=false" class="px-3 py-1.5 rounded-lg bg-red-50 text-red-600 border border-red-200 text-[12px] font-semibold hover:bg-red-100">🗑 Hapus</button>
          </div>
          <div class="flex items-center gap-2">
            <button type="button" @click="detailOpen = false" class="h-9 px-4 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] text-[13px] font-semibold hover:bg-slate-50 dark:hover:bg-[var(--surface-2)]">Batal</button>
            <button type="button" @click="sendReply(detailItem)" :disabled="!replyText.trim()" class="h-9 px-4 rounded-xl bg-blue-600 text-white text-[13px] font-semibold hover:bg-blue-700 disabled:opacity-50">Kirim Balasan</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Reply modal -->
    <div v-if="replyOpen && replyItem" class="fixed inset-0 z-[90] flex items-center justify-center p-4">
      <div class="absolute inset-0 bg-black/50 backdrop-blur-sm" @click="replyOpen = false"></div>
      <div class="relative w-full max-w-[520px] bg-white dark:bg-[var(--surface)] rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        <div class="px-6 py-4 border-b border-slate-200 dark:border-[var(--border)] flex items-center justify-between shrink-0">
          <h3 class="font-bold text-[16px] text-slate-900 dark:text-white">Balas Komentar</h3>
          <button type="button" @click="replyOpen = false" class="w-8 h-8 rounded-full bg-slate-100 dark:bg-[var(--surface-2)] flex items-center justify-center hover:bg-slate-200 dark:hover:bg-[var(--border)] text-slate-500">✕</button>
        </div>
        <div class="p-6 space-y-3">
          <div class="p-3 rounded-xl bg-slate-50 dark:bg-[var(--surface-2)] border border-slate-200 dark:border-[var(--border)]">
            <div class="text-[11px] font-bold text-slate-500 mb-1">Komentar asli:</div>
            <p class="text-[13px] text-slate-700 dark:text-[var(--text)]">{{ replyItem.content }}</p>
          </div>
          <div class="text-[12px] font-bold text-slate-500">Balasan sebagai Admin Disdikbud NTT</div>
          <textarea v-model="replyText" rows="4" placeholder="Tulis balasan..." class="w-full rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] p-3 text-[13px] outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 resize-none"></textarea>
        </div>
        <div class="px-6 py-4 border-t border-slate-200 dark:border-[var(--border)] flex items-center justify-end gap-2">
          <button type="button" @click="replyOpen = false" class="h-9 px-4 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] text-[13px] font-semibold hover:bg-slate-50 dark:hover:bg-[var(--surface-2)]">Batal</button>
          <button type="button" @click="sendReply(replyItem)" :disabled="!replyText.trim()" class="h-9 px-4 rounded-xl bg-blue-600 text-white text-[13px] font-semibold hover:bg-blue-700 disabled:opacity-50">Kirim Balasan</button>
        </div>
      </div>
    </div>

    <!-- Settings modal -->
    <div v-if="settingsOpen" class="fixed inset-0 z-[90] flex items-center justify-center p-4">
      <div class="absolute inset-0 bg-black/50 backdrop-blur-sm" @click="settingsOpen = false"></div>
      <div class="relative w-full max-w-[560px] max-h-[90vh] bg-white dark:bg-[var(--surface)] rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        <div class="px-6 py-4 border-b border-slate-200 dark:border-[var(--border)] flex items-center justify-between shrink-0">
          <div>
            <h3 class="font-bold text-[16px] text-slate-900 dark:text-white">Pengaturan Moderasi</h3>
            <p class="text-[12px] text-slate-500 mt-0.5">Atur alur moderasi komentar berita Disdikbud NTT</p>
          </div>
          <button type="button" @click="settingsOpen = false" class="w-8 h-8 rounded-full bg-slate-100 dark:bg-[var(--surface-2)] flex items-center justify-center hover:bg-slate-200 dark:hover:bg-[var(--border)] text-slate-500">✕</button>
        </div>
        <div class="flex-1 overflow-y-auto p-6 space-y-5">
          <div class="flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-[var(--border)]">
            <div><div class="text-[13px] font-semibold text-slate-900 dark:text-white">Moderasi Manual</div><div class="text-[11.5px] text-slate-500">Semua komentar harus disetujui admin sebelum tampil</div></div>
            <input type="checkbox" v-model="settings.moderasi_manual" class="w-4 h-4 accent-blue-600" />
          </div>
          <div class="flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-[var(--border)]">
            <div><div class="text-[13px] font-semibold text-slate-900 dark:text-white">Auto-approve user terpercaya</div><div class="text-[11.5px] text-slate-500">User dengan &gt;5 komentar disetujui langsung tampil</div></div>
            <input type="checkbox" v-model="settings.auto_approve_trusted" class="w-4 h-4 accent-blue-600" />
          </div>
          <div class="flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-[var(--border)]">
            <div><div class="text-[13px] font-semibold text-slate-900 dark:text-white">Notifikasi email komentar baru</div><div class="text-[11.5px] text-slate-500">Kirim email ke admin@disdikbud.ntt.go.id</div></div>
            <input type="checkbox" v-model="settings.email_notif" class="w-4 h-4 accent-blue-600" />
          </div>
          <div class="flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-[var(--border)]">
            <div><div class="text-[13px] font-semibold text-slate-900 dark:text-white">Aktifkan Captcha</div><div class="text-[11.5px] text-slate-500">Cegah spam bot otomatis</div></div>
            <input type="checkbox" v-model="settings.captcha" class="w-4 h-4 accent-blue-600" />
          </div>
          <div>
            <div class="text-[12px] font-bold uppercase tracking-wide text-slate-500 mb-1">Kata Terlarang (Auto Spam)</div>
            <div class="text-[11.5px] text-slate-500 mb-2">Komentar mengandung kata ini akan otomatis ditandai spam</div>
            <div class="flex gap-2">
              <input v-model="forbiddenInput" type="text" placeholder="Tambah kata..." class="flex-1 h-9 px-3 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] text-[13px] outline-none focus:border-blue-500" @keydown.enter.prevent="addForbidden" />
              <button type="button" @click="addForbidden" class="h-9 px-4 rounded-xl bg-blue-600 text-white text-[13px] font-semibold hover:bg-blue-700">Tambah</button>
            </div>
            <div class="mt-2 flex flex-wrap gap-1.5">
              <span v-for="(w, i) in settings.forbidden_words" :key="i" class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-[var(--surface-2)] text-[11px] font-medium text-slate-700 dark:text-white border border-slate-200 dark:border-[var(--border)]">
                {{ w }} <button type="button" @click="settings.forbidden_words.splice(i,1)" class="text-slate-400 hover:text-red-500">×</button>
              </span>
            </div>
          </div>
          <div>
            <div class="text-[12px] font-bold uppercase tracking-wide text-slate-500 mb-1">Batas Komentar</div>
            <div class="flex items-center gap-2">
              <span class="text-[13px] text-slate-600 dark:text-[var(--text)]">Maksimal</span>
              <input v-model.number="settings.rate_limit" type="number" min="1" class="w-20 h-9 px-3 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] text-[13px] outline-none focus:border-blue-500" />
              <span class="text-[13px] text-slate-600 dark:text-[var(--text)]">komentar / jam / IP</span>
            </div>
          </div>
        </div>
        <div class="px-6 py-4 border-t border-slate-200 dark:border-[var(--border)] flex items-center justify-end gap-2 shrink-0">
          <button type="button" @click="settingsOpen = false" class="h-9 px-4 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] text-[13px] font-semibold hover:bg-slate-50 dark:hover:bg-[var(--surface-2)]">Tutup</button>
          <button type="button" @click="saveSettings" :disabled="savingSettings" class="h-9 px-4 rounded-xl bg-blue-600 text-white text-[13px] font-semibold hover:bg-blue-700 disabled:opacity-50">{{ savingSettings ? 'Menyimpan...' : 'Simpan Pengaturan' }}</button>
        </div>
      </div>
    </div>

    <ConfirmDeleteModal :open="confirmOpen" title="Hapus komentar?" :message="confirmMessage" confirm-text="Hapus" :loading="confirmLoading" @update:open="confirmOpen = $event" @confirm="onConfirmDelete" />
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'auth' })

const { data, pending, refresh } = await useFetch<any[]>('/api/admin/komentar', { query: { status: 'all', limit: 200 } })
const items = computed(() => data.value || [])
const loading = ref(false)
const error = ref('')

const search = ref('')
const statusFilter = ref('all')
const beritaFilter = ref('all')
const sentimentFilter = ref('all')
const dateFilter = ref('all')
const sortFilter = ref('newest')
const pageSize = ref(10)
const page = ref(1)
const viewMode = ref<'list' | 'table'>('list')
const openMenu = ref<number | null>(null)

// settings
const settingsOpen = ref(false)
const savingSettings = ref(false)
const forbiddenInput = ref('')
const settings = reactive({
  moderasi_manual: true,
  moderasi_otomatis: true,
  auto_approve_trusted: false,
  email_notif: true,
  captcha: false,
  forbidden_words: [] as string[],
  rate_limit: 5,
})

onMounted(async () => {
  try {
    const s: any = await $fetch('/api/settings')
    if (s) {
      if (s.moderasi_manual != null) settings.moderasi_manual = s.moderasi_manual === 'true' || s.moderasi_manual === true
      if (s.moderasi_otomatis != null) settings.moderasi_otomatis = s.moderasi_otomatis === 'true' || s.moderasi_otomatis === true
      if (s.auto_approve_trusted != null) settings.auto_approve_trusted = s.auto_approve_trusted === 'true' || s.auto_approve_trusted === true
      if (s.email_notif != null) settings.email_notif = s.email_notif === 'true' || s.email_notif === true
      if (s.captcha != null) settings.captcha = s.captcha === 'true' || s.captcha === true
      if (s.forbidden_words) {
        try { settings.forbidden_words = JSON.parse(s.forbidden_words) } catch { settings.forbidden_words = String(s.forbidden_words).split(',').map((x: string) => x.trim()).filter(Boolean) }
      }
      if (s.rate_limit != null) settings.rate_limit = Number(s.rate_limit) || 5
    }
  } catch {}
  // @ts-ignore
  window.HSStaticMethods?.autoInit?.()
})

async function toggleAutoMod() {
  settings.moderasi_otomatis = !settings.moderasi_otomatis
  await $fetch('/api/settings', { method: 'PUT', body: { moderasi_otomatis: String(settings.moderasi_otomatis) } }).catch(() => {})
}

async function saveSettings() {
  savingSettings.value = true
  try {
    await $fetch('/api/settings', {
      method: 'PUT',
      body: {
        moderasi_manual: String(settings.moderasi_manual),
        moderasi_otomatis: String(settings.moderasi_otomatis),
        auto_approve_trusted: String(settings.auto_approve_trusted),
        email_notif: String(settings.email_notif),
        captcha: String(settings.captcha),
        forbidden_words: JSON.stringify(settings.forbidden_words),
        rate_limit: String(settings.rate_limit),
      },
    })
    settingsOpen.value = false
  } catch (e: any) {
    alert(e?.data?.statusMessage || 'Gagal menyimpan pengaturan')
  } finally {
    savingSettings.value = false
  }
}

function addForbidden() {
  const v = forbiddenInput.value.trim()
  if (!v) return
  if (!settings.forbidden_words.includes(v)) settings.forbidden_words.push(v)
  forbiddenInput.value = ''
}

// berita options
const beritaOptions = computed(() => {
  const map = new Map<number, string>()
  items.value.forEach((r: any) => { if (r.beritaId && r.beritaTitle) map.set(r.beritaId, r.beritaTitle) })
  return Array.from(map.entries()).map(([id, title]) => ({ id, title }))
})

// sentiment heuristic
function computeSentiment(text: string): string {
  const t = (text || '').toLowerCase()
  const pos = ['terima kasih', 'bagus', 'baik', 'hebat', 'luar biasa', 'mantap', 'keren', 'setuju', 'sukses', 'selamat', 'senang', 'puas', 'bermanfaat', 'membantu', 'terimakasih']
  const neg = ['buruk', 'jelek', 'gagal', 'kecewa', 'marah', 'benci', 'bohong', 'hoax', 'tidak', 'gak', 'nggak', 'salah', 'error', 'rusak', 'lambat', 'parah', 'korupsi', 'tolak', 'kecam']
  let p = 0, n = 0
  pos.forEach((w) => { if (t.includes(w)) p++ })
  neg.forEach((w) => { if (t.includes(w)) n++ })
  if (p > n) return 'Positif'
  if (n > p) return 'Negatif'
  return 'Netral'
}

const enriched = computed(() => {
  return items.value.map((r: any) => ({ ...r, sentiment: r.sentiment || computeSentiment(r.content) }))
})

const pendingCount = computed(() => enriched.value.filter((r: any) => r.status === 'pending').length)
const countTotal = computed(() => enriched.value.length)
const countPending = computed(() => enriched.value.filter((r: any) => r.status === 'pending').length)
const countApproved = computed(() => enriched.value.filter((r: any) => r.status === 'approved').length)
const countSpamRejected = computed(() => enriched.value.filter((r: any) => r.status === 'spam' || r.status === 'rejected').length)

// sparkline data (last 7 days)
function last7Counts(pred: (r: any) => boolean) {
  const arr: number[] = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i); d.setHours(0,0,0,0)
    const next = new Date(d); next.setDate(d.getDate() + 1)
    arr.push(enriched.value.filter((r: any) => pred(r) && new Date(r.createdAt) >= d && new Date(r.createdAt) < next).length)
  }
  if (arr.every((x) => x === 0)) return [1, 0, 0, 0, 0, 0, 0]
  return arr
}
const sparkTotal = computed(() => last7Counts(() => true))
const sparkPending = computed(() => last7Counts((r: any) => r.status === 'pending'))
const sparkApproved = computed(() => last7Counts((r: any) => r.status === 'approved'))
const sparkSpam = computed(() => last7Counts((r: any) => r.status === 'spam' || r.status === 'rejected'))

const statCards = computed(() => [
  { label: 'Total Komentar', value: countTotal.value, trend: '+18%', trendClass: 'bg-emerald-100 text-emerald-700', color: 'text-slate-900 dark:text-white', accent: 'bg-slate-900', accentBg: 'bg-slate-100 dark:bg-[var(--surface-2)] text-slate-900 dark:text-white', icon: '💬', data: sparkTotal.value },
  { label: 'Menunggu Moderasi', value: countPending.value, trend: '+5', trendClass: 'bg-amber-100 text-amber-700', color: 'text-amber-600', accent: 'bg-amber-500', accentBg: 'bg-amber-50 text-amber-600', icon: '⏳', data: sparkPending.value },
  { label: 'Disetujui', value: countApproved.value, trend: '+12%', trendClass: 'bg-emerald-100 text-emerald-700', color: 'text-emerald-600', accent: 'bg-emerald-500', accentBg: 'bg-emerald-50 text-emerald-600', icon: '✅', data: sparkApproved.value },
  { label: 'Spam / Ditolak', value: countSpamRejected.value, trend: '+3', trendClass: 'bg-red-100 text-red-700', color: 'text-red-600', accent: 'bg-red-500', accentBg: 'bg-red-50 text-red-600', icon: '🚫', data: sparkSpam.value },
])

// active filter chips
const activeFilters = computed(() => {
  const out: { key: string; label: string }[] = []
  if (statusFilter.value !== 'all') out.push({ key: 'status', label: statusLabel(statusFilter.value) })
  if (beritaFilter.value !== 'all') {
    const b = beritaOptions.value.find((x: any) => x.id === Number(beritaFilter.value))
    out.push({ key: 'berita', label: b ? b.title.slice(0, 20) : 'Berita' })
  }
  if (sentimentFilter.value !== 'all') out.push({ key: 'sentiment', label: sentimentFilter.value.charAt(0).toUpperCase() + sentimentFilter.value.slice(1) })
  if (dateFilter.value !== 'all') out.push({ key: 'date', label: dateFilter.value === 'today' ? 'Hari ini' : 'Minggu ini' })
  if (search.value.trim()) out.push({ key: 'search', label: `"${search.value.trim()}"` })
  return out
})
function clearFilter(key: string) {
  if (key === 'status') statusFilter.value = 'all'
  else if (key === 'berita') beritaFilter.value = 'all'
  else if (key === 'sentiment') sentimentFilter.value = 'all'
  else if (key === 'date') dateFilter.value = 'all'
  else if (key === 'search') search.value = ''
}

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase()
  const now = new Date()
  const weekAgo = new Date(now.getTime() - 7 * 86400000)
  return enriched.value.filter((r: any) => {
    if (statusFilter.value !== 'all' && r.status !== statusFilter.value) return false
    if (beritaFilter.value !== 'all' && r.beritaId !== Number(beritaFilter.value)) return false
    if (sentimentFilter.value !== 'all' && (r.sentiment || '').toLowerCase() !== sentimentFilter.value) return false
    if (dateFilter.value === 'today') {
      if (new Date(r.createdAt).toDateString() !== now.toDateString()) return false
    } else if (dateFilter.value === 'week') {
      if (new Date(r.createdAt) < weekAgo) return false
    }
    if (!q) return true
    return [r?.authorName, r?.content, r?.beritaTitle, r?.authorEmail].some((v: any) => String(v ?? '').toLowerCase().includes(q))
  }).sort((a: any, b: any) => {
    if (sortFilter.value === 'oldest') return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    if (sortFilter.value === 'reported') return 0
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  })
})

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / pageSize.value)))
const paginated = computed(() => {
  const start = (page.value - 1) * pageSize.value
  return filtered.value.slice(start, start + pageSize.value)
})
watch([search, statusFilter, beritaFilter, sentimentFilter, dateFilter, sortFilter, pageSize, viewMode], () => { page.value = 1 })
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

// replies grouping
function repliesOf(id: number) { return enriched.value.filter((r: any) => r.parentId === id) }

// selection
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

// actions
async function updateStatus(row: any, newStatus: string) {
  try {
    await $fetch(`/api/admin/komentar/${row.id}`, { method: 'PUT', body: { status: newStatus } })
    await refresh()
  } catch (e: any) {
    error.value = e?.data?.statusMessage || 'Gagal memperbarui status'
  }
}
async function bulkAction(newStatus: string) {
  for (const id of Array.from(selected.value)) {
    await $fetch(`/api/admin/komentar/${id}`, { method: 'PUT', body: { status: newStatus } }).catch(() => {})
  }
  selected.value.clear()
  await refresh()
}
async function bulkDelete() {
  for (const id of Array.from(selected.value)) {
    await $fetch(`/api/admin/komentar/${id}`, { method: 'DELETE' }).catch(() => {})
  }
  selected.value.clear()
  await refresh()
}

// delete confirm
const confirmOpen = ref(false)
const confirmIds = ref<number[]>([])
const confirmLoading = ref(false)
const confirmMessage = computed(() => confirmIds.value.length > 1 ? `Hapus ${confirmIds.value.length} komentar? Tindakan ini tidak dapat dibatalkan.` : 'Hapus komentar ini? Tindakan ini tidak dapat dibatalkan.')
function remove(row: any) { confirmIds.value = [row.id]; confirmOpen.value = true }
async function onConfirmDelete() {
  confirmLoading.value = true
  try {
    for (const id of confirmIds.value) await $fetch(`/api/admin/komentar/${id}`, { method: 'DELETE' }).catch(() => {})
    selected.value.clear()
    confirmOpen.value = false
    confirmIds.value = []
    await refresh()
  } finally { confirmLoading.value = false }
}

// detail modal
const detailOpen = ref(false)
const detailItem = ref<any>(null)
function openDetail(c: any) { detailItem.value = c; detailOpen.value = true }

// reply
const replyOpen = ref(false)
const replyItem = ref<any>(null)
const replyText = ref('')
function openReply(c: any) { replyItem.value = c; replyText.value = ''; replyOpen.value = true }
async function sendReply(item: any) {
  if (!replyText.value.trim()) return
  try {
    await $fetch(`/api/admin/komentar/${item.id}/reply`, { method: 'POST', body: { content: replyText.value.trim(), authorName: 'Admin' } })
  } catch (e: any) {
    error.value = e?.data?.statusMessage || 'Gagal mengirim balasan'
  }
  replyText.value = ''
  replyOpen.value = false
  detailOpen.value = false
  await refresh()
}

// expanded
const expanded = ref<Set<number>>(new Set())
function toggleExpand(id: number) {
  const next = new Set(expanded.value)
  if (next.has(id)) next.delete(id); else next.add(id)
  expanded.value = next
}

// menu
function toggleMenu(id: number) { openMenu.value = openMenu.value === id ? null : id }
function copyText(c: any) {
  try { navigator.clipboard?.writeText(c.content) } catch {}
}

// helpers
function initials(name: string) { return (name || '?').split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase() }
function avatarColor(name: string) {
  const colors = ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#64748b']
  let h = 0
  for (let i = 0; i < (name || '').length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0
  return colors[h % colors.length]
}
function statusLabel(s: string) {
  const map: Record<string, string> = { pending: 'Menunggu', approved: 'Disetujui', rejected: 'Ditolak', spam: 'Spam' }
  return map[s] || s
}
function statusClass(s: string) {
  if (s === 'approved') return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20'
  if (s === 'spam') return 'bg-slate-200 text-slate-600 border-slate-300 dark:bg-slate-500/10 dark:text-slate-400'
  if (s === 'rejected') return 'bg-red-50 text-red-700 border-red-200 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20'
  return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20'
}
function sentimentClass(s: string) {
  const low = (s || '').toLowerCase()
  if (low === 'positif') return 'bg-emerald-50 text-emerald-700 border-emerald-200'
  if (low === 'negatif') return 'bg-red-50 text-red-700 border-red-200'
  return 'bg-slate-100 text-slate-600 border-slate-200'
}
function timeAgo(input: any) {
  if (!input) return ''
  const d = new Date(input)
  const diff = Date.now() - d.getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'baru saja'
  if (mins < 60) return `${mins} menit lalu`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs} jam lalu`
  const days = Math.floor(hrs / 24)
  if (days < 7) return `${days} hari lalu`
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
}
function formatDate(input: any) {
  if (!input) return ''
  const d = new Date(input)
  return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
}
</script>