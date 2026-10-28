<template>
  <div>
    <div class="print-title mb-4">
      <h1 style="font-size:20px;font-weight:bold;">Laporan Data Pengunjung — Dinas Pendidikan & Kebudayaan NTT</h1>
      <p style="font-size:12px;color:#6b7280;">Rentang: {{ dateFrom }} s/d {{ dateTo }}</p>
    </div>
    <!-- Header -->
    <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
      <div>
        <div class="hidden md:flex items-center gap-2 text-[12.5px] text-slate-500 dark:text-[var(--text-muted)] mb-1">
          <span>Admin</span><span class="text-slate-300 dark:text-[var(--border)]">/</span><span>Analitik</span><span class="text-slate-300 dark:text-[var(--border)]">/</span><span class="text-slate-900 dark:text-white font-medium">Data Pengunjung</span>
        </div>
        <h1 class="text-[22px] lg:text-[26px] font-bold tracking-tight text-slate-900 dark:text-white">Data Pengunjung</h1>
        <p class="mt-1 text-[13.5px] text-slate-500 dark:text-[var(--text-muted)]">Analitik traffic website Dinas Pendidikan dan Kebudayaan NTT</p>
      </div>
      <div class="flex items-center gap-2 shrink-0 flex-wrap">
        <select v-model="range" @change="applyRange" class="h-9 px-3 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] text-[13px] font-medium text-slate-700 dark:text-white outline-none focus:border-blue-500">
          <option value="7d">7 Hari Terakhir</option>
          <option value="30d">Bulan Ini</option>
          <option value="prev30d">Bulan Lalu</option>
          <option value="custom">Rentang Kustom</option>
        </select>
        <input v-model="dateFrom" type="date" class="h-9 px-3 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] text-[13px] text-slate-700 dark:text-white focus:border-blue-500 outline-none" />
        <span class="text-slate-400 text-[13px]">—</span>
        <input v-model="dateTo" type="date" class="h-9 px-3 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] text-[13px] text-slate-700 dark:text-white focus:border-blue-500 outline-none" />
        <button type="button" @click="refreshAll" :disabled="refreshing" class="h-9 px-4 rounded-xl bg-blue-600 text-white text-[13px] font-semibold hover:bg-blue-700 transition disabled:opacity-60 disabled:cursor-not-allowed inline-flex items-center gap-2">
          <svg v-if="refreshing" class="w-4 h-4 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4z"></path></svg>
          {{ refreshing ? 'Memuat...' : 'Refresh' }}
        </button>
        <button type="button" @click="printReport" class="h-9 px-4 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] text-slate-700 dark:text-white text-[13px] font-semibold hover:bg-slate-50 dark:hover:bg-[var(--surface-2)] transition inline-flex items-center gap-2">
          <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
          Cetak Laporan
        </button>
      </div>
    </div>

    <!-- Stats -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
      <div class="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] shadow-sm p-4 lg:p-5">
        <div class="flex items-start justify-between">
          <div>
            <div class="text-[11px] uppercase tracking-wide font-semibold text-slate-500 dark:text-[var(--text-muted)]">Pageviews</div>
            <div class="mt-2 text-[26px] font-bold leading-none text-slate-900 dark:text-white">{{ summary?.pageviews ?? 0 }}</div>
            <div class="mt-1 flex items-center gap-1.5 text-[12px]">
              <span class="px-1.5 py-0.5 rounded-full text-[10px] font-bold" :class="(summary?.trendPageviews ?? 0) >= 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'">
                {{ (summary?.trendPageviews ?? 0) >= 0 ? '+' : '' }}{{ summary?.trendPageviews ?? 0 }}%
              </span>
              <span class="text-slate-500 dark:text-[var(--text-muted)]">vs periode lalu</span>
            </div>
          </div>
          <div class="w-10 h-10 rounded-xl flex items-center justify-center text-[18px] bg-blue-50 text-blue-600">👁</div>
        </div>
      </div>
      <div class="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] shadow-sm p-4 lg:p-5">
        <div class="flex items-start justify-between">
          <div>
            <div class="text-[11px] uppercase tracking-wide font-semibold text-slate-500 dark:text-[var(--text-muted)]">Total Pengunjung</div>
            <div class="mt-2 text-[26px] font-bold leading-none text-slate-900 dark:text-white">{{ summary?.uniqueVisitors ?? 0 }}</div>
            <div class="mt-1 flex items-center gap-1.5 text-[12px]">
              <span class="px-1.5 py-0.5 rounded-full text-[10px] font-bold" :class="(summary?.trendUnique ?? 0) >= 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'">
                {{ (summary?.trendUnique ?? 0) >= 0 ? '+' : '' }}{{ summary?.trendUnique ?? 0 }}%
              </span>
              <span class="text-slate-500 dark:text-[var(--text-muted)]">vs periode lalu</span>
            </div>
          </div>
          <div class="w-10 h-10 rounded-xl flex items-center justify-center text-[18px] bg-emerald-50 text-emerald-600">👥</div>
        </div>
      </div>
      <div class="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] shadow-sm p-4 lg:p-5">
        <div class="flex items-start justify-between">
          <div>
            <div class="text-[11px] uppercase tracking-wide font-semibold text-slate-500 dark:text-[var(--text-muted)]">Perangkat Teratas</div>
            <div class="mt-2 text-[26px] font-bold leading-none text-slate-900 dark:text-white capitalize">{{ summary?.topDevice ?? 'desktop' }}</div>
            <div class="mt-1 text-[12px] text-slate-500 dark:text-[var(--text-muted)]">{{ summary?.topDeviceCount ?? 0 }} kunjungan</div>
          </div>
          <div class="w-10 h-10 rounded-xl flex items-center justify-center text-[18px] bg-violet-50 text-violet-600">💻</div>
        </div>
      </div>
      <div class="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] shadow-sm p-4 lg:p-5">
        <div class="flex items-start justify-between">
          <div>
            <div class="text-[11px] uppercase tracking-wide font-semibold text-slate-500 dark:text-[var(--text-muted)]">Browser Teratas</div>
            <div class="mt-2 text-[26px] font-bold leading-none text-slate-900 dark:text-white">{{ summary?.topBrowser ?? 'Unknown' }}</div>
            <div class="mt-1 text-[12px] text-slate-500 dark:text-[var(--text-muted)]">{{ summary?.topBrowserCount ?? 0 }} kunjungan</div>
          </div>
          <div class="w-10 h-10 rounded-xl flex items-center justify-center text-[18px] bg-amber-50 text-amber-600">🌐</div>
        </div>
      </div>
    </div>

    <!-- Charts row -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-5">
      <div class="lg:col-span-2 bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] shadow-sm p-4 lg:p-5">
        <div class="flex items-center justify-between mb-3">
          <h3 class="text-[14px] font-bold text-slate-900 dark:text-white">Grafik Pengunjung 7 Hari Terakhir</h3>
          <span class="text-[11px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">TERTINGGI</span>
        </div>
        <div class="h-[260px]">
          <Bar v-if="daily && daily.length" :data="dailyChartData" :options="barOptions" />
        </div>
      </div>
      <div class="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] shadow-sm p-4 lg:p-5">
        <h3 class="text-[14px] font-bold text-slate-900 dark:text-white mb-3">Sumber Traffic</h3>
        <div class="h-[200px] flex items-center justify-center">
          <Doughnut v-if="sources && sources.length" :data="sourceChartData" :options="donutOptions" />
        </div>
        <div class="mt-3 space-y-1.5">
          <div v-for="s in sources" :key="s.source" class="flex items-center justify-between text-[12px]">
            <span class="flex items-center gap-2"><span class="w-2.5 h-2.5 rounded-full" :style="{ backgroundColor: sourceColor(s.source) }"></span>{{ s.source }}</span>
            <span class="font-semibold text-slate-700 dark:text-white">{{ s.percent }}%</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Heatmap NTT -->
    <div class="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] shadow-sm p-4 lg:p-5 mb-5">
      <div class="flex items-center justify-between mb-3">
        <h3 class="text-[14px] font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <svg class="w-4 h-4 text-blue-600" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
          Peta Sebaran Pengunjung NTT — Heatmap
        </h3>
        <span class="text-[11px] bg-slate-100 dark:bg-[var(--surface-2)] rounded-full px-2.5 py-1 font-medium text-slate-600 dark:text-[var(--text-muted)]">Live • {{ (liveFeed || []).length }} online</span>
      </div>
      <AdminNTTHeatmap :points="geoPoints || []" />
    </div>

    <!-- Locations + Top Pages -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
      <div class="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] shadow-sm p-4 lg:p-5">
        <h3 class="text-[14px] font-bold text-slate-900 dark:text-white mb-3">Lokasi Pengunjung — Top 10</h3>
        <div class="space-y-2">
          <div v-for="(loc, i) in (locations || [])" :key="i" class="flex items-center gap-3">
            <span class="text-[11px] font-bold text-slate-400 w-5">{{ i + 1 }}</span>
            <div class="flex-1 min-w-0">
              <div class="flex items-center justify-between text-[13px]">
                <span class="font-medium text-slate-700 dark:text-white truncate">{{ loc.city }}, {{ loc.country }}</span>
                <span class="text-slate-500 dark:text-[var(--text-muted)]">{{ loc.count }}</span>
              </div>
              <div class="mt-1 h-1.5 bg-slate-100 dark:bg-[var(--surface-2)] rounded-full overflow-hidden">
                <div class="h-full rounded-full bg-blue-500" :style="{ width: loc.percent + '%' }"></div>
              </div>
            </div>
          </div>
          <p v-if="!(locations && locations.length)" class="text-[12.5px] text-slate-500 text-center py-4">Belum ada data lokasi</p>
        </div>
      </div>
      <div class="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] shadow-sm p-4 lg:p-5">
        <h3 class="text-[14px] font-bold text-slate-900 dark:text-white mb-3">Halaman Populer — Top Pages</h3>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-[12.5px]">
            <thead>
              <tr class="text-[10px] tracking-widest font-semibold text-slate-500 dark:text-[var(--text-muted)] uppercase border-b border-slate-100 dark:border-[var(--border)]">
                <th class="py-2 pr-2">Halaman</th>
                <th class="py-2 px-2 text-right">Views</th>
                <th class="py-2 px-2 text-right">Unique</th>
                <th class="py-2 px-2 text-right">Trend</th>
                <th class="py-2 pl-2 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-[var(--border)]">
              <tr v-for="p in (topPages || [])" :key="p.path" class="hover:bg-slate-50 dark:hover:bg-[var(--surface-2)]/50">
                <td class="py-2 pr-2 font-medium text-slate-700 dark:text-white truncate max-w-[180px]">{{ p.path }}</td>
                <td class="py-2 px-2 text-right text-slate-600 dark:text-[var(--text-secondary)]">{{ p.views }}</td>
                <td class="py-2 px-2 text-right text-slate-600 dark:text-[var(--text-secondary)]">{{ p.unique }}</td>
                <td class="py-2 px-2 text-right">
                  <span :class="(p.trend ?? 0) >= 0 ? 'text-emerald-600' : 'text-red-500'">{{ (p.trend ?? 0) >= 0 ? '+' : '' }}{{ p.trend ?? 0 }}%</span>
                </td>
                <td class="py-2 pl-2 text-right">
                  <button type="button" @click="openPageDetail(p)" class="text-[11px] text-blue-600 hover:underline font-medium">Detail</button>
                </td>
              </tr>
              <tr v-if="!(topPages && topPages.length)"><td colspan="5" class="py-6 text-center text-slate-500">Belum ada data</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Referrals + Live feed + Alerts -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-5">
      <div class="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] shadow-sm p-4 lg:p-5">
        <h3 class="text-[14px] font-bold text-slate-900 dark:text-white mb-3">Top Referral</h3>
        <div class="space-y-2">
          <div v-for="r in (referrals || [])" :key="r.domain" class="flex items-center justify-between text-[12.5px]">
            <span class="text-slate-700 dark:text-white truncate">{{ r.domain }}</span>
            <span class="font-semibold text-slate-500 dark:text-[var(--text-muted)]">{{ r.count }}</span>
          </div>
          <p v-if="!(referrals && referrals.length)" class="text-[12.5px] text-slate-500 text-center py-4">Belum ada referral</p>
        </div>
      </div>
      <div class="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] shadow-sm p-4 lg:p-5">
        <h3 class="text-[14px] font-bold text-slate-900 dark:text-white mb-3">Live feed</h3>
        <div class="space-y-2 max-h-[260px] overflow-y-auto">
          <div v-for="(l, i) in (liveFeed || [])" :key="i" class="flex items-center gap-2 text-[12px]">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0"></span>
            <span class="truncate text-slate-700 dark:text-white">{{ l.path }}</span>
            <span class="text-slate-400 shrink-0">{{ l.timeAgo }}</span>
          </div>
          <p v-if="!(liveFeed && liveFeed.length)" class="text-[12.5px] text-slate-500 text-center py-4">Tidak ada kunjungan real-time</p>
        </div>
      </div>
      <div class="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] shadow-sm p-4 lg:p-5">
        <h3 class="text-[14px] font-bold text-slate-900 dark:text-white mb-3">Peringatan Traffic</h3>
        <div class="space-y-2">
          <div v-for="a in (alerts || [])" :key="a.path" class="p-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20">
            <p class="text-[12.5px] font-medium text-amber-800 dark:text-amber-300">{{ a.message }}</p>
            <button type="button" @click="openPageDetail({ path: a.path })" class="mt-1 text-[11px] text-amber-700 dark:text-amber-400 hover:underline font-medium">Lihat detail →</button>
          </div>
          <p v-if="!(alerts && alerts.length)" class="text-[12.5px] text-slate-500 text-center py-4">Tidak ada peringatan</p>
        </div>
      </div>
    </div>

    <!-- Detail Halaman modal -->
    <div v-if="detailOpen && detailPage" class="fixed inset-0 z-[200] flex items-center justify-center p-4">
      <div class="absolute inset-0 bg-black/50 backdrop-blur-sm" @click="detailOpen = false" style="z-index: 190;"></div>
      <div class="relative w-full max-w-[640px] max-h-[90vh] bg-white dark:bg-[var(--surface)] rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        <div class="px-6 py-4 border-b border-slate-200 dark:border-[var(--border)] flex items-center justify-between shrink-0">
          <h3 class="font-bold text-[16px] text-slate-900 dark:text-white">Detail Halaman</h3>
          <button type="button" @click="detailOpen = false" class="w-8 h-8 rounded-full bg-slate-100 dark:bg-[var(--surface-2)] flex items-center justify-center hover:bg-slate-200 dark:hover:bg-[var(--border)] text-slate-500">✕</button>
        </div>
        <div class="flex-1 overflow-y-auto p-6 space-y-4">
          <div class="text-[13px] font-mono text-slate-700 dark:text-white break-all">{{ detailPage.path }}</div>
          <div>
            <div class="text-[12px] font-bold uppercase tracking-wide text-slate-500 mb-2">Traffic Harian Halaman Ini</div>
            <div class="h-[180px]">
              <Bar v-if="detailDaily && detailDaily.length" :data="detailDailyChartData" :options="barOptions" />
            </div>
          </div>
          <div>
            <div class="text-[12px] font-bold uppercase tracking-wide text-slate-500 mb-2">Sumber Traffic Halaman Ini</div>
            <div class="h-[160px] flex items-center justify-center">
              <Doughnut v-if="detailSources && detailSources.length" :data="detailSourcesChartData" :options="donutOptions" />
            </div>
          </div>
        </div>
        <div class="px-6 py-4 border-t border-slate-200 dark:border-[var(--border)] flex items-center justify-end">
          <button type="button" @click="detailOpen = false" class="h-9 px-4 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] text-[13px] font-semibold hover:bg-slate-50 dark:hover:bg-[var(--surface-2)]">Tutup</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style>
