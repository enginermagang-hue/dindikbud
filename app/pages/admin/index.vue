<template>
  <div>
    <!-- Breadcrumb -->
    <div class="flex items-center gap-2 text-[12.5px] mb-4">
      <span class="text-[var(--text-muted)]">Home</span>
      <svg class="w-3.5 h-3.5 text-[var(--text-muted)]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6" /></svg>
      <span class="text-[var(--text-muted)]">Dashboard</span>
      <svg class="w-3.5 h-3.5 text-[var(--text-muted)]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6" /></svg>
      <span class="font-medium text-[var(--text)]">Overview</span>
    </div>

    <!-- Header -->
    <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6 min-w-0">
      <div class="min-w-0">
        <h1 class="text-[22px] lg:text-[26px] font-bold tracking-tight leading-tight">Dashboard Overview</h1>
        <p class="text-[13.5px] text-[var(--text-secondary)] mt-1.5">Selamat datang. Berikut ringkasan aktivitas konten Dindikbud hari ini.</p>
      </div>
      <div class="flex flex-wrap items-center gap-2 shrink-0">
        <button type="button" class="h-9 px-3.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-[13px] font-medium flex items-center gap-2 hover:bg-[var(--surface-2)] shadow-sm shrink-0">
          30 hari terakhir
          <svg class="w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6" /></svg>
        </button>
        <NuxtLink to="/admin/berita" class="h-9 px-4 rounded-xl bg-blue-600 text-white text-[13px] font-semibold flex items-center gap-1.5 hover:bg-blue-700 shadow-[0_4px_12px_-4px_rgba(37,99,235,0.5)] shrink-0">
          + Tambah Berita
        </NuxtLink>
      </div>
    </div>

    <!-- KPI cards -->
    <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
      <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-5 shadow-sm hover:shadow-md transition-shadow">
        <div class="flex items-start justify-between">
          <div class="w-10 h-10 rounded-xl flex items-center justify-center bg-blue-50 text-blue-600 dark:bg-blue-500/15">
            <svg class="w-5 h-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/><path d="M18 14h-8"/><path d="M15 18h-5"/><path d="M10 6h8v4h-8V6Z"/></svg>
          </div>
          <span class="inline-flex items-center gap-1 text-[11.5px] font-semibold px-2 py-1 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400">↗ +12%</span>
        </div>
        <div class="mt-4">
          <div class="text-[13px] font-medium text-[var(--text-secondary)]">Total Berita</div>
          <div class="text-[24px] font-bold tracking-tight mt-1">{{ data?.counts?.beritaTotal ?? 0 }}</div>
          <div class="text-[12px] text-[var(--text-muted)] mt-1">{{ data?.counts?.beritaPublished ?? 0 }} published · {{ data?.counts?.beritaDraft ?? 0 }} draft</div>
        </div>
      </div>
      <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-5 shadow-sm hover:shadow-md transition-shadow">
        <div class="flex items-start justify-between">
          <div class="w-10 h-10 rounded-xl flex items-center justify-center bg-violet-50 text-violet-600 dark:bg-violet-500/15">
            <svg class="w-5 h-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
          </div>
          <span class="inline-flex items-center gap-1 text-[11.5px] font-semibold px-2 py-1 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400">↗ +23.5%</span>
        </div>
        <div class="mt-4">
          <div class="text-[13px] font-medium text-[var(--text-secondary)]">Agenda Bulan Ini</div>
          <div class="text-[24px] font-bold tracking-tight mt-1">{{ data?.counts?.agendaMonth ?? 0 }}</div>
          <div class="text-[12px] text-[var(--text-muted)] mt-1">kegiatan</div>
        </div>
      </div>
      <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-5 shadow-sm hover:shadow-md transition-shadow">
        <div class="flex items-start justify-between">
          <div class="w-10 h-10 rounded-xl flex items-center justify-center bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15">
            <svg class="w-5 h-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
          </div>
          <span class="inline-flex items-center gap-1 text-[11.5px] font-semibold px-2 py-1 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400">↗ +18%</span>
        </div>
        <div class="mt-4">
          <div class="text-[13px] font-medium text-[var(--text-secondary)]">Pengunjung</div>
          <div class="text-[24px] font-bold tracking-tight mt-1">{{ data?.counts?.visitorsWeek ?? 0 }}</div>
          <div class="text-[12px] text-[var(--text-muted)] mt-1">minggu ini</div>
        </div>
      </div>
      <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-5 shadow-sm hover:shadow-md transition-shadow">
        <div class="flex items-start justify-between">
          <div class="w-10 h-10 rounded-xl flex items-center justify-center bg-amber-50 text-amber-600 dark:bg-amber-500/15">
            <svg class="w-5 h-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
          </div>
          <span class="inline-flex items-center gap-1 text-[11.5px] font-semibold px-2 py-1 rounded-full bg-slate-100 text-slate-600 dark:bg-slate-500/15 dark:text-slate-400">1.2GB total</span>
        </div>
        <div class="mt-4">
          <div class="text-[13px] font-medium text-[var(--text-secondary)]">Dokumen</div>
          <div class="text-[24px] font-bold tracking-tight mt-1">{{ data?.counts?.dokumenTotal ?? 0 }}</div>
          <div class="text-[12px] text-[var(--text-muted)] mt-1">file</div>
        </div>
      </div>
    </div>

    <!-- Row 2: Traffic 7 hari + Komposisi + Sumber Traffic -->
    <div class="grid grid-cols-1 xl:grid-cols-3 gap-4 mb-6">
      <div class="xl:col-span-2 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm">
        <div class="p-5 border-b border-[var(--border)] flex items-center justify-between">
          <div>
            <h3 class="text-[14px] font-semibold">Traffic 7 Hari</h3>
            <p class="text-[12.5px] text-[var(--text-muted)] mt-0.5">Senin - Minggu • Total {{ (data?.trafficTotal ?? 0).toLocaleString() }} minggu ini • Update real-time</p>
          </div>
        </div>
        <div class="p-6">
          <div class="h-[200px] flex items-end gap-3">
            <div v-for="m in (data?.traffic7d || [])" :key="m.label" class="flex-1 flex flex-col items-center gap-2 group">
              <div class="relative w-full flex justify-center">
                <div class="absolute -top-7 left-1/2 -translate-x-1/2 px-2 py-1 rounded-lg bg-slate-900 text-white text-[10px] font-medium opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                  {{ m.value }}
                </div>
                <div class="w-full max-w-[44px] rounded-t-xl bg-[var(--surface-2)] relative overflow-hidden h-[160px] flex items-end">
                  <div class="w-full rounded-t-xl bg-gradient-to-t from-blue-600 to-blue-400 group-hover:from-blue-700 group-hover:to-blue-500 transition-all duration-500 ease-out" :style="{ height: (m.value / (Math.max(...(data?.traffic7d || []).map((x: any) => x.value), 1)) * 100) + '%' }"></div>
                </div>
              </div>
              <span class="text-[11px] font-medium text-[var(--text-muted)] group-hover:text-[var(--text)]">{{ m.label }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm">
        <div class="p-5 border-b border-[var(--border)]">
          <h3 class="text-[14px] font-semibold">Komposisi Konten</h3>
          <p class="text-[12.5px] text-[var(--text-muted)] mt-0.5">Jumlah per jenis konten</p>
        </div>
        <div class="p-6 flex flex-col items-center">
          <div class="relative w-[140px] h-[140px] rounded-full" :style="{ background: donutGradient }">
            <div class="absolute inset-[16px] rounded-full bg-[var(--surface)] flex flex-col items-center justify-center shadow-inner">
              <div class="text-[10px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Total</div>
              <div class="text-[20px] font-bold tracking-tight">{{ data?.distTotal ?? 0 }}</div>
            </div>
          </div>
          <div class="w-full mt-5 space-y-2">
            <div v-for="d in (data?.distribution || [])" :key="d.label" class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <span class="w-2.5 h-2.5 rounded-full" :style="{ background: d.color }"></span>
                <span class="text-[12px] font-medium">{{ d.label }}</span>
              </div>
              <span class="text-[12px] font-semibold">{{ d.value }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Row 3: Sumber Traffic + Berita Terbaru + Agenda Terdekat -->
    <div class="grid grid-cols-1 xl:grid-cols-3 gap-4 mb-6">
      <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm">
        <div class="p-5 border-b border-[var(--border)]">
          <h3 class="text-[14px] font-semibold">Sumber Traffic</h3>
          <p class="text-[12.5px] text-[var(--text-muted)] mt-0.5">{{ (data?.sourcesTotal ?? 0).toLocaleString() }} total</p>
        </div>
        <div class="p-6 flex flex-col items-center">
          <div class="relative w-[140px] h-[140px] rounded-full" :style="{ background: sourcesGradient }">
            <div class="absolute inset-[16px] rounded-full bg-[var(--surface)] flex flex-col items-center justify-center shadow-inner">
              <div class="text-[10px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Total</div>
              <div class="text-[20px] font-bold tracking-tight">{{ data?.sourcesTotal ?? 0 }}</div>
            </div>
          </div>
          <div class="w-full mt-5 space-y-2">
            <div v-for="s in (data?.sources || [])" :key="s.label" class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <span class="w-2.5 h-2.5 rounded-full" :style="{ background: s.color }"></span>
                <span class="text-[12px] font-medium">{{ s.label }}</span>
              </div>
              <span class="text-[12px] font-semibold">{{ s.value }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="xl:col-span-2 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
        <div class="p-5 border-b border-[var(--border)] flex items-center justify-between">
          <h3 class="text-[14px] font-semibold">Berita Terbaru</h3>
          <NuxtLink to="/admin/berita" class="text-[12px] font-medium text-blue-600 hover:text-blue-700">Lihat semua</NuxtLink>
        </div>
        <div class="overflow-x-auto max-w-full">
          <table class="min-w-[600px] w-full divide-y divide-[var(--border)]">
            <thead>
              <tr class="bg-[var(--surface-2)]/60">
                <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Judul</th>
                <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Kategori</th>
                <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Status</th>
                <th class="px-4 py-3 text-right text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Views</th>
                <th class="px-4 py-3 text-right text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[var(--border)]">
              <tr v-for="b in (data?.recentBerita || [])" :key="b.id" class="hover:bg-[var(--surface-2)]/50">
                <td class="px-4 py-3.5 text-[13px] font-medium max-w-[260px] truncate">{{ b.title }}</td>
                <td class="px-4 py-3.5 text-[13px] text-[var(--text-secondary)]">{{ b.categoryName || '—' }}</td>
                <td class="px-4 py-3.5">
                  <span class="inline-flex items-center text-[11px] font-semibold px-2.5 py-1 rounded-full border" :class="statusClass(b.status)">
                    {{ statusLabel(b.status) }}
                  </span>
                </td>
                <td class="px-4 py-3.5 text-[13px] text-right text-[var(--text-secondary)]">{{ b.views ?? 0 }}</td>
                <td class="px-4 py-3.5 text-right">
                  <NuxtLink :to="`/admin/berita/${b.id}/edit`" class="text-[12px] text-blue-600 hover:underline font-medium">Edit</NuxtLink>
                </td>
              </tr>
              <tr v-if="!(data?.recentBerita?.length)">
                <td colspan="5" class="px-4 py-6 text-center text-[var(--text-muted)] text-sm">Belum ada berita</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Row 4: Agenda Terdekat + Permohonan Layanan + Status Sistem -->
    <div class="grid grid-cols-1 xl:grid-cols-3 gap-4 mb-6">
      <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
        <div class="p-5 border-b border-[var(--border)] flex items-center justify-between">
          <h3 class="text-[14px] font-semibold">Agenda Terdekat</h3>
          <NuxtLink to="/admin/agenda" class="text-[12px] font-medium text-blue-600 hover:text-blue-700">Kelola Agenda</NuxtLink>
        </div>
        <div class="p-5 space-y-3">
          <div v-for="a in (data?.upcomingAgenda || [])" :key="a.id" class="flex items-start gap-3">
            <div class="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/15 flex items-center justify-center text-[11px] font-bold shrink-0">
              {{ dayOf(a.startAt) }}
            </div>
            <div class="min-w-0 flex-1">
              <div class="text-[13px] font-medium truncate">{{ a.title }}</div>
              <div class="text-[11.5px] text-[var(--text-muted)]">{{ formatTime(a.startAt) }} · {{ a.location || '—' }}</div>
            </div>
          </div>
          <div v-if="!(data?.upcomingAgenda?.length)" class="text-sm text-[var(--text-muted)]">Belum ada agenda</div>
        </div>
      </div>

      <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
        <div class="p-5 border-b border-[var(--border)] flex items-center justify-between">
          <div>
            <h3 class="text-[14px] font-semibold">Permohonan Layanan Terbaru</h3>
            <p class="text-[12.5px] text-[var(--text-muted)] mt-0.5">{{ data?.counts?.layananMenunggu ?? 0 }} menunggu</p>
          </div>
          <NuxtLink to="/admin/pengaduan" class="text-[12px] font-medium text-blue-600 hover:text-blue-700">Lihat semua</NuxtLink>
        </div>
        <div class="overflow-x-auto max-w-full">
          <table class="min-w-[480px] w-full divide-y divide-[var(--border)]">
            <thead>
              <tr class="bg-[var(--surface-2)]/60">
                <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">ID</th>
                <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Layanan</th>
                <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Pemohon</th>
                <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Status</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[var(--border)]">
              <tr v-for="l in (data?.recentLayanan || [])" :key="l.id" class="hover:bg-[var(--surface-2)]/50">
                <td class="px-4 py-3.5 text-[13px] font-medium">#{{ l.id }}</td>
                <td class="px-4 py-3.5 text-[13px] text-[var(--text-secondary)]">{{ l.title || l.name || '—' }}</td>
                <td class="px-4 py-3.5 text-[13px]">{{ l.name || '—' }}</td>
                <td class="px-4 py-3.5">
                  <span class="inline-flex items-center text-[11px] font-semibold px-2.5 py-1 rounded-full border" :class="statusClass(l.status)">
                    {{ statusLabel(l.status) }}
                  </span>
                </td>
              </tr>
              <tr v-if="!(data?.recentLayanan?.length)">
                <td colspan="4" class="px-4 py-6 text-center text-[var(--text-muted)] text-sm">Belum ada permohonan</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm">
        <div class="p-5 border-b border-[var(--border)]">
          <h3 class="text-[14px] font-semibold">Status Sistem</h3>
        </div>
        <div class="p-5 space-y-4">
          <div>
            <div class="flex items-center justify-between text-[12.5px] mb-1.5">
              <span class="text-[var(--text-secondary)]">Storage (Google Drive)</span>
              <span class="font-semibold">{{ formatBytes(storage?.usage ?? 0) }} / {{ storage?.limit ? formatBytes(storage.limit) : '—' }}</span>
            </div>
            <div class="h-2 rounded-full bg-[var(--surface-2)] overflow-hidden">
              <div class="h-full rounded-full bg-blue-600" :style="{ width: Math.min(100, storage?.percent ?? 0) + '%' }"></div>
            </div>
            <div class="text-[11px] text-[var(--text-muted)] mt-1">{{ storage?.percent != null ? storage.percent.toFixed(1) + '%' : '—' }}{{ storage?.source === 'fallback' ? ' (fallback)' : '' }}</div>
          </div>
          <div class="flex items-center justify-between">
            <span class="text-[12.5px] text-[var(--text-secondary)]">Skor Kesehatan</span>
            <span class="text-[12.5px] font-semibold text-emerald-600">85/100 Baik</span>
          </div>
          <div class="flex items-center justify-between">
            <span class="text-[12.5px] text-[var(--text-secondary)]">Last Update</span>
            <span class="text-[12.5px] font-semibold">{{ formatDateTime(data?.lastUpdate) }}</span>
          </div>
        </div>
      </div>
    </div>

    <div class="mt-8 text-center text-[11.5px] text-[var(--text-muted)] pb-4">
      © 2024 Dindikbud Admin • Dibangun dengan Nuxt & Tailwind • CMS Dinas Pendidikan
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'auth' })

const { data } = await useFetch<any>('/api/dashboard')
const { data: storage } = await useFetch<any>('/api/admin/storage')

const donutGradient = computed(() => {
  const dist = data.value?.distribution || []
  const total = data.value?.distTotal || 1
  let acc = 0
  const stops = dist.map((d: any) => {
    const start = (acc / total) * 100
    acc += d.value
    const end = (acc / total) * 100
    return `${d.color} ${start}% ${end}%`
  })
  if (!stops.length) return 'conic-gradient(#e2e8f0 0% 100%)'
  return `conic-gradient(${stops.join(', ')})`
})

const sourcesGradient = computed(() => {
  const src = data.value?.sources || []
  const total = data.value?.sourcesTotal || 1
  let acc = 0
  const stops = src.map((s: any) => {
    const start = (acc / total) * 100
    acc += s.value
    const end = (acc / total) * 100
    return `${s.color} ${start}% ${end}%`
  })
  if (!stops.length) return 'conic-gradient(#e2e8f0 0% 100%)'
  return `conic-gradient(${stops.join(', ')})`
})

function dayOf(input: any) {
  const d = new Date(input)
  return Number.isNaN(d.getTime()) ? '' : String(d.getDate())
}
function formatTime(input: any) {
  const d = new Date(input)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
}
function formatDateTime(input: any) {
  if (!input) return ''
  const d = new Date(input)
  return d.toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}
function formatBytes(b: number) {
  if (!b) return '0 B'
  if (b < 1024) return `${b} B`
  if (b < 1048576) return `${(b / 1024).toFixed(1)} KB`
  if (b < 1073741824) return `${(b / 1048576).toFixed(1)} MB`
  return `${(b / 1073741824).toFixed(2)} GB`
}
function timeAgo(input: any) {
  if (!input) return ''
  const d = new Date(input)
  const diff = (Date.now() - d.getTime()) / 1000
  if (diff < 60) return 'baru saja'
  if (diff < 3600) return `${Math.floor(diff / 60)}m lalu`
  if (diff < 86400) return `${Math.floor(diff / 3600)}j lalu`
  if (diff < 604800) return `${Math.floor(diff / 86400)}h lalu`
  return d.toLocaleDateString('id-ID')
}
function statusLabel(s: string) {
  const map: Record<string, string> = { baru: 'Baru', diproses: 'Diproses', selesai: 'Selesai', ditolak: 'Ditolak', menunggu: 'Menunggu' }
  return map[s] || s
}
function statusClass(s: string) {
  if (s === 'selesai') return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20'
  if (s === 'diproses' || s === 'menunggu') return 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20'
  if (s === 'ditolak') return 'bg-red-50 text-red-700 border-red-200 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20'
  return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20'
}
</script>