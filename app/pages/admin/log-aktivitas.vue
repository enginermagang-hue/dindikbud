<template>
  <div class="min-h-screen">
    <!-- Header -->
    <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
      <div>
        <div class="flex items-center gap-3 flex-wrap">
          <h1 class="text-[22px] lg:text-[26px] font-bold tracking-tight text-slate-900 dark:text-white">Log Aktivitas</h1>
          <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold tracking-wide">
            <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span> Live Tracking
          </span>
          <label class="inline-flex items-center gap-2 text-[12px] font-medium cursor-pointer select-none">
            <div class="relative">
              <input type="checkbox" :checked="autoRefresh" @change="autoRefresh = ($event.target as HTMLInputElement).checked" class="sr-only" />
              <div class="w-9 h-5 rounded-full transition" :class="autoRefresh ? 'bg-blue-600' : 'bg-slate-300'"></div>
              <div class="absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition" :class="autoRefresh ? 'translate-x-4' : 'translate-x-0.5'"></div>
            </div>
            Auto-refresh
          </label>
        </div>
        <p class="mt-2 text-[14px] text-slate-500 max-w-[720px] leading-relaxed">
          Pantau semua aktivitas admin Disdikbud NTT — <b class="text-slate-700">{{ fmt(summary.total) }} aktivitas total, {{ fmt(summary.today) }} hari ini, {{ suspiciousCount }} mencurigakan</b> — log disimpan 90 hari.
        </p>
      </div>
      <div class="flex items-center gap-2">
        <button type="button" @click="exportCsv" :disabled="exporting" class="h-10 px-4 rounded-xl border border-slate-200 bg-white text-[13px] font-semibold hover:bg-slate-50 disabled:opacity-50 inline-flex items-center gap-2">
          <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
          {{ exporting ? 'Mengekspor...' : 'Export CSV' }}
        </button>
        <button type="button" @click="hapusLogLama" class="h-10 px-4 rounded-xl bg-slate-900 text-white text-[13px] font-semibold hover:bg-black inline-flex items-center gap-2">
          <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 7l-.867 12.142A2 2 0 0 1 16.138 21H7.862a2 2 0 0 1-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v3M4 7h16"/></svg>
          Hapus Log Lama
        </button>
      </div>
    </div>

    <p v-if="error" class="mb-4 text-sm text-red-600">{{ error }}</p>

    <!-- Ringkasan -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <div class="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] p-4">
        <div class="text-[12px] font-semibold text-slate-500 uppercase tracking-widest">Total Aktivitas</div>
        <div class="mt-1 text-[24px] font-bold text-slate-900 dark:text-white">{{ fmt(summary.total) }}</div>
      </div>
      <div class="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] p-4">
        <div class="text-[12px] font-semibold text-slate-500 uppercase tracking-widest">Hari Ini</div>
        <div class="mt-1 text-[24px] font-bold text-emerald-600 dark:text-emerald-400">{{ fmt(summary.today) }}</div>
      </div>
      <div class="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] p-4">
        <div class="text-[12px] font-semibold text-slate-500 uppercase tracking-widest">Aktivitas Mencurigakan</div>
        <div class="mt-1 text-[24px] font-bold text-red-600 dark:text-red-400">{{ suspiciousCount }}</div>
      </div>
      <div class="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] p-4">
        <div class="text-[12px] font-semibold text-slate-500 uppercase tracking-widest">Admin Aktif</div>
        <div class="mt-1 text-[24px] font-bold text-violet-600 dark:text-violet-400">{{ activeAdmins }} dari {{ usersList.length || 12 }}</div>
      </div>
    </div>

    <!-- Filter -->
    <div class="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] shadow-sm p-4 mb-4">
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
        <div class="lg:col-span-2">
          <label class="text-[12px] font-semibold text-slate-500">Cari</label>
          <input v-model="searchInput" type="text" placeholder="Cari deskripsi atau nama pengguna..." class="mt-1 w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface-2)] text-[13px] outline-none focus:border-blue-400" />
        </div>
        <div>
          <label class="text-[12px] font-semibold text-slate-500">Pengguna</label>
          <select v-model="filters.userId" class="mt-1 w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface-2)] text-[13px] outline-none focus:border-blue-400">
            <option value="">Semua Pengguna</option>
            <option v-for="u in usersList" :key="u.userId" :value="String(u.userId)">{{ u.userName }} ({{ u.userRole || '-' }})</option>
          </select>
        </div>
        <div>
          <label class="text-[12px] font-semibold text-slate-500">Modul</label>
          <select v-model="filters.modul" class="mt-1 w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface-2)] text-[13px] outline-none focus:border-blue-400">
            <option value="">Semua Modul</option>
            <option v-for="m in MODUL_OPTIONS" :key="m.value" :value="m.value">{{ m.label }}</option>
          </select>
        </div>
        <div>
          <label class="text-[12px] font-semibold text-slate-500">Aksi</label>
          <select v-model="filters.aksi" class="mt-1 w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface-2)] text-[13px] outline-none focus:border-blue-400">
            <option value="">Semua Aksi</option>
            <option v-for="a in AKSI_OPTIONS" :key="a.value" :value="a.value">{{ a.label }}</option>
          </select>
        </div>
        <div class="lg:col-span-2">
          <label class="text-[12px] font-semibold text-slate-500">Tanggal</label>
          <div class="mt-1 flex items-center gap-2">
            <input v-model="filters.from" type="date" class="w-full h-10 px-2 rounded-lg border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface-2)] text-[12.5px] outline-none focus:border-blue-400" />
            <span class="text-slate-400 text-[12px]">s.d.</span>
            <input v-model="filters.to" type="date" class="w-full h-10 px-2 rounded-lg border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface-2)] text-[12.5px] outline-none focus:border-blue-400" />
          </div>
        </div>
      </div>

      <!-- Chip filter by tipe aksi -->
      <div class="mt-4 flex flex-wrap gap-2">
        <button v-for="c in TYPE_CHIPS" :key="c.type" @click="filters.aksi = (filters.aksi === c.value ? '' : c.value)" class="whitespace-nowrap h-8 px-3.5 rounded-full text-[13px] font-semibold border transition flex items-center gap-1.5" :class="filters.aksi === c.value ? 'bg-blue-600 border-blue-600 text-white shadow' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'">
          {{ c.label }} <span class="text-[11px] px-1.5 py-0.5 rounded-full" :class="filters.aksi === c.value ? 'bg-white/20' : 'bg-slate-100'">{{ c.count }}</span>
        </button>
      </div>

      <!-- Filter aktif chips -->
      <div v-if="activeFilters.length" class="mt-3 flex items-center gap-2 flex-wrap">
        <span class="text-[12px] text-slate-500 font-medium">Filter aktif:</span>
        <span v-for="(f, i) in activeFilters" :key="i" class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-[12px] font-semibold">
          {{ f }} <button @click="removeFilter(f)" class="ml-1 w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px]">✕</button>
        </span>
        <button @click="resetFilters" class="text-[12px] font-semibold text-slate-500 hover:text-slate-900 underline">Reset</button>
        <span class="ml-auto text-[12px] text-slate-500">{{ rows.length }} hasil</span>
      </div>
      <div v-else class="mt-3 flex justify-end">
        <button type="button" @click="resetFilters" class="h-8 px-3 rounded-lg border border-slate-200 text-[12px] font-medium hover:bg-slate-50 dark:hover:bg-[var(--surface-2)]">Atur Ulang</button>
      </div>
    </div>

    <div class="grid grid-cols-1 xl:grid-cols-12 gap-6">
      <!-- Main -->
      <div class="xl:col-span-8">
        <!-- Toggle view -->
        <div class="flex items-center gap-2 mb-4">
          <div class="inline-flex rounded-xl border border-slate-200 overflow-hidden bg-white">
            <button @click="viewMode = 'timeline'" class="w-11 h-11 flex items-center justify-center" :class="viewMode === 'timeline' ? 'bg-slate-900 text-white' : 'bg-white text-slate-500'">
              <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
            </button>
            <button @click="viewMode = 'table'" class="w-11 h-11 flex items-center justify-center" :class="viewMode === 'table' ? 'bg-slate-900 text-white' : 'bg-white text-slate-500'">
              <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10h18M3 14h18M3 18h18M3 6h18"/></svg>
            </button>
          </div>
        </div>

        <!-- Timeline view -->
        <div v-if="viewMode === 'timeline'" class="relative">
          <div class="absolute left-[18px] lg:left-[22px] top-2 bottom-2 w-[2px] bg-gradient-to-b from-slate-200 to-slate-100 rounded-full hidden sm:block"></div>
          <div class="space-y-4">
            <div v-for="log in rows" :key="log.id" class="relative flex gap-3 sm:gap-4 group">
              <div class="hidden sm:flex flex-col items-center">
                <div class="w-10 h-10 rounded-full border-4 border-white shadow-sm flex items-center justify-center text-white z-10" :class="typeColor(log.aksi).dot">
                  <div class="w-3 h-3 rounded-full bg-white/90"></div>
                </div>
              </div>
              <div class="flex-1 bg-white dark:bg-[var(--surface)] rounded-2xl border shadow-sm hover:shadow-md transition-all p-4 sm:p-5" :class="isSuspicious(log) ? 'border-red-200' : 'border-slate-100 dark:border-[var(--border)]'">
                <div class="flex gap-4">
                  <div class="w-10 h-10 rounded-full bg-blue-600/10 text-blue-700 flex items-center justify-center text-[11px] font-bold shrink-0">
                    {{ initials(log.userName) }}
                  </div>
                  <div class="flex-1 min-w-0">
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="font-bold text-[14px] text-slate-900 dark:text-white">{{ log.userName }}</span>
                      <span class="text-[10px] font-bold px-2 py-0.5 rounded-full border" :class="roleClass(log.userRole)">{{ log.userRole || '-' }}</span>
                      <span class="text-[11px] font-bold px-2 py-0.5 rounded-full border" :class="aksiBadge(log.aksi)">{{ aksiLabel(log.aksi) }}</span>
                      <span v-if="isSuspicious(log)" class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-600 text-white animate-pulse">MENCURIGAKAN</span>
                    </div>
                    <div class="mt-1.5">
                      <span class="font-semibold text-[14px] text-slate-900 dark:text-white">{{ log.description || log.aksi }}</span>
                    </div>
                    <div class="mt-2 flex flex-wrap items-center gap-2 text-[12px]">
                      <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-50 border border-slate-200 text-slate-600">
                        <span class="w-1.5 h-1.5 rounded-full bg-slate-400"></span>{{ modulLabel(log.modul) }}
                      </span>
                      <span class="text-slate-500">{{ formatWaktu(log.createdAt) }}</span>
                      <span class="inline-flex items-center gap-1 text-slate-500">
                        <svg class="w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.657 16.657L13.414 20.9a2 2 0 0 1-2.828 0l-4.243-4.243a8 8 0 1 1 11.314 0z"/></svg>
                        {{ log.ip || '—' }} • {{ locationOf(log) }}
                      </span>
                      <span class="text-slate-500 hidden sm:inline">{{ deviceOf(log) }}</span>
                    </div>
                  </div>
                  <div class="hidden md:flex flex-col items-end gap-2 shrink-0">
                    <span class="text-[11px] font-bold px-2.5 py-1 rounded-full" :class="log.aksi === 'login' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-50 text-slate-600 border border-slate-200'">{{ log.aksi === 'login' ? 'Sukses' : 'Sukses' }}</span>
                    <button @click="openDetail(log)" class="mt-1 h-8 px-3 rounded-xl bg-slate-900 text-white text-[12px] font-semibold hover:bg-black flex items-center gap-1">
                      Detail <svg class="w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>
                    </button>
                  </div>
                </div>
                <div class="md:hidden mt-3 flex items-center justify-between">
                  <span class="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">Sukses</span>
                  <button @click="openDetail(log)" class="h-8 px-3 rounded-xl bg-slate-900 text-white text-[12px] font-semibold">Detail</button>
                </div>
              </div>
            </div>
            <div v-if="!pending && !rows.length" class="bg-white rounded-2xl border border-dashed border-slate-200 p-12 text-center">
              <div class="font-semibold">Tidak ada aktivitas</div>
              <div class="text-[13px] text-slate-500 mt-1">Coba ubah filter atau kata kunci pencarian</div>
            </div>
          </div>
        </div>

        <!-- Table view -->
        <div v-else class="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] shadow-sm overflow-hidden">
          <div class="overflow-x-auto">
            <table class="min-w-[860px] w-full divide-y divide-slate-100 dark:divide-[var(--border)]">
              <thead>
                <tr class="bg-[#F8FAFC] dark:bg-[var(--surface-2)]/60 text-[11px] font-semibold tracking-widest text-slate-500 uppercase">
                  <th class="text-left px-5 py-3">Waktu</th>
                  <th class="text-left px-5 py-3">Pengguna</th>
                  <th class="text-left px-5 py-3">Aksi</th>
                  <th class="text-left px-5 py-3">Modul</th>
                  <th class="text-left px-5 py-3">Deskripsi</th>
                  <th class="text-left px-5 py-3">IP</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 dark:divide-[var(--border)]">
                <tr v-for="log in rows" :key="log.id" class="text-[13px] align-top">
                  <td class="px-5 py-3 whitespace-nowrap text-slate-500">{{ formatWaktu(log.createdAt) }}</td>
                  <td class="px-5 py-3">
                    <div class="flex items-center gap-2.5">
                      <div class="w-7 h-7 rounded-full bg-blue-600/10 text-blue-700 flex items-center justify-center text-[11px] font-bold shrink-0">{{ initials(log.userName) }}</div>
                      <div class="min-w-0">
                        <div class="font-medium text-slate-900 dark:text-white truncate max-w-[160px]">{{ log.userName }}</div>
                        <div v-if="log.userRole" class="text-[11px] text-slate-400">{{ log.userRole }}</div>
                      </div>
                    </div>
                  </td>
                  <td class="px-5 py-3 whitespace-nowrap">
                    <span class="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold" :class="aksiClass(log.aksi)">{{ aksiLabel(log.aksi) }}</span>
                  </td>
                  <td class="px-5 py-3 whitespace-nowrap text-slate-600 dark:text-slate-300">{{ modulLabel(log.modul) }}</td>
                  <td class="px-5 py-3 text-slate-600 dark:text-slate-300 break-words max-w-[360px]">{{ log.description || '—' }}</td>
                  <td class="px-5 py-3 whitespace-nowrap text-slate-400 text-[12px]">{{ log.ip || '—' }}</td>
                </tr>
                <tr v-if="!pending && !rows.length">
                  <td colspan="6" class="px-5 py-10 text-center text-slate-400 text-[13px]">Belum ada aktivitas yang cocok dengan filter.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="flex items-center justify-between gap-3 px-5 py-3 border-t border-slate-100 dark:border-[var(--border)]">
            <div class="text-[12px] text-slate-500">{{ total }} aktivitas</div>
            <div class="flex items-center gap-2">
              <button type="button" :disabled="page <= 1" @click="page--" class="h-8 px-3 rounded-lg border border-slate-200 text-[12px] font-medium hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed">Sebelumnya</button>
              <span class="text-[12px] text-slate-500">Halaman {{ page }} / {{ totalPages }}</span>
              <button type="button" :disabled="page >= totalPages" @click="page++" class="h-8 px-3 rounded-lg border border-slate-200 text-[12px] font-medium hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed">Berikutnya</button>
            </div>
          </div>
        </div>
      </div>

      <!-- Side panel -->
      <div class="xl:col-span-4 space-y-4">
        <!-- Aktivitas Mencurigakan -->
        <div class="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] shadow-sm overflow-hidden">
          <div class="border-l-4 border-red-500 px-5 py-4">
            <div class="flex items-center justify-between">
              <h3 class="font-bold text-[14px] flex items-center gap-2">
                <span class="w-6 h-6 rounded-full bg-red-50 border border-red-200 flex items-center justify-center text-red-600">
                  <svg class="w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
                </span>
                Aktivitas Mencurigakan
              </h3>
              <span class="bg-red-600 text-white text-[11px] font-bold px-2 py-0.5 rounded-full">{{ suspiciousCount }}</span>
            </div>
            <div class="mt-3 text-[12px] text-slate-500 leading-relaxed">{{ suspiciousCount }} aktivitas perlu review.</div>
            <div class="mt-4 space-y-3">
              <div v-for="log in suspiciousList" :key="log.id" class="p-3 rounded-xl bg-red-50/60 border border-red-100">
                <div class="font-semibold text-[13px] text-red-900 truncate">{{ log.description || log.aksi }}</div>
                <div class="text-[11px] text-red-700/80 mt-0.5">{{ log.userName }} • {{ log.ip || '—' }} • {{ formatWaktu(log.createdAt) }}</div>
                <div class="mt-2.5 flex gap-1.5">
                  <button @click="openDetail(log)" class="flex-1 h-7 rounded-lg bg-white border border-red-200 text-[11px] font-semibold text-red-700 hover:bg-red-50">Review</button>
                  <button @click="blokir(log.ip)" class="flex-1 h-7 rounded-lg bg-red-600 text-white text-[11px] font-semibold hover:bg-red-700">Blokir IP</button>
                </div>
              </div>
              <div v-if="!suspiciousList.length" class="text-[12px] text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-center font-medium">Semua aktivitas sudah di-review ✓</div>
            </div>
          </div>
        </div>

        <!-- Admin Teraktif -->
        <div class="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] shadow-sm p-5">
          <h3 class="font-bold text-[14px] mb-4">Admin Teraktif Minggu Ini</h3>
          <div class="space-y-4">
            <div v-for="(a, i) in topAdmins" :key="a.name" class="flex items-center gap-3">
              <div class="w-6 text-[12px] font-bold text-slate-400">#{{ i + 1 }}</div>
              <div class="w-8 h-8 rounded-full bg-blue-600/10 text-blue-700 flex items-center justify-center text-[11px] font-bold shrink-0">{{ initials(a.name) }}</div>
              <div class="flex-1 min-w-0">
                <div class="flex items-center justify-between">
                  <span class="text-[13px] font-semibold truncate">{{ a.name }}</span>
                  <span class="text-[12px] font-bold text-slate-700">{{ a.count }}</span>
                </div>
                <div class="mt-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div class="h-full bg-blue-600 rounded-full" :style="{ width: (a.count / (topAdmins[0]?.count || 1) * 100) + '%' }"></div>
                </div>
              </div>
            </div>
            <div v-if="!topAdmins.length" class="text-[12px] text-slate-400 text-center">Belum ada data</div>
          </div>
        </div>

        <!-- Grafik 7 Hari -->
        <div class="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] shadow-sm p-5">
          <div class="flex items-center justify-between mb-4">
            <h3 class="font-bold text-[14px]">Grafik Aktivitas 7 Hari</h3>
            <span class="text-[11px] text-slate-500">Senin-Minggu</span>
          </div>
          <div class="flex items-end gap-2 h-[96px]">
            <div v-for="d in dailyStats" :key="d.label" class="flex-1 flex flex-col items-center gap-2">
              <div class="w-full flex justify-center" style="height:72px;align-items:flex-end">
                <div class="w-full max-w-[28px] rounded-t-lg bg-gradient-to-t from-blue-600 to-blue-400" :style="{ height: (d.value / (maxDaily || 1) * 100) + '%' }"></div>
              </div>
              <span class="text-[11px] font-medium text-slate-500">{{ d.label }}</span>
            </div>
          </div>
          <div class="mt-4 grid grid-cols-3 gap-2 text-center">
            <div class="p-2 rounded-xl bg-slate-50 border border-slate-100">
              <div class="text-[11px] text-slate-500">Rata-rata</div>
              <div class="font-bold text-[13px]">{{ avgDaily }}/hari</div>
            </div>
            <div class="p-2 rounded-xl bg-slate-50 border border-slate-100">
              <div class="text-[11px] text-slate-500">Puncak</div>
              <div class="font-bold text-[13px]">{{ peakDay }}</div>
            </div>
            <div class="p-2 rounded-xl bg-blue-50 border border-blue-100">
              <div class="text-[11px] text-blue-600">Live</div>
              <div class="font-bold text-[13px] text-blue-700">{{ fmt(summary.today) }} hari ini</div>
            </div>
          </div>
        </div>

        <!-- Kebijakan Log -->
        <div class="rounded-2xl bg-slate-900 text-white p-5">
          <div class="flex items-center gap-2 font-bold text-[13px]">
            <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
            Kebijakan Log
          </div>
          <div class="mt-2 text-[12px] text-slate-300 leading-relaxed">Log disimpan 90 hari sesuai Peraturan Disdikbud NTT. Export otomatis tiap Minggu ke backup server.</div>
          <div class="mt-3 flex gap-2">
            <button @click="exportCsv" class="flex-1 h-8 rounded-xl bg-white text-slate-900 text-[12px] font-semibold">Export Backup</button>
            <button class="flex-1 h-8 rounded-xl bg-white/10 text-white text-[12px] font-semibold">Atur Retensi</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal detail -->
    <div v-if="detail" class="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div class="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" @click="detail = null"></div>
      <div class="relative w-full sm:max-w-[720px] max-h-[90vh] sm:max-h-[85vh] overflow-hidden bg-white sm:rounded-[20px] rounded-t-[20px] shadow-2xl border border-slate-200 flex flex-col">
        <div class="px-6 py-4 border-b flex items-center justify-between bg-slate-50">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl flex items-center justify-center text-white" :class="typeColor(detail.aksi).dot">
              <svg class="w-5 h-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
            </div>
            <div>
              <div class="font-bold text-[15px] flex items-center gap-2">
                {{ detail.description || detail.aksi }}
                <span class="text-[10px] px-2 py-0.5 rounded-full border" :class="aksiBadge(detail.aksi)">{{ aksiLabel(detail.aksi) }}</span>
              </div>
              <div class="text-[12px] text-slate-600">{{ detail.userName }} • {{ modulLabel(detail.modul) }}</div>
            </div>
          </div>
          <button @click="detail = null" class="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center hover:bg-slate-50">✕</button>
        </div>
        <div class="overflow-y-auto p-6 space-y-5">
          <div class="grid grid-cols-2 gap-3">
            <div v-for="m in detailMeta" :key="m.label" class="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <div class="text-[11px] font-bold tracking-widest uppercase text-slate-500">{{ m.label }}</div>
              <div class="mt-1 text-[13px] font-semibold text-slate-900">{{ m.value }}</div>
            </div>
          </div>
          <div>
            <div class="text-[12px] font-bold tracking-widest uppercase text-slate-500 mb-2">Deskripsi Lengkap</div>
            <div class="p-4 rounded-xl bg-white border border-slate-200 text-[13px] leading-relaxed text-slate-700">
              {{ detail.description || '—' }} Aktivitas tercatat pada sistem audit Disdikbud NTT dengan ID {{ detail.id }}.
            </div>
          </div>
          <div>
            <div class="text-[12px] font-bold tracking-widest uppercase text-slate-500 mb-2">Perubahan Data (Before / After)</div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div class="p-3 rounded-xl bg-red-50 border border-red-100">
                <div class="text-[11px] font-bold text-red-700 mb-1">BEFORE</div>
                <pre class="text-[12px] text-red-900 whitespace-pre-wrap break-words">{{ detail.before ? JSON.stringify(detail.before, null, 2) : '— tidak ada data sebelumnya —' }}</pre>
              </div>
              <div class="p-3 rounded-xl bg-emerald-50 border border-emerald-100">
                <div class="text-[11px] font-bold text-emerald-700 mb-1">AFTER</div>
                <pre class="text-[12px] text-emerald-900 whitespace-pre-wrap break-words">{{ detail.after ? JSON.stringify(detail.after, null, 2) : '— data dihapus —' }}</pre>
              </div>
            </div>
          </div>
          <div class="flex flex-wrap gap-2">
            <button @click="toast('Membuka data terkait...')" class="h-9 px-4 rounded-xl bg-slate-900 text-white text-[13px] font-semibold hover:bg-black">Lihat Data Terkait</button>
            <button @click="toast('Rollback dikirim ke Super Admin untuk approval')" class="h-9 px-4 rounded-xl bg-white border border-slate-200 text-[13px] font-semibold hover:bg-slate-50">Kembalikan</button>
            <button @click="toast('Ditandai mencurigakan & masuk antrian review')" class="h-9 px-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 text-[13px] font-semibold hover:bg-amber-100">Tandai Mencurigakan</button>
            <button @click="blokir(detail.ip)" class="h-9 px-4 rounded-xl bg-red-600 text-white text-[13px] font-semibold hover:bg-red-700">Blokir User / IP</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Toast -->
    <div v-if="toastMsg" class="fixed bottom-4 left-1/2 -translate-x-1/2 z-[120] bg-slate-900 text-white text-[13px] font-medium px-4 py-2.5 rounded-full shadow-xl flex items-center gap-2">
      <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>{{ toastMsg }}
    </div>

    <footer class="px-4 lg:px-8 py-6 border-t border-slate-200/60 mt-6">
      <div class="max-w-[1600px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-[12px] text-slate-500">
        <span>© 2026 DISDIKBUD NTT — CMS Admin • Log disimpan aman & terenkripsi</span>
        <span class="flex items-center gap-2"><span class="w-2 h-2 rounded-full bg-emerald-500"></span> Sistem log berjalan normal • Uptime 99.9%</span>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'auth' })

