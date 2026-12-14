<template>
  <section
    v-if="showPengumuman || showAgenda"
    class="container-page mt-10 grid gap-6 min-w-0"
    :class="showPengumuman && showAgenda ? 'lg:grid-cols-2' : 'grid-cols-1'"
  >
    <!-- Pengumuman -->
    <div v-if="showPengumuman" class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden flex flex-col min-w-0">
      <div class="px-5 py-4 border-b border-[var(--border)] flex items-center justify-between gap-3">
        <h3 class="text-[18px] font-black flex items-center gap-2 text-[var(--text)]">
          <span class="w-7 h-7 rounded-lg bg-amber-50 text-amber-600 grid place-items-center">
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m3 11 18-5v12L3 13v-2Z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/></svg>
          </span>
          {{ $t('home.announcements') }}
        </h3>
        <NuxtLink :to="localePath('/pengumuman')" class="text-[12px] font-semibold text-brand-700 hover:underline">{{ $t('home.viewAll') }}</NuxtLink>
      </div>
      <div class="p-3 flex-1">
        <div v-if="announcements.length" class="space-y-2">
          <NuxtLink
            v-for="row in announcements"
            :key="row.id"
            :to="localePath('/pengumuman/' + row.id)"
            class="group block rounded-xl border border-[var(--border)] hover:border-[var(--text-muted)] hover:bg-[var(--surface-2)] transition px-4 py-3"
          >
            <div class="flex items-center gap-2">
              <span v-if="row.nomor" class="text-[10px] font-mono text-[var(--text-secondary)] truncate">{{ row.nomor }}</span>
              <span
                class="text-[10px] px-2 py-0.5 rounded-full font-bold shrink-0 ml-auto"
                :class="isImportant(row) ? 'bg-red-100 text-red-600' : 'bg-[var(--surface-2)] text-[var(--text-secondary)]'"
              >
                {{ isImportant(row) ? $t('home.important') : $t('home.normal') }}
              </span>
            </div>
            <div class="mt-1 text-[13.5px] font-semibold leading-snug text-[var(--text)] group-hover:text-brand-700 line-clamp-2">{{ row.title }}</div>
            <div class="mt-1 text-[11px] text-[var(--text-secondary)] flex items-center gap-1">
              <svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/></svg>
              {{ validityLabel(row) }}
            </div>
          </NuxtLink>
        </div>
        <p v-else class="text-[13px] text-[var(--text-secondary)] py-8 text-center">{{ $t('common.noData') }}</p>
      </div>
    </div>

    <!-- Agenda -->
    <div v-if="showAgenda" class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden flex flex-col min-w-0">
      <div class="px-5 py-4 border-b border-[var(--border)] flex items-center justify-between gap-3">
        <h3 class="text-[18px] font-black flex items-center gap-2 text-[var(--text)]">
          <span class="w-7 h-7 rounded-lg bg-brand-50 text-brand-700 grid place-items-center">
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
          </span>
          {{ $t('home.agenda') }}
        </h3>
        <span v-if="agendaItems.length" class="text-[11px] px-2 py-1 rounded-full bg-accent/15 text-accent-dark font-bold">
          {{ agendaItems.length }} {{ $t('home.upcoming') }}
        </span>
      </div>
      <div class="p-3 flex-1">
        <div v-if="agendaItems.length" class="space-y-2">
          <NuxtLink
            v-for="row in agendaItems"
            :key="row.id"
            :to="localePath('/agenda')"
            class="group flex items-start gap-3 rounded-xl border border-[var(--border)] hover:border-[var(--text-muted)] hover:bg-[var(--surface-2)] transition px-3 py-3"
          >
            <div class="w-12 h-12 rounded-xl bg-brand-50 text-brand-700 grid place-items-center shrink-0 text-center">
              <div class="text-[17px] font-black leading-none">{{ dayOf(row.startAt) }}</div>
              <div class="text-[9px] font-bold tracking-widest opacity-80 mt-0.5">{{ monthOf(row.startAt) }}</div>
            </div>
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-2 text-[11px] text-[var(--text-secondary)]">
                <span class="flex items-center gap-1">
                  <svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
                  {{ timeOf(row.startAt) }} {{ row.timezone || 'WITA' }}
                </span>
              </div>
              <div class="mt-1 text-[13.5px] font-bold text-[var(--text)] leading-snug line-clamp-2 group-hover:text-brand-700">{{ row.title }}</div>
              <div v-if="row.location" class="mt-1 text-[11.5px] text-[var(--text-secondary)] flex items-center gap-1 truncate">
                <svg class="w-3 h-3 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 6-9 12-9 12S3 16 3 10a9 9 0 0 1 18 0Z"/><circle cx="12" cy="10" r="3"/></svg>
                <span class="truncate">{{ row.location }}</span>
              </div>
            </div>
          </NuxtLink>
        </div>
        <p v-else class="text-[13px] text-[var(--text-secondary)] py-8 text-center">{{ $t('common.noData') }}</p>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
const localePath = useLocalePath()
const { t } = useI18n()
const { isEnabled } = useModules()
const showPengumuman = computed(() => isEnabled('pengumuman'))
const showAgenda = computed(() => isEnabled('agenda'))
const { data: pengumumanData } = await useFetch<any[]>('/api/pengumuman?status=Aktif&limit=12')
const { data: agendaData } = await useFetch<any[]>('/api/agenda?upcoming=true&limit=4')

const announcements = computed(() =>
  (pengumumanData.value || []).filter((r: any) => !r.hidePublic && r.tampilHomepage !== false).slice(0, 4)
)
const agendaItems = computed(() => (agendaData.value || []).slice(0, 4))

function isImportant(row: any) {
  return row?.prioritas === 'PENTING' || row?.prioritas === 'MENDESAK'
}

function validityLabel(row: any) {
  if (row?.masaSampai) {
    const d = new Date(row.masaSampai)
    if (!Number.isNaN(d.getTime())) {
      return t('pengumuman.validUntil', {
        date: d.toLocaleDateString(dateLocaleTag(), { day: '2-digit', month: 'short', year: 'numeric' }),
      })
    }
  }
  const base = row?.publishedAt || row?.createdAt
  return base
    ? t('pengumuman.published', {
      date: new Date(base).toLocaleDateString(dateLocaleTag(), { day: '2-digit', month: 'short', year: 'numeric' }),
    })
    : ''
}

function dayOf(input: any) {
  const d = new Date(input)
  return Number.isNaN(d.getTime()) ? '-' : String(d.getDate()).padStart(2, '0')
}
function monthOf(input: any) {
  const d = new Date(input)
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString(dateLocaleTag(), { month: 'short' }).replace('.', '').toUpperCase()
}
function timeOf(input: any) {
  const d = new Date(input)
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleTimeString(dateLocaleTag(), { hour: '2-digit', minute: '2-digit' })
}
</script>