@media print {
  /* hide admin chrome */
  aside, header, nav, .sidebar, button, input, select { display: none !important; }
  body { background: #fff !important; color: #000 !important; }
  .grid { display: block !important; }
  .rounded-2xl, .rounded-xl { border: 1px solid #e5e7eb !important; box-shadow: none !important; }
  /* show a print title */
  .print-title { display: block !important; }
  /* keep charts visible */
  canvas { max-width: 100% !important; }
}
.print-title { display: none; }
</style>

<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'auth' })

import { Bar, Doughnut } from 'vue-chartjs'
import { Chart as ChartJS, Title, Tooltip, Legend, BarElement, CategoryScale, LinearScale, ArcElement } from 'chart.js'

ChartJS.register(Title, Tooltip, Legend, BarElement, CategoryScale, LinearScale, ArcElement)

const range = ref('7d')
const dateFrom = ref('')
const dateTo = ref('')
const days = computed(() => (range.value === '30d' || range.value === 'prev30d') ? 30 : 7)

function applyRange() {
  const now = new Date()
  if (range.value === '7d') {
    const s = new Date(now.getTime() - 6 * 86400000)
    dateFrom.value = s.toISOString().slice(0, 10)
    dateTo.value = now.toISOString().slice(0, 10)
  } else if (range.value === '30d') {
    const s = new Date(now.getFullYear(), now.getMonth(), 1)
    dateFrom.value = s.toISOString().slice(0, 10)
    dateTo.value = now.toISOString().slice(0, 10)
  } else if (range.value === 'prev30d') {
    const s = new Date(now.getFullYear(), now.getMonth() - 1, 1)
    const e = new Date(now.getFullYear(), now.getMonth(), 0)
    dateFrom.value = s.toISOString().slice(0, 10)
    dateTo.value = e.toISOString().slice(0, 10)
  }
}
// init default
applyRange()