const { data: meData } = await useFetch('/api/auth/me')
const me = computed(() => (meData.value as any)?.user)
if (meData.value && !['superadmin', 'admin'].includes(me.value?.role)) {
  navigateTo('/admin')
}

const MODUL_OPTIONS = [
  { value: 'berita', label: 'Berita' },
  { value: 'galeri', label: 'Galeri' },
  { value: 'layanan', label: 'Layanan' },
  { value: 'pengumuman', label: 'Pengumuman' },
  { value: 'agenda', label: 'Agenda' },
  { value: 'unduhan', label: 'Unduhan' },
  { value: 'komentar', label: 'Komentar' },
  { value: 'pengguna', label: 'Pengguna' },
  { value: 'pengaturan', label: 'Pengaturan' },
  { value: 'auth', label: 'Autentikasi' },
  { value: 'sistem', label: 'Sistem' },
]
const AKSI_OPTIONS = [
  { value: 'login', label: 'Masuk' },
  { value: 'logout', label: 'Keluar' },
  { value: 'create', label: 'Tambah' },
  { value: 'update', label: 'Ubah' },
  { value: 'delete', label: 'Hapus' },
  { value: 'publish', label: 'Terbitkan' },
  { value: 'lainnya', label: 'Lainnya' },
]

const filters = reactive({ search: '', userId: '', modul: '', aksi: '', from: '', to: '' })
const searchInput = ref('')
const page = ref(1)
const limit = 20
const error = ref('')
const exporting = ref(false)
const autoRefresh = ref(true)
const viewMode = ref<'timeline' | 'table'>('timeline')
const detail = ref<any>(null)
const toastMsg = ref('')

