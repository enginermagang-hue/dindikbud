import { dateLocaleTag, tRuntime } from '~/utils/i18n-runtime'

export const AGENDA_CATEGORY_COLORS: Record<string, string> = {
  Rapat: '#2563EB',
  Upacara: '#DC2626',
  'Festival Budaya': '#F97316',
  Workshop: '#7C3AED',
  Sosialisasi: '#059669',
  Kunjungan: '#0284C7',
  Lomba: '#D97706',
  Pelatihan: '#0891B2',
  Seminar: '#4F46E5',
}

const PRIORITY_COLORS: Record<string, string> = {
  mendesak: '#EF4444',
  penting: '#F59E0B',
  biasa: '#2563EB',
}

export function priorityColor(priority?: string | null) {
  return PRIORITY_COLORS[String(priority || '').toLowerCase()] || PRIORITY_COLORS.biasa!
}

export function categoryColor(row: any) {
  const category = String(row?.category || '')
  if (AGENDA_CATEGORY_COLORS[category]) return AGENDA_CATEGORY_COLORS[category]
  if (row?.color) return row.color
  return priorityColor(row?.priority)
}

export function categoryLabel(row: any) {
  return String(row?.category || 'Lainnya').toUpperCase()
}

export function priorityLabel(priority?: string | null) {
  const code = String(priority || '').toLowerCase()
  const key = code === 'mendesak' ? 'urgent' : code === 'penting' ? 'important' : 'normal'
  return tRuntime(`agenda.priority.${key}`)
}

export function statusLabel(status?: string | null) {
  const map: Record<string, string> = {
    terjadwal: 'scheduled',
    berlangsung: 'ongoing',
    selesai: 'done',
    dibatalkan: 'cancelled',
  }
  const key = map[String(status || 'terjadwal')] || 'scheduled'
  return tRuntime(`agenda.status.${key}`)
}

export function statusClass(status?: string | null) {
  const map: Record<string, string> = {
    terjadwal: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    berlangsung: 'bg-blue-50 text-blue-700 border-blue-200',
    selesai: 'bg-slate-100 text-slate-500 border-slate-200',
    dibatalkan: 'bg-red-50 text-red-700 border-red-200',
  }
  return map[String(status || 'terjadwal')] || map.terjadwal!
}

function toDate(input: any): Date | null {
  const d = new Date(input)
  return Number.isNaN(d.getTime()) ? null : d
}

export function monthShort(input: any) {
  const d = toDate(input)
  return d ? d.toLocaleDateString(dateLocaleTag(), { month: 'short' }).replace('.', '').toUpperCase() : ''
}

export function dayOf(input: any) {
  const d = toDate(input)
  return d ? String(d.getDate()).padStart(2, '0') : ''
}

export function dayName(input: any) {
  const d = toDate(input)
  return d ? d.toLocaleDateString(dateLocaleTag(), { weekday: 'long' }) : ''
}

export function formatDateLong(input: any) {
  const d = toDate(input)
  return d
    ? d.toLocaleDateString(dateLocaleTag(), { day: 'numeric', month: 'long', year: 'numeric' })
    : ''
}

export function formatTime(input: any) {
  const d = toDate(input)
  return d ? d.toLocaleTimeString(dateLocaleTag(), { hour: '2-digit', minute: '2-digit' }) : ''
}

export function formatTimeRange(row: any) {
  const start = formatTime(row?.startAt)
  const end = row?.endAt ? formatTime(row.endAt) : ''
  const tz = row?.timezone || 'WITA'
  return end ? `${start} - ${end} ${tz}` : `${start} ${tz}`
}

const DAY_MS = 86_400_000

export function daysUntil(input: any) {
  const d = toDate(input)
  if (!d) return ''
  const today = new Date()
  const startToday = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime()
  const startTarget = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
  const diff = Math.round((startTarget - startToday) / DAY_MS)
  if (diff === 0) return tRuntime('common.today')
  if (diff === 1) return tRuntime('common.tomorrow')
  if (diff > 1) return tRuntime('common.inDays', { n: diff })
  if (diff === -1) return tRuntime('common.yesterday')
  return tRuntime('common.daysAgo', { n: Math.abs(diff) })
}

const TITLE_WORDS = new Set([
  'dr', 'drs', 'dra', 'ir', 'prof', 'h', 'hj', 'drh', 'kh', 'ust',
  'm', 'mpd', 'msi', 'ssn', 'spd', 'sag', 'sos', 'skom', 'st', 'se', 'sh', 'mm', 'mh', 'ma',
])

export function initials(name?: string | null) {
  const parts = String(name || '')
    .replace(/[^\p{L}\s.]/gu, ' ')
    .split(/[\s.]+/)
    .map((p) => p.trim())
    .filter((p) => p && p.length > 1 && !TITLE_WORDS.has(p.toLowerCase()))
  if (!parts.length) return '—'
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase()
  return (parts[0]![0]! + parts[parts.length - 1]![0]!).toUpperCase()
}

export function mapsHref(row: any) {
  if (row?.mapsLink) return row.mapsLink
  const q = row?.location ? encodeURIComponent(row.location) : ''
  return q ? `https://www.google.com/maps/search/?api=1&query=${q}` : ''
}

function icsDate(input: any) {
  const d = toDate(input)
  if (!d) return ''
  return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
}

function icsEscape(text?: string | null) {
  return String(text || '').replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;')
}

export function googleCalendarUrl(row: any) {
  const start = toDate(row?.startAt)
  const end = toDate(row?.endAt) || (start ? new Date(start.getTime() + 3_600_000) : null)
  if (!start) return ''
  const dates = end ? `${icsDate(start)}/${icsDate(end)}` : `${icsDate(start)}/${icsDate(start)}`
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: String(row?.title || ''),
    dates,
    details: String(row?.description || ''),
    location: String(row?.location || ''),
  })
  return `https://calendar.google.com/calendar/render?${params.toString()}`
}

export function buildIcs(events: any[], calendarName = 'Agenda Disdikbud NTT') {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Disdikbud NTT//Agenda//ID',
    `X-WR-CALNAME:${icsEscape(calendarName)}`,
  ]
  for (const row of events) {
    if (!row?.startAt) continue
    const start = icsDate(row.startAt)
    const end = row.endAt ? icsDate(row.endAt) : icsDate(new Date(new Date(row.startAt).getTime() + 3_600_000))
    lines.push(
      'BEGIN:VEVENT',
      `UID:agenda-${row.id}@disdikbud-ntt`,
      `DTSTAMP:${icsDate(new Date())}`,
      `DTSTART:${start}`,
      `DTEND:${end}`,
      `SUMMARY:${icsEscape(row.title)}`,
      `DESCRIPTION:${icsEscape(row.description)}`,
      `LOCATION:${icsEscape(row.location)}`,
      'END:VEVENT',
    )
  }
  lines.push('END:VCALENDAR')
  return lines.join('\r\n')
}

export function downloadIcs(events: any[], fileName = 'agenda-disdikbud-ntt.ics') {
  if (typeof window === 'undefined') return
  const blob = new Blob([buildIcs(events)], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = fileName
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