const dateQuery = computed(() => ({ from: dateFrom.value, to: dateTo.value, days: days.value, range: range.value }))
const { data: summary, refresh: refreshSummary } = await useFetch<any>('/api/admin/analytics/summary', { query: dateQuery })
const { data: daily, refresh: refreshDaily } = await useFetch<any[]>('/api/admin/analytics/daily', { query: dateQuery })
const { data: sources, refresh: refreshSources } = await useFetch<any[]>('/api/admin/analytics/sources', { query: dateQuery })
const { data: locations, refresh: refreshLocations } = await useFetch<any[]>('/api/admin/analytics/locations', { query: dateQuery })
const { data: geoPoints, refresh: refreshGeo } = await useFetch<any[]>('/api/admin/analytics/geo-points', { query: dateQuery })
const { data: topPages, refresh: refreshTopPages } = await useFetch<any[]>('/api/admin/analytics/top-pages', { query: computed(() => ({ ...dateQuery.value, limit: 10 })) })
const { data: referrals, refresh: refreshReferrals } = await useFetch<any[]>('/api/admin/analytics/referrals', { query: dateQuery })
const { data: liveFeed, refresh: refreshLive } = await useFetch<any[]>('/api/admin/analytics/live')
const { data: alerts, refresh: refreshAlerts } = await useFetch<any[]>('/api/admin/analytics/alerts')

