<template>
  <div>
    <!-- Header -->
    <div class="flex flex-col lg:flex-row lg:items-start justify-between gap-4 mb-5">
      <div>
        <div class="flex items-center gap-2 text-[12px] text-slate-500 dark:text-[var(--text-muted)]">
          <span>Admin</span><span class="opacity-40">/</span><span>Agenda</span><span class="opacity-40">/</span><span class="font-semibold text-slate-700 dark:text-[var(--text)]">Daftar Agenda</span>
        </div>
        <h1 class="mt-1 text-[20px] lg:text-[22px] font-bold tracking-tight text-slate-900 dark:text-white">Manajemen Agenda Dinas</h1>
        <p class="text-[13px] text-slate-500 dark:text-[var(--text-muted)] mt-0.5">Kelola jadwal kegiatan Dinas Pendidikan dan Kebudayaan NTT</p>
      </div>
      <div class="flex items-center gap-2">
        <div class="flex items-center bg-slate-100 dark:bg-[var(--bg)] border border-slate-200 dark:border-[var(--border)] rounded-full p-1">
          <button type="button" @click="viewMode = 'calendar'" class="px-4 py-1.5 rounded-full text-[13px] font-medium capitalize transition" :class="viewMode === 'calendar' ? 'bg-white dark:bg-[var(--surface)] shadow-sm border border-slate-200 dark:border-[var(--border)] text-slate-900 dark:text-white' : 'text-slate-500 dark:text-[var(--text-muted)]'">📅 Kalender</button>
          <button type="button" @click="viewMode = 'list'" class="px-4 py-1.5 rounded-full text-[13px] font-medium capitalize transition" :class="viewMode === 'list' ? 'bg-white dark:bg-[var(--surface)] shadow-sm border border-slate-200 dark:border-[var(--border)] text-slate-900 dark:text-white' : 'text-slate-500 dark:text-[var(--text-muted)]'">☰ Daftar</button>
        </div>
        <button type="button" class="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl text-[13px] font-semibold shadow-sm transition" @click="modal?.open()">
          <span class="text-[16px] leading-none">+</span> Tambah Agenda Baru
        </button>
      </div>
    </div>

    <!-- Stats -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4 mb-5">
      <div class="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] shadow-sm p-4 lg:p-5 flex items-start justify-between">
        <div>
          <div class="text-[11px] uppercase tracking-wide font-semibold text-slate-500 dark:text-[var(--text-muted)]">Total Agenda Bulan Ini</div>
          <div class="mt-2 flex items-baseline gap-2">
            <div class="text-[26px] font-bold leading-none text-slate-900 dark:text-white">{{ countMonthTotal }}</div>
            <div class="text-[12px] text-slate-500 dark:text-[var(--text-muted)]">{{ monthName }} {{ currentYear }}</div>
          </div>
        </div>
        <div class="w-10 h-10 rounded-xl flex items-center justify-center text-[18px] bg-blue-50 text-blue-600">📅</div>
      </div>
      <div class="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] shadow-sm p-4 lg:p-5 flex items-start justify-between">
        <div>
          <div class="text-[11px] uppercase tracking-wide font-semibold text-slate-500 dark:text-[var(--text-muted)]">Akan Datang</div>
          <div class="mt-2 flex items-baseline gap-2">
            <div class="text-[26px] font-bold leading-none text-slate-900 dark:text-white">{{ countUpcoming }}</div>
          </div>
        </div>
        <div class="w-10 h-10 rounded-xl flex items-center justify-center text-[18px] bg-amber-50 text-amber-600">⏳</div>
      </div>
      <div class="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] shadow-sm p-4 lg:p-5 flex items-start justify-between">
        <div>
          <div class="text-[11px] uppercase tracking-wide font-semibold text-slate-500 dark:text-[var(--text-muted)]">Selesai</div>
          <div class="mt-2 flex items-baseline gap-2">
            <div class="text-[26px] font-bold leading-none text-slate-900 dark:text-white">{{ countDone }}</div>
          </div>
        </div>
        <div class="w-10 h-10 rounded-xl flex items-center justify-center text-[18px] bg-emerald-50 text-emerald-600">✅</div>
      </div>
      <div class="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] shadow-sm p-4 lg:p-5 flex items-start justify-between">
        <div>
          <div class="text-[11px] uppercase tracking-wide font-semibold text-slate-500 dark:text-[var(--text-muted)]">Mendesak</div>
          <div class="mt-2 flex items-baseline gap-2">
            <div class="text-[26px] font-bold leading-none text-slate-900 dark:text-white">{{ countUrgent }}</div>
          </div>
        </div>
        <div class="w-10 h-10 rounded-xl flex items-center justify-center text-[18px] bg-red-50 text-red-600">🚨</div>
      </div>
    </div>

    <!-- Filters -->
    <div class="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] shadow-sm p-3 lg:p-4 mb-5 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center">
      <div class="relative flex-1">
        <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
        <input v-model="search" type="text" placeholder="Cari agenda, lokasi, penanggung jawab..." class="w-full h-10 pl-9 pr-3 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-slate-50/60 dark:bg-[var(--surface-2)] focus:bg-white dark:focus:bg-[var(--surface)] text-[13.5px] outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition" />
      </div>
      <div class="flex gap-2 flex-wrap items-center">
        <select v-model="categoryFilter" class="h-10 px-3 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] text-[13px] font-medium outline-none">
          <option value="Semua">Semua Kategori</option>
          <option v-for="c in categories" :key="c" :value="c">{{ c }}</option>
        </select>
        <select v-model="statusFilter" class="h-10 px-3 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] text-[13px] font-medium outline-none">
          <option value="Semua">Semua Status</option>
          <option value="terjadwal">Terjadwal</option>
          <option value="berlangsung">Berlangsung</option>
          <option value="selesai">Selesai</option>
          <option value="dibatalkan">Dibatalkan</option>
        </select>
        <select v-model="organizerFilter" class="h-10 px-3 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] text-[13px] font-medium outline-none">
          <option value="Semua">Semua PIC</option>
          <option v-for="o in organizers" :key="o" :value="o">{{ o }}</option>
        </select>
        <div class="flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-slate-50 dark:bg-[var(--surface-2)] text-[13px] font-medium">
          <button type="button" @click="prevMonth" class="px-2 hover:bg-white dark:hover:bg-[var(--surface)] rounded-lg">‹</button>
          <span class="px-2 text-slate-700 dark:text-[var(--text)]">{{ monthName }} {{ currentYear }}</span>
          <button type="button" @click="nextMonth" class="px-2 hover:bg-white dark:hover:bg-[var(--surface)] rounded-lg">›</button>
        </div>
      </div>
    </div>

    <!-- Calendar view -->
    <div v-if="viewMode === 'calendar'" class="grid grid-cols-1 lg:grid-cols-[65%_35%] gap-5 items-start">
      <div class="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] shadow-sm overflow-hidden">
        <div class="px-5 py-4 flex items-center justify-between border-b border-slate-100 dark:border-[var(--border)]">
          <div class="flex items-center gap-3">
            <button type="button" @click="prevMonth" class="w-8 h-8 rounded-full border border-slate-200 dark:border-[var(--border)] flex items-center justify-center hover:bg-slate-50 dark:hover:bg-[var(--surface-2)]">‹</button>
            <h2 class="text-[16px] font-bold min-w-[140px] text-center text-slate-900 dark:text-white">{{ monthName }} {{ currentYear }}</h2>
            <button type="button" @click="nextMonth" class="w-8 h-8 rounded-full border border-slate-200 dark:border-[var(--border)] flex items-center justify-center hover:bg-slate-50 dark:hover:bg-[var(--surface-2)]">›</button>
          </div>
          <button type="button" @click="goToday" class="px-3 py-1.5 rounded-full border border-slate-200 dark:border-[var(--border)] text-[12px] font-semibold hover:bg-slate-50 dark:hover:bg-[var(--surface-2)]">Hari Ini</button>
        </div>
        <div class="grid grid-cols-7 border-b border-slate-100 dark:border-[var(--border)] bg-slate-50/50 dark:bg-[var(--surface-2)]/50">
          <div v-for="d in dayNames" :key="d" class="py-3 text-center text-[11px] font-bold uppercase tracking-widest text-slate-500">{{ d }}</div>
        </div>
        <div class="grid grid-cols-7 auto-rows-[108px] lg:auto-rows-[118px] bg-slate-200 dark:bg-[var(--border)] gap-px">
          <div v-for="(cell, i) in calendarCells" :key="i" class="bg-white dark:bg-[var(--surface)] p-2 flex flex-col gap-1 transition hover:bg-slate-50/50 dark:hover:bg-[var(--surface-2)]/50 cursor-pointer group" :class="cell.isCurrentMonth ? '' : 'bg-slate-50/40 dark:bg-[var(--surface-2)]/40'" @click="modal?.open({ startAt: isoLocal(cell.date), endAt: '' })">
            <div class="flex items-center justify-between">
              <span class="text-[13px] w-7 h-7 flex items-center justify-center rounded-full font-medium" :class="isToday(cell.date) ? 'bg-blue-600 text-white font-bold' : (cell.isCurrentMonth ? 'text-slate-700 dark:text-[var(--text)]' : 'text-slate-400')">{{ cell.day }}</span>
            </div>
            <div class="space-y-1 overflow-hidden">
              <div v-for="a in eventsForDay(cell.date).slice(0,3)" :key="a.id" class="flex items-center gap-1.5 px-1.5 py-0.5 rounded-md text-[10px] font-medium truncate cursor-pointer border" :style="{ backgroundColor: (a.color || priorityColor(a.priority)) + '15', color: a.color || priorityColor(a.priority), borderColor: (a.color || priorityColor(a.priority)) + '40' }" @click.stop="modal?.open(a)" :title="a.title">
                <span class="w-1.5 h-1.5 rounded-full shrink-0" :style="{ backgroundColor: a.color || priorityColor(a.priority) }"></span>
                <span class="truncate">{{ formatTime(a.startAt) }} {{ a.title }}</span>
              </div>
              <div v-if="eventsForDay(cell.date).length > 3" class="text-[10px] text-slate-500 font-medium px-1">+{{ eventsForDay(cell.date).length - 3 }} lagi</div>
            </div>
          </div>
        </div>
        <div class="px-5 py-3 flex flex-wrap gap-3 border-t border-slate-100 dark:border-[var(--border)] bg-slate-50/30 dark:bg-[var(--surface-2)]/30">
          <div class="flex items-center gap-1.5 text-[11px] font-medium text-slate-500"><span class="w-2.5 h-2.5 rounded-full bg-blue-600"></span> Rapat</div>
          <div class="flex items-center gap-1.5 text-[11px] font-medium text-slate-500"><span class="w-2.5 h-2.5 rounded-full bg-red-600"></span> Upacara</div>
          <div class="flex items-center gap-1.5 text-[11px] font-medium text-slate-500"><span class="w-2.5 h-2.5 rounded-full bg-violet-600"></span> Workshop</div>
          <div class="flex items-center gap-1.5 text-[11px] font-medium text-slate-500"><span class="w-2.5 h-2.5 rounded-full bg-emerald-600"></span> Sosialisasi</div>
          <div class="flex items-center gap-1.5 text-[11px] font-medium text-slate-500"><span class="w-2.5 h-2.5 rounded-full bg-slate-500"></span> Lainnya</div>
        </div>
      </div>

      <!-- Agenda Terdekat -->
      <div class="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] shadow-sm overflow-hidden flex flex-col">
        <div class="px-5 py-4 border-b border-slate-100 dark:border-[var(--border)] flex items-center justify-between">
          <h3 class="font-bold text-[15px] text-slate-900 dark:text-white">Agenda Terdekat</h3>
          <span class="text-[11px] px-2.5 py-1 rounded-full bg-slate-50 dark:bg-[var(--surface-2)] border border-slate-200 dark:border-[var(--border)] font-semibold text-slate-600">{{ upcomingList.length }} agenda</span>
        </div>
        <div class="flex-1 overflow-y-auto max-h-[820px] divide-y divide-slate-100 dark:divide-[var(--border)]/70">
          <div v-if="!upcomingList.length" class="p-6 text-center text-[13px] text-slate-500">Tidak ada agenda terdekat</div>
          <div v-for="a in upcomingList" :key="a.id" class="relative p-4 pl-8 group hover:bg-slate-50 dark:hover:bg-[var(--surface-2)]/50 transition cursor-pointer" @click="modal?.open(a)">
            <div class="absolute left-4 top-5 bottom-5 w-px bg-slate-200 dark:bg-[var(--border)] group-last:hidden"></div>
            <div class="absolute left-[13px] top-[22px] w-2.5 h-2.5 rounded-full border-2 border-white dark:border-[var(--surface)] shadow-sm" :style="{ backgroundColor: a.color || priorityColor(a.priority) }"></div>
            <div class="flex-1 min-w-0">
              <div class="flex items-center gap-2">
                <span class="font-semibold text-[13.5px] text-slate-900 dark:text-white truncate">{{ a.title }}</span>
              </div>
              <div class="text-[11px] text-slate-500 mt-1 flex items-center gap-1.5 flex-wrap">
                <span>{{ formatDateShort(a.startAt) }} • {{ formatTime(a.startAt) }}</span>
                <span v-if="a.location">• {{ a.location }}</span>
              </div>
              <div class="flex items-center gap-2 mt-2">
                <span class="text-[10px] px-2 py-0.5 rounded-full border font-medium" :class="statusClass(a.status)">{{ statusLabel(a.status) }}</span>
                <span v-if="a.category" class="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-[var(--surface-2)] text-slate-600 border border-slate-200 dark:border-[var(--border)]">{{ a.category }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- List view -->
    <div v-else class="space-y-4">
      <div v-if="pending" class="py-10 text-center text-[13px] text-slate-500">Memuat...</div>
      <div v-else-if="!filtered.length" class="py-12 text-center text-[13px] text-slate-500">Tidak ada agenda ditemukan.</div>
      <div v-else class="space-y-4">
        <div v-for="group in groupedAgenda" :key="group.date" class="space-y-2">
          <div class="text-[12px] font-semibold text-slate-500 uppercase tracking-wide">{{ group.label }}</div>
          <div v-for="a in group.items" :key="a.id" class="flex items-start gap-3 p-4 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] hover:bg-slate-50 dark:hover:bg-[var(--surface-2)] transition">
            <div class="w-14 h-14 rounded-xl flex flex-col items-center justify-center text-white shrink-0" :style="{ backgroundColor: a.color || priorityColor(a.priority) }">
              <span class="text-[10px] font-medium">{{ monthShort(a.startAt) }}</span>
              <span class="text-[18px] font-bold leading-none">{{ dayOf(a.startAt) }}</span>
            </div>
            <div class="flex-1 min-w-0">
              <div class="flex items-center gap-2 flex-wrap">
                <span class="font-semibold text-[14px] text-slate-900 dark:text-white">{{ a.title }}</span>
                <span class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border" :class="statusClass(a.status)">{{ statusLabel(a.status) }}</span>
                <span v-if="a.priority && a.priority !== 'biasa'" class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold" :class="priorityBadgeClass(a.priority)">{{ priorityLabel(a.priority) }}</span>
              </div>
              <div class="text-[12px] text-slate-500 mt-1">
                {{ formatTime(a.startAt) }}<template v-if="a.endAt"> – {{ formatTime(a.endAt) }}</template>
                <template v-if="a.location"> · {{ a.location }}</template>
                <template v-if="a.organizer"> · PIC: {{ a.organizer }}</template>
              </div>
              <div v-if="a.description" class="text-[12.5px] text-slate-600 dark:text-[var(--text-secondary)] mt-1 line-clamp-2">{{ a.description }}</div>
            </div>
            <div class="flex items-center gap-1 shrink-0">
              <button type="button" class="w-8 h-8 rounded-lg border border-slate-200 dark:border-[var(--border)] hover:bg-slate-50 dark:hover:bg-[var(--surface-2)] bg-white dark:bg-[var(--surface)] flex items-center justify-center" @click="modal?.open(a)" aria-label="Edit">
                <svg class="w-3.5 h-3.5 text-slate-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9" /><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z" /></svg>
              </button>
              <button type="button" class="w-8 h-8 rounded-lg border border-slate-200 dark:border-[var(--border)] hover:bg-red-50 hover:text-red-600 bg-white dark:bg-[var(--surface)] flex items-center justify-center" @click="remove(a.id)" aria-label="Hapus">
                <svg class="w-3.5 h-3.5 text-slate-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /></svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <AdminAgendaModal ref="modal" @saved="reload" />
    <ConfirmDeleteModal :open="confirmOpen" title="Hapus Agenda?" :message="confirmMessage" confirm-text="Hapus" :loading="confirmLoading" @update:open="confirmOpen = $event" @confirm="onConfirmDelete" />
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'auth' })