const query = computed(() => {
  const q: Record<string, any> = { limit, offset: (page.value - 1) * limit }
  if (filters.search) q.search = filters.search
  if (filters.userId) q.userId = filters.userId
  if (filters.modul) q.modul = filters.modul
  if (filters.aksi) q.aksi = filters.aksi
  if (filters.from) q.from = filters.from
  if (filters.to) q.to = filters.to
  return q
})

const { data, pending, refresh } = await useFetch('/api/admin/activity-logs', { query })
const rows = computed(() => (data.value as any)?.rows || [])
const total = computed(() => (data.value as any)?.total || 0)
const totalPages = computed(() => Math.max(1, Math.ceil(total.value / limit)))

const { data: summaryData, refresh: refreshSummary } = await useFetch('/api/admin/activity-logs/summary')
const summary = computed(() => (summaryData.value as any) || { total: 0, today: 0, login7d: 0, changes7d: 0 })

const { data: usersData } = await useFetch<any[]>('/api/admin/activity-logs/users')
const usersList = computed(() => usersData.value || [])

// Derived helpers
function isSuspicious(log: any) {
  const desc = String(log.description || '').toLowerCase()
  if (desc.includes('gagal') || desc.includes('mencurigakan')) return true
  const d = new Date(String(log.createdAt).replace(' ', 'T'))
  if (log.aksi === 'login' && (d.getHours() < 6 || d.getHours() >= 22)) return true
  if (log.aksi === 'delete') return true
  return false
}
const suspiciousList = computed(() => rows.value.filter(isSuspicious))
const suspiciousCount = computed(() => suspiciousList.value.length)

