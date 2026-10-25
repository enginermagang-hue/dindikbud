<template>
  <div>
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 border-b border-[var(--border)]">
      <div class="flex items-center gap-1.5">
        <button type="button" @click="prevMonth" class="h-8 w-8 inline-flex items-center justify-center rounded-lg bg-[var(--surface-2)] border border-[var(--border)] text-[13px] hover:bg-[var(--border)] transition-colors" aria-label="Bulan sebelumnya">
          <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6" /></svg>
        </button>
        <button type="button" @click="nextMonth" class="h-8 w-8 inline-flex items-center justify-center rounded-lg bg-[var(--surface-2)] border border-[var(--border)] text-[13px] hover:bg-[var(--border)] transition-colors" aria-label="Bulan berikutnya">
          <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6" /></svg>
        </button>
        <button type="button" @click="goToday" class="h-8 px-3 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] text-[12.5px] font-medium hover:bg-[var(--border)] transition-colors">Hari Ini</button>
        <span class="ml-1 text-[15px] font-semibold">{{ monthLabel }}</span>
      </div>
      <p class="text-[12.5px] text-[var(--text-muted)]">{{ items.length }} agenda</p>
    </div>

    <div class="overflow-x-auto max-w-full">
      <div class="min-w-[640px]">
        <div class="grid grid-cols-7 border-b border-[var(--border)]">
          <div v-for="d in dayNames" :key="d" class="px-2 py-2 text-center text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">{{ d }}</div>
        </div>
        <div v-for="(week, wi) in weeks" :key="wi" class="grid grid-cols-7 divide-x divide-[var(--border)]">
          <div v-for="day in week" :key="day.key" class="min-h-[92px] border-b border-[var(--border)] p-1.5 flex flex-col gap-1"
            :class="[isCurrentMonth(day.date) ? 'bg-[var(--surface)]' : 'bg-[var(--surface-2)]/40', isToday(day.date) ? 'ring-1 ring-inset ring-blue-600/40' : '']"
            @click="onDayClick(day)">
            <div class="flex items-center justify-between">
              <span class="text-[12px] font-medium"
                :class="[isToday(day.date) ? 'w-5 h-5 inline-flex items-center justify-center rounded-full bg-blue-600 text-white' : isCurrentMonth(day.date) ? 'text-[var(--text)]' : 'text-[var(--text-muted)] opacity-50']">
                {{ day.date.getDate() }}
              </span>
            </div>
            <div class="flex flex-col gap-0.5 overflow-hidden">
              <template v-for="e in eventsFor(day.date).slice(0, 2)" :key="e.id">
                <button type="button" :title="eventTitle(e)" @click.stop="emit('edit', e)"
                  class="text-left px-1.5 py-0.5 rounded bg-blue-50 border border-blue-100 text-[10.5px] leading-tight text-blue-700 truncate hover:bg-blue-100 dark:bg-blue-500/10 dark:border-blue-500/20 dark:text-blue-400 transition-colors">
                  {{ timeLabel(e.startAt) }} {{ e.title }}
                </button>
              </template>
              <span v-if="eventsFor(day.date).length > 2" class="px-1.5 text-[10.5px] text-[var(--text-muted)]">+{{ eventsFor(day.date).length - 2 }} lainnya</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ items: any[] }>()
const emit = defineEmits<{ (e: 'edit', item: any): void; (e: 'create', date: Date): void }>()

const today = new Date()
const cursor = ref(new Date(today.getFullYear(), today.getMonth(), 1))

const dayNames = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']
const monthLabel = computed(() => cursor.value.toLocaleString('id-ID', { month: 'long', year: 'numeric' }))

const dateKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

const weeks = computed(() => {
  const first = new Date(cursor.value.getFullYear(), cursor.value.getMonth(), 1)
  // Senin = index 0
  let startOffset = (first.getDay() + 6) % 7
  const gridStart = new Date(first)
  gridStart.setDate(first.getDate() - startOffset)
  const out: { key: string; date: Date }[][] = []
  for (let w = 0; w < 6; w++) {
    const week: { key: string; date: Date }[] = []
    for (let d = 0; d < 7; d++) {
      const dt = new Date(gridStart)
      dt.setDate(gridStart.getDate() + w * 7 + d)
      week.push({ key: dateKey(dt), date: dt })
    }
    out.push(week)
  }
  return out
})

const byDay = computed(() => {
  const map = new Map<string, any[]>()
  for (const item of props.items) {
    if (!item?.startAt) continue
    const d = new Date(item.startAt)
    if (Number.isNaN(d.getTime())) continue
    const key = dateKey(d)
    if (!map.has(key)) map.set(key, [])
    map.get(key)!.push(item)
  }
  return map
})

const eventsFor = (date: Date) => byDay.value.get(dateKey(date)) || []
const isCurrentMonth = (d: Date) => d.getMonth() === cursor.value.getMonth() && d.getFullYear() === cursor.value.getFullYear()
const isToday = (d: Date) => dateKey(d) === dateKey(today)

const timeLabel = (iso?: string | null) => {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleString('id-ID', { hour: '2-digit', minute: '2-digit' })
}
const eventTitle = (e: any) => {
  let t = e.title || ''
  if (e.endAt) t += ` (${timeLabel(e.startAt)} – ${timeLabel(e.endAt)})`
  return t
}

function prevMonth() { cursor.value = new Date(cursor.value.getFullYear(), cursor.value.getMonth() - 1, 1) }
function nextMonth() { cursor.value = new Date(cursor.value.getFullYear(), cursor.value.getMonth() + 1, 1) }
function goToday() { cursor.value = new Date(today.getFullYear(), today.getMonth(), 1) }

function onDayClick(day: { key: string; date: Date }) {
  const dt = new Date(day.date)
  dt.setHours(8, 0, 0, 0)
  emit('create', dt)
}
</script>