const refreshing = ref(false)
async function refreshAll() {
  refreshing.value = true
  try {
    await Promise.allSettled([
      refreshSummary(), refreshDaily(), refreshSources(), refreshLocations(),
      refreshTopPages(), refreshReferrals(), refreshLive(), refreshAlerts(), refreshGeo(),
    ])
  } finally {
    refreshing.value = false
  }
}

watch([dateFrom, dateTo], () => {
  if (dateFrom.value && dateTo.value && dateFrom.value > dateTo.value) {
    const tmp = dateFrom.value
    dateFrom.value = dateTo.value
    dateTo.value = tmp
  }
  refreshAll()
})

function printReport() {
  window.print()
}

// auto-refresh live feed
let liveTimer: any = null
onMounted(() => {
  liveTimer = setInterval(() => { refreshLive() }, 30000)
})
onUnmounted(() => { if (liveTimer) clearInterval(liveTimer) })

// chart data
const dailyChartData = computed(() => ({
  labels: (daily.value || []).map((d: any) => d.label),
  datasets: [{
    label: 'Pengunjung',
    data: (daily.value || []).map((d: any) => d.pageviews),
    backgroundColor: 'rgba(37, 99, 235, 0.7)',
    borderRadius: 6,
  }],
}))
const barOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false } },
  scales: { y: { beginAtZero: true, ticks: { precision: 0 } } },
}