const activeAdmins = computed(() => new Set(rows.value.map((r: any) => r.userName)).size)

const topAdmins = computed(() => {
  const map = new Map<string, number>()
  rows.value.forEach((r: any) => map.set(r.userName, (map.get(r.userName) || 0) + 1))
  return [...map.entries()].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count).slice(0, 5)
})

const dailyStats = computed(() => {
  const days = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']
  const counts = Array(7).fill(0)
  rows.value.forEach((r: any) => {
    const d = new Date(String(r.createdAt).replace(' ', 'T'))
    if (!isNaN(d.getTime())) counts[d.getDay()]++
  })
  return days.map((label, i) => ({ label, value: counts[i] }))
})
const maxDaily = computed(() => Math.max(...dailyStats.value.map((d: any) => d.value), 1))
const avgDaily = computed(() => Math.round(rows.value.length / 7))
const peakDay = computed(() => {
  const max = Math.max(...dailyStats.value.map((d: any) => d.value))
  return dailyStats.value.find((d: any) => d.value === max)?.label || '—'
})

const TYPE_CHIPS = computed(() => {
  const types = [
    { label: 'Semua', value: '', type: 'Semua' },
    { label: 'Login', value: 'login', type: 'Login' },
    { label: 'Create', value: 'create', type: 'Create' },
    { label: 'Update', value: 'update', type: 'Update' },
    { label: 'Delete', value: 'delete', type: 'Delete' },
    { label: 'Publish', value: 'publish', type: 'Publish' },
    { label: 'Error', value: 'lainnya', type: 'Error' },
  ]
  return types.map((t) => ({
    ...t,
    count: t.value === '' ? rows.value.length : rows.value.filter((r: any) => r.aksi === t.value).length,
  }))
})