const modal = ref<any>(null)
const { data, pending, refresh } = await useFetch<any[]>('/api/agenda', { query: { limit: 500 } })
const items = computed(() => data.value || [])

const viewMode = ref<'calendar' | 'list'>('calendar')
const search = ref('')
const categoryFilter = ref('Semua')
const statusFilter = ref('Semua')
const organizerFilter = ref('Semua')

const now = new Date()
const currentYear = ref(now.getFullYear())
const currentMonth = ref(now.getMonth() + 1)

const dayNames = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']

const categories = computed(() => {
  const set = new Set<string>()
  items.value.forEach((a: any) => { if (a?.category) set.add(a.category) })
  return Array.from(set).sort()
})
const organizers = computed(() => {
  const set = new Set<string>()
  items.value.forEach((a: any) => { if (a?.organizer) set.add(a.organizer) })
  return Array.from(set).sort()
})

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase()
  return items.value.filter((a: any) => {
    if (categoryFilter.value !== 'Semua' && a?.category !== categoryFilter.value) return false
    if (statusFilter.value !== 'Semua' && a?.status !== statusFilter.value) return false
    if (organizerFilter.value !== 'Semua' && a?.organizer !== organizerFilter.value) return false
    if (!q) return true
    return [a?.title, a?.description, a?.location, a?.organizer].some((v) => String(v ?? '').toLowerCase().includes(q))
  })
})

