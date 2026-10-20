<template>
  <div>
    <!-- Breadcrumb -->
    <div class="flex items-center gap-2 text-[12.5px] mb-4">
      <span class="text-[var(--text-muted)]">Home</span>
      <svg class="w-3.5 h-3.5 text-[var(--text-muted)]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="m9 18 6-6-6-6" />
      </svg>
      <span class="text-[var(--text-muted)]">Dashboard</span>
      <svg class="w-3.5 h-3.5 text-[var(--text-muted)]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="m9 18 6-6-6-6" />
      </svg>
      <span class="font-medium text-[var(--text)]">Overview</span>
    </div>

    <!-- Header row -->
    <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6 min-w-0">
      <div class="min-w-0">
        <h1 class="text-[22px] lg:text-[26px] font-bold tracking-tight leading-tight">Dashboard Overview</h1>
        <p class="text-[13.5px] text-[var(--text-secondary)] mt-1.5">Selamat datang. Berikut ringkasan aktivitas konten Dindikbud hari ini.</p>
      </div>
      <div class="flex flex-wrap items-center gap-2 shrink-0">
        <button type="button" class="h-9 px-3.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-[13px] font-medium flex items-center gap-2 hover:bg-[var(--surface-2)] shadow-sm shrink-0">
          <svg class="w-4 h-4 text-[var(--text-muted)]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect width="18" height="18" x="3" y="4" rx="2" />
            <path d="M16 2v4M8 2v4M3 10h18" />
          </svg>
          30 hari terakhir
          <svg class="w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
        <NuxtLink to="/admin/berita" class="h-9 px-4 rounded-xl bg-blue-600 text-white text-[13px] font-semibold flex items-center gap-1.5 hover:bg-blue-700 shadow-[0_4px_12px_-4px_rgba(37,99,235,0.5)] shrink-0">
          <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M5 12h14M12 5v14" />
          </svg>
          Tambah Berita
        </NuxtLink>
      </div>
    </div>

    <!-- KPI cards -->
    <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
      <div v-for="card in kpiCards" :key="card.title" class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-5 shadow-sm hover:shadow-md transition-shadow">
        <div class="flex items-start justify-between">
          <div class="w-10 h-10 rounded-xl flex items-center justify-center" :class="card.iconBg">
            <svg class="w-5 h-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" v-html="card.iconSvg" />
          </div>
          <span class="inline-flex items-center gap-1 text-[11.5px] font-semibold px-2 py-1 rounded-full" :class="card.up ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400' : 'bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-400'">
            <svg v-if="card.up" class="w-3 h-3" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M22 7 13.5 15.5 8.5 10.5 2 17M16 7h6v6" />
            </svg>
            <svg v-else class="w-3 h-3" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M22 17 13.5 8.5 8.5 13.5 2 7M16 17h6v-6" />
            </svg>
            {{ card.change }}
          </span>
        </div>
        <div class="mt-4">
          <div class="text-[13px] font-medium text-[var(--text-secondary)]">{{ card.title }}</div>
          <div class="text-[24px] font-bold tracking-tight mt-1">{{ card.value }}</div>
          <div class="text-[12px] text-[var(--text-muted)] mt-1">{{ card.hint }}</div>
        </div>
      </div>
    </div>

    <!-- Row 2: chart + distribution -->
    <div class="grid grid-cols-1 xl:grid-cols-3 gap-4 mb-6">
      <!-- Bar chart -->
      <div class="xl:col-span-2 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm">
        <div class="p-5 border-b border-[var(--border)] flex items-center justify-between">
          <div>
            <h3 class="text-[14px] font-semibold">Statistik Berita</h3>
            <p class="text-[12.5px] text-[var(--text-muted)] mt-0.5">Jumlah berita per bulan (7 bulan terakhir)</p>
          </div>
          <div class="flex items-center gap-2">
            <div class="flex items-center gap-1.5 text-[11.5px]">
              <span class="w-2.5 h-2.5 rounded-full bg-blue-600"></span>
              Berita
            </div>
          </div>
        </div>
        <div class="p-6">
          <div class="h-[220px] flex items-end gap-3">
            <div v-for="m in (data?.monthlyBerita || [])" :key="m.month" class="flex-1 flex flex-col items-center gap-3 group">
              <div class="relative w-full flex justify-center">
                <div class="absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-1 rounded-lg bg-slate-900 text-white text-[11px] font-medium opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                  {{ m.value }}
                </div>
                <div class="w-full max-w-[56px] rounded-t-xl bg-[var(--surface-2)] relative overflow-hidden h-[180px] flex items-end">
                  <div class="w-full rounded-t-xl bg-gradient-to-t from-blue-600 to-blue-500 group-hover:from-blue-700 group-hover:to-blue-600 transition-all duration-500 ease-out" :style="{ height: (m.value / (data?.maxMonthly || 1) * 100) + '%' }"></div>
                </div>
              </div>
              <span class="text-[12px] font-medium text-[var(--text-muted)] group-hover:text-[var(--text)]">{{ m.month }}</span>
            </div>
          </div>
          <div class="mt-6 grid grid-cols-3 gap-4 pt-5 border-t border-[var(--border)]">
            <div>
              <div class="text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Total</div>
              <div class="text-[15px] font-bold mt-1">{{ data?.counts?.beritaTotal ?? 0 }}</div>
            </div>
            <div>
              <div class="text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Published</div>
              <div class="text-[15px] font-bold mt-1">{{ data?.counts?.beritaPublished ?? 0 }}</div>
            </div>
            <div>
              <div class="text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Draft</div>
              <div class="text-[15px] font-bold mt-1 text-amber-600">{{ data?.counts?.beritaDraft ?? 0 }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Distribution donut -->
      <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm">
        <div class="p-5 border-b border-[var(--border)]">
          <h3 class="text-[14px] font-semibold">Distribusi Konten</h3>
          <p class="text-[12.5px] text-[var(--text-muted)] mt-0.5">Jumlah per jenis konten</p>
        </div>
        <div class="p-6 flex flex-col items-center">
          <div class="relative w-[160px] h-[160px] rounded-full" :style="{ background: donutGradient }">
            <div class="absolute inset-[18px] rounded-full bg-[var(--surface)] flex flex-col items-center justify-center shadow-inner">
              <div class="text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Total</div>
              <div class="text-[22px] font-bold tracking-tight">{{ data?.distTotal ?? 0 }}</div>
            </div>
          </div>
          <div class="w-full mt-6 space-y-3">
            <div v-for="d in (data?.distribution || [])" :key="d.label" class="flex items-center justify-between">
              <div class="flex items-center gap-2.5">
                <span class="w-3 h-3 rounded-full" :style="{ background: d.color }"></span>
                <span class="text-[13px] font-medium">{{ d.label }}</span>
              </div>
              <div class="flex items-center gap-3">
                <div class="w-20 h-1.5 rounded-full bg-[var(--surface-2)] overflow-hidden">
                  <div class="h-full rounded-full" :style="{ width: (d.value / (data?.distTotal || 1) * 100) + '%', background: d.color }"></div>
                </div>
                <span class="text-[12.5px] font-semibold w-8 text-right">{{ d.value }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Row 3: recent pengaduan + activity -->
    <div class="grid grid-cols-1 xl:grid-cols-3 gap-4">
      <!-- Recent pengaduan table -->
      <div class="xl:col-span-2 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
        <div class="p-5 border-b border-[var(--border)] flex items-center justify-between">
          <div>
            <h3 class="text-[14px] font-semibold">Pengaduan Terbaru</h3>
            <p class="text-[12.5px] text-[var(--text-muted)] mt-0.5">5 pengaduan terakhir masuk</p>
          </div>
          <NuxtLink to="/admin/pengaduan" class="h-8 px-3 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] text-[12.5px] font-medium hover:bg-[var(--border)] flex items-center gap-1">
            Lihat semua
            <svg class="w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="m9 18 6-6-6-6" />
            </svg>
          </NuxtLink>
        </div>
        <div class="overflow-x-auto max-w-full">
          <table class="min-w-[640px] w-full divide-y divide-[var(--border)]">
            <thead>
              <tr class="bg-[var(--surface-2)]/60">
                <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Tiket</th>
                <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Nama</th>
                <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Subjek</th>
                <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Status</th>
                <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Waktu</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[var(--border)]">
              <tr v-for="p in (data?.recentPengaduan || [])" :key="p.id" class="hover:bg-[var(--surface-2)]/50">
                <td class="px-4 py-3.5 text-[13px] font-medium">{{ p.ticketNo }}</td>
                <td class="px-4 py-3.5 text-[13px] whitespace-nowrap">{{ p.name }}</td>
                <td class="px-4 py-3.5 text-[13px] text-[var(--text-secondary)] whitespace-nowrap">{{ p.subject }}</td>
                <td class="px-4 py-3.5">
                  <span class="inline-flex items-center text-[11px] font-semibold px-2.5 py-1 rounded-full border" :class="statusClass(p.status)">
                    <span class="w-1.5 h-1.5 rounded-full mr-1.5" :class="statusDot(p.status)"></span>
                    {{ statusLabel(p.status) }}
                  </span>
                </td>
                <td class="px-4 py-3.5 text-[12px] text-[var(--text-muted)]">{{ timeAgo(p.createdAt) }}</td>
              </tr>
              <tr v-if="!(data?.recentPengaduan?.length)">
                <td colspan="5" class="px-4 py-6 text-center text-[var(--text-muted)] text-sm">Belum ada pengaduan</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Activity + top categories -->
      <div class="space-y-4">
        <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm">
          <div class="p-5 border-b border-[var(--border)] flex items-center justify-between">
            <h3 class="text-[14px] font-semibold">Aktivitas Terbaru</h3>
            <svg class="w-4 h-4 text-[var(--text-muted)]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10" />
              <path d="M12 6v6l4 2" />
            </svg>
          </div>
          <div class="p-5">
            <div class="relative">
              <div class="absolute left-[5px] top-2 bottom-2 w-px bg-[var(--border)]"></div>
              <div class="space-y-5">
                <div v-for="(a, i) in (data?.activity || [])" :key="i" class="relative flex gap-3">
                  <div class="w-[11px] h-[11px] rounded-full mt-1.5 ring-4 ring-[var(--surface)] z-10" :class="a.dot"></div>
                  <div class="flex-1 -mt-0.5">
                    <div class="flex items-center gap-2">
                      <span class="text-[13px] font-medium leading-tight">{{ a.title }}</span>
                      <span class="text-[11px] text-[var(--text-muted)]">{{ timeAgo(a.time) }}</span>
                    </div>
                    <div class="text-[12.5px] text-[var(--text-muted)] mt-1">{{ a.desc }}</div>
                  </div>
                </div>
                <div v-if="!(data?.activity?.length)" class="text-sm text-[var(--text-muted)]">Belum ada aktivitas</div>
              </div>
            </div>
          </div>
        </div>

        <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm">
          <div class="p-5 border-b border-[var(--border)] flex items-center justify-between">
            <h3 class="text-[14px] font-semibold">Kategori Teratas</h3>
            <NuxtLink to="/admin/kategori" class="text-[12px] font-medium text-blue-600 hover:text-blue-700">Kelola</NuxtLink>
          </div>
          <div class="p-5 space-y-4">
            <div v-for="c in (data?.topCategories || [])" :key="c.name" class="group">
              <div class="flex items-center justify-between mb-2">
                <span class="text-[13px] font-medium">{{ c.name }}</span>
                <span class="text-[11px] font-semibold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400">{{ c.count }} berita</span>
              </div>
              <div class="flex items-center gap-3">
                <div class="flex-1 h-1.5 rounded-full bg-[var(--surface-2)] overflow-hidden">
                  <div class="h-full rounded-full bg-slate-900 dark:bg-white transition-all" :style="{ width: (c.count / (data?.maxCat || 1) * 100) + '%' }"></div>
                </div>
              </div>
            </div>
            <div v-if="!(data?.topCategories?.length)" class="text-sm text-[var(--text-muted)]">Belum ada kategori</div>
            <div class="pt-3 mt-3 border-t border-[var(--border)] flex items-center gap-2 text-[12px] text-[var(--text-muted)]">
              <svg class="w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
              </svg>
              Diperbarui otomatis
            </div>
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

const kpiCards = computed(() => {
  const c = data.value?.counts || {}
  return [
    { title: 'Total Berita', value: c.beritaTotal ?? 0, change: '+0%', up: true, hint: `${c.beritaPublished ?? 0} published · ${c.beritaDraft ?? 0} draft`, iconBg: 'bg-blue-50 text-blue-600 dark:bg-blue-500/15', iconSvg: '<path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/><path d="M18 14h-8"/><path d="M15 18h-5"/><path d="M10 6h8v4h-8V6Z"/>' },
    { title: 'Pengumuman', value: c.pengumumanTotal ?? 0, change: '+0%', up: true, hint: 'Total pengumuman', iconBg: 'bg-violet-50 text-violet-600 dark:bg-violet-500/15', iconSvg: '<path d="M11 5.5a.5.5 0 0 1 .5-.5h8a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-.5.5h-8a.5.5 0 0 1-.5-.5v-2Z"/><path d="M3 5.5A.5.5 0 0 1 3.5 5h4a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-.5.5h-4A.5.5 0 0 1 3 7.5v-2Z"/><path d="M3 12.5a.5.5 0 0 1 .5-.5h8a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-.5.5h-8a.5.5 0 0 1-.5-.5v-2Z"/><path d="M15 12.5a.5.5 0 0 1 .5-.5h4a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-.5.5h-4a.5.5 0 0 1-.5-.5v-2Z"/>' },
    { title: 'Pengaduan Baru', value: c.pengaduanBaru ?? 0, change: c.pengaduanBaru ? '+' + c.pengaduanBaru : '0', up: false, hint: `${c.pengaduanTotal ?? 0} total pengaduan`, iconBg: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15', iconSvg: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>' },
    { title: 'Kategori', value: c.kategoriTotal ?? 0, change: '+0%', up: true, hint: `${c.layananTotal ?? 0} layanan · ${c.faqTotal ?? 0} FAQ`, iconBg: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15', iconSvg: '<path d="M4 4h16v4H4z"/><path d="M4 10h16v4H4z"/><path d="M4 16h16v4H4z"/>' },
  ]
})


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
  const map: Record<string, string> = { baru: 'Baru', diproses: 'Diproses', selesai: 'Selesai', ditolak: 'Ditolak' }
  return map[s] || s
}
function statusClass(s: string) {
  if (s === 'selesai') return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20'
  if (s === 'diproses') return 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20'
  if (s === 'ditolak') return 'bg-red-50 text-red-700 border-red-200 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20'
  return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20'
}
function statusDot(s: string) {
  if (s === 'selesai') return 'bg-emerald-500'
  if (s === 'diproses') return 'bg-blue-500'
  if (s === 'ditolak') return 'bg-red-500'
  return 'bg-amber-500'
}
</script>