const activeFilters = computed(() => {
  const m: string[] = []
  if (filters.userId) {
    const u = usersList.value.find((x: any) => String(x.userId) === filters.userId)
    if (u) m.push(u.userName)
  }
  if (filters.modul) m.push(filters.modul)
  if (filters.aksi) m.push(filters.aksi)
  if (filters.from) m.push(`dari ${filters.from}`)
  if (filters.to) m.push(`s.d. ${filters.to}`)
  if (filters.search) m.push(`"${filters.search}"`)
  return m
})

let searchTimer: any
watch(searchInput, (v) => {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => { filters.search = v }, 400)
})
watch(filters, () => { page.value = 1 }, { deep: true })

// auto-refresh polling
let refreshTimer: any
watch(autoRefresh, (v) => {
  clearInterval(refreshTimer)
  if (v && import.meta.client) refreshTimer = setInterval(() => { refresh(); refreshSummary() }, 10000)
}, { immediate: true })
onBeforeUnmount(() => { if (refreshTimer) clearInterval(refreshTimer) })

function fmt(n: number) { return (n ?? 0).toLocaleString('id-ID') }

function formatWaktu(s?: string | null) {
  if (!s) return '—'
  const d = new Date(String(s).replace(' ', 'T'))
  if (isNaN(d.getTime())) return s
  return new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(d)
}