const upcomingList = computed(() => {
  const nowMs = Date.now()
  return filtered.value
    .filter((a: any) => new Date(a.startAt).getTime() >= nowMs - 86400000)
    .sort((a: any, b: any) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime())
    .slice(0, 12)
})

const countMonthTotal = computed(() => {
  const y = currentYear.value, m = currentMonth.value - 1
  return items.value.filter((a: any) => { const d = new Date(a.startAt); return d.getFullYear() === y && d.getMonth() === m }).length
})
const countToday = computed(() => {
  const today = new Date().toDateString()
  return items.value.filter((a: any) => new Date(a.startAt).toDateString() === today).length
})
const countWeek = computed(() => {
  const now = new Date()
  const start = new Date(now); start.setDate(now.getDate() - now.getDay() + 1); start.setHours(0,0,0,0)
  const end = new Date(start); end.setDate(start.getDate() + 7)
  return items.value.filter((a: any) => { const d = new Date(a.startAt); return d >= start && d < end }).length
})
const countMonth = computed(() => {
  const now = new Date()
  return items.value.filter((a: any) => { const d = new Date(a.startAt); return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear() }).length
})
const countUpcoming = computed(() => items.value.filter((a: any) => a?.status === 'terjadwal' || a?.status === 'berlangsung').length)
const countDone = computed(() => items.value.filter((a: any) => a?.status === 'selesai').length)
const countUrgent = computed(() => items.value.filter((a: any) => a?.priority === 'mendesak' && a?.status !== 'selesai' && a?.status !== 'dibatalkan').length)