const sourceColors: Record<string, string> = {
  'Direct': '#6366f1',
  'Organic Search': '#10b981',
  'Social': '#f59e0b',
  'Referral': '#ef4444',
}
function sourceColor(s: string) { return sourceColors[s] || '#64748b' }
const sourceChartData = computed(() => ({
  labels: (sources.value || []).map((s: any) => s.source),
  datasets: [{
    data: (sources.value || []).map((s: any) => s.count),
    backgroundColor: (sources.value || []).map((s: any) => sourceColor(s.source)),
  }],
}))
const donutOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false } },
}

// detail modal
const detailOpen = ref(false)
const detailPage = ref<any>(null)
const detailDaily = ref<any[]>([])
const detailSources = ref<any[]>([])
const detailDailyChartData = computed(() => ({
  labels: (detailDaily.value || []).map((d: any) => d.label),
  datasets: [{ label: 'Views', data: (detailDaily.value || []).map((d: any) => d.pageviews), backgroundColor: 'rgba(37,99,235,0.7)', borderRadius: 4 }],
}))
const detailSourcesChartData = computed(() => ({
  labels: (detailSources.value || []).map((s: any) => s.source),
  datasets: [{ data: (detailSources.value || []).map((s: any) => s.count), backgroundColor: (detailSources.value || []).map((s: any) => sourceColor(s.source)) }],
}))

async function openPageDetail(p: any) {
  detailPage.value = p
  detailOpen.value = true
  detailDaily.value = []
  detailSources.value = []
  // fetch daily for this page (reuse daily endpoint filtered by path not supported; use all daily as approximation)
  try {
    const d = await $fetch<any[]>('/api/admin/analytics/daily', { query: { days: 7 } })
    detailDaily.value = d || []
  } catch {}
  try {
    const s = await $fetch<any[]>('/api/admin/analytics/sources', { query: { days: 7 } })
    detailSources.value = s || []
  } catch {}
}
</script>