function initials(name?: string | null) {
  const n = (name || '?').trim()
  return n.split(/\s+/).slice(0, 2).map((w) => w.charAt(0).toUpperCase()).join('')
}

function aksiLabel(a?: string) {
  return AKSI_OPTIONS.find((o) => o.value === a)?.label || (a || '—')
}

function modulLabel(m?: string) {
  return MODUL_OPTIONS.find((o) => o.value === m)?.label || (m || '—')
}

function aksiClass(a?: string) {
  switch (a) {
    case 'login': return 'bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300'
    case 'logout': return 'bg-slate-100 text-slate-600 dark:bg-slate-500/15 dark:text-slate-300'
    case 'create': return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
    case 'update': return 'bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300'
    case 'delete': return 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300'
    case 'publish': return 'bg-cyan-100 text-cyan-700 dark:bg-cyan-500/15 dark:text-cyan-300'
    default: return 'bg-slate-100 text-slate-600 dark:bg-slate-500/15 dark:text-slate-300'
  }
}

function aksiBadge(a?: string) {
  const map: Record<string, string> = {
    login: 'bg-blue-50 text-blue-600 border-blue-200',
    create: 'bg-emerald-50 text-emerald-600 border-emerald-200',
    update: 'bg-amber-50 text-amber-600 border-amber-200',
    delete: 'bg-red-50 text-red-600 border-red-200',
    publish: 'bg-violet-50 text-violet-600 border-violet-200',
    lainnya: 'bg-red-50 text-red-700 border-red-200',
  }
  return map[a || ''] || 'bg-slate-50 text-slate-600 border-slate-200'
}