// Calendar
const monthName = computed(() => new Date(currentYear.value, currentMonth.value - 1, 1).toLocaleString('id-ID', { month: 'long' }))

function prevMonth() {
  if (currentMonth.value === 1) { currentMonth.value = 12; currentYear.value-- } else currentMonth.value--
}
function nextMonth() {
  if (currentMonth.value === 12) { currentMonth.value = 1; currentYear.value++ } else currentMonth.value++
}
function goToday() {
  const n = new Date()
  currentYear.value = n.getFullYear()
  currentMonth.value = n.getMonth() + 1
}

const calendarCells = computed(() => {
  const first = new Date(currentYear.value, currentMonth.value - 1, 1)
  const last = new Date(currentYear.value, currentMonth.value, 0)
  const startDay = (first.getDay() + 6) % 7
  const cells: any[] = []
  for (let i = 0; i < startDay; i++) {
    const d = new Date(first); d.setDate(first.getDate() - (startDay - i))
    cells.push({ day: d.getDate(), date: d, isCurrentMonth: false })
  }
  for (let d = 1; d <= last.getDate(); d++) {
    cells.push({ day: d, date: new Date(currentYear.value, currentMonth.value - 1, d), isCurrentMonth: true })
  }
  const remaining = (7 - (cells.length % 7)) % 7
  for (let i = 1; i <= remaining; i++) {
    const d = new Date(last); d.setDate(last.getDate() + i)
    cells.push({ day: d.getDate(), date: d, isCurrentMonth: false })
  }
  return cells
})