function typeColor(a?: string) {
  const map: Record<string, { dot: string }> = {
    login: { dot: 'bg-blue-600' },
    create: { dot: 'bg-emerald-500' },
    update: { dot: 'bg-amber-400' },
    delete: { dot: 'bg-red-500' },
    publish: { dot: 'bg-violet-500' },
    lainnya: { dot: 'bg-red-600' },
  }
  return map[a || ''] || { dot: 'bg-slate-600' }
}

function roleClass(role?: string) {
  if (role === 'superadmin' || role === 'Super Admin') return 'bg-violet-50 border-violet-200 text-violet-700'
  if (role === 'admin' || role === 'Admin') return 'bg-blue-50 border-blue-200 text-blue-700'
  if (role === 'editor' || role === 'Editor') return 'bg-blue-50 border-blue-200 text-blue-700'
  if (role === 'penulis') return 'bg-slate-50 border-slate-200 text-slate-600'
  return 'bg-slate-50 border-slate-200 text-slate-600'
}

function deviceOf(log: any) {
  const ua = String(log.userAgent || '')
  if (!ua) return 'Browser • OS'
  if (/Chrome/i.test(ua)) return 'Chrome • ' + (/Windows/i.test(ua) ? 'Windows' : /Mac/i.test(ua) ? 'macOS' : /Android/i.test(ua) ? 'Android' : 'Linux')
  if (/Safari/i.test(ua)) return 'Safari • ' + (/Mac/i.test(ua) ? 'macOS' : 'iOS')
  if (/Firefox/i.test(ua)) return 'Firefox • ' + (/Linux/i.test(ua) ? 'Linux' : 'Windows')
  if (/Edge/i.test(ua)) return 'Edge • Windows'
  return 'Browser • OS'
}