function isoLocal(d: Date) {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function isToday(date: Date) {
  return date.toDateString() === new Date().toDateString()
}
function eventsForDay(date: Date) {
  const key = date.toDateString()
  return filtered.value.filter((a: any) => new Date(a.startAt).toDateString() === key)
}

// Grouped list
const groupedAgenda = computed(() => {
  const map = new Map<string, any[]>()
  filtered.value.forEach((a: any) => {
    const key = new Date(a.startAt).toDateString()
    if (!map.has(key)) map.set(key, [])
    map.get(key)!.push(a)
  })
  return Array.from(map.entries()).map(([date, items]) => ({
    date,
    label: new Date(date).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
    items,
  }))
})

// helpers
function monthShort(input: any) {
  const d = new Date(input)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleString('id-ID', { month: 'short' }).replace('.', '')
}
function dayOf(input: any) {
  const d = new Date(input)
  return Number.isNaN(d.getTime()) ? '' : String(d.getDate())
}
function formatTime(input: any) {
  const d = new Date(input)
  if (Number.isNaN(d.getTime())) return input || ''
  return d.toLocaleString('id-ID', { hour: '2-digit', minute: '2-digit' })
}
function formatDateShort(input: any) {
  const d = new Date(input)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })
}
function priorityColor(p: string) {
  if (p === 'mendesak') return '#ef4444'
  if (p === 'penting') return '#f59e0b'
  return '#2563eb'
}
function priorityLabel(p: string) {
  if (p === 'mendesak') return 'Mendesak'
  if (p === 'penting') return 'Penting'
  return 'Biasa'
}
function priorityBadgeClass(p: string) {
  if (p === 'mendesak') return 'bg-red-50 text-red-700 border-red-200'
  if (p === 'penting') return 'bg-amber-50 text-amber-700 border-amber-200'
  return 'bg-blue-50 text-blue-700 border-blue-200'
}
function statusLabel(s: string) {
  const map: Record<string, string> = { terjadwal: 'Terjadwal', berlangsung: 'Berlangsung', selesai: 'Selesai', dibatalkan: 'Dibatalkan' }
  return map[s] || 'Terjadwal'
}
function statusClass(s: string) {
  const map: Record<string, string> = {
    terjadwal: 'bg-blue-50 text-blue-700 border-blue-200',
    berlangsung: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    selesai: 'bg-slate-100 text-slate-600 border-slate-200',
    dibatalkan: 'bg-red-50 text-red-700 border-red-200',
  }
  return map[s] || 'bg-blue-50 text-blue-700 border-blue-200'
}

// delete
const confirmOpen = ref(false)
const confirmIds = ref<number[]>([])
const confirmLoading = ref(false)
const confirmMessage = computed(() => 'Hapus agenda ini? Tindakan ini tidak dapat dibatalkan.')
function remove(id: number) { confirmIds.value = [id]; confirmOpen.value = true }
async function onConfirmDelete() {
  confirmLoading.value = true
  try {
    for (const id of confirmIds.value) await $fetch(`/api/agenda/${id}`, { method: 'DELETE' }).catch(() => {})
    confirmOpen.value = false
    confirmIds.value = []
    await refresh()
  } finally { confirmLoading.value = false }
}

async function reload() { await refresh() }
</script>