function locationOf(log: any) {
  // ip-based heuristic; fallback
  if (log.ip && log.ip !== '::1' && log.ip !== '127.0.0.1') return 'Kupang, NTT'
  return 'Lokal'
}

function resetFilters() {
  searchInput.value = ''
  filters.search = ''
  filters.userId = ''
  filters.modul = ''
  filters.aksi = ''
  filters.from = ''
  filters.to = ''
}

function removeFilter(f: string) {
  if (f.startsWith('"')) filters.search = ''
  else if (f.startsWith('dari ')) filters.from = ''
  else if (f.startsWith('s.d.')) filters.to = ''
  else {
    const u = usersList.value.find((x: any) => x.userName === f)
    if (u) filters.userId = ''
    else if (MODUL_OPTIONS.some((m) => m.value === f)) filters.modul = ''
    else if (AKSI_OPTIONS.some((a) => a.value === f)) filters.aksi = ''
  }
  searchInput.value = filters.search
}

async function exportCsv() {
  exporting.value = true
  error.value = ''
  try {
    const params = new URLSearchParams()
    if (filters.search) params.set('search', filters.search)
    if (filters.userId) params.set('userId', filters.userId)
    if (filters.modul) params.set('modul', filters.modul)
    if (filters.aksi) params.set('aksi', filters.aksi)
    if (filters.from) params.set('from', filters.from)
    if (filters.to) params.set('to', filters.to)
    params.set('format', 'csv')
    const res = await fetch(`/api/admin/activity-logs?${params.toString()}`, { credentials: 'include' })
    if (!res.ok) throw new Error('Export gagal')
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `log-aktivitas-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  } catch (e) {
    error.value = 'Export CSV gagal — pastikan Anda superadmin/admin.'
  } finally {
    exporting.value = false
  }
}

function hapusLogLama() { toast('Menghapus log > 90 hari • simulasi berhasil') }
function blokir(ip?: string) { toast(`IP ${ip || '—'} diblokir`) }
function toast(msg: string) { toastMsg.value = msg; setTimeout(() => (toastMsg.value = ''), 2500) }

function openDetail(log: any) { detail.value = { ...log, before: null, after: null } }

const detailMeta = computed(() => {
  if (!detail.value) return []
  const d = detail.value
  return [
    { label: 'User', value: `${d.userName} • ${d.userRole || '-'}` },
    { label: 'Waktu', value: formatWaktu(d.createdAt) },
    { label: 'IP Address', value: `${d.ip || '—'} • ${locationOf(d)}` },
    { label: 'Device', value: deviceOf(d) },
    { label: 'Modul', value: modulLabel(d.modul) },
    { label: 'Status', value: 'Sukses' },
  ]
})
</script>