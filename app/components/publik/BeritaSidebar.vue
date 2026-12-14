<template>
  <div class="space-y-4 min-w-0">
    <!-- Share -->
    <div class="rounded-[16px] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm no-print">
      <div class="text-[11px] font-black tracking-widest text-[var(--text-muted)] mb-3">BAGIKAN ARTIKEL</div>
      <ShareBar :title="title" compact @notify="$emit('notify', $event)" />
    </div>

    <!-- Populer -->
    <div v-if="popular.length" class="rounded-[16px] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm">
      <h3 class="font-bold text-[13.5px] text-[var(--text)] mb-3 flex items-center gap-1.5">
        <span class="w-1 h-4 rounded-full bg-[#2563EB]"></span>
        Berita Populer
      </h3>
      <div class="space-y-3">
        <NuxtLink
          v-for="(row, i) in popular"
          :key="row.id"
          :to="localePath('/berita/' + row.slug)"
          class="group flex gap-2.5"
        >
          <span class="shrink-0 w-5 text-[15px] font-black leading-none text-[var(--text-muted)] group-hover:text-[#2563EB] transition">{{ String(i + 1).padStart(2, '0') }}</span>
          <div class="min-w-0">
            <h4 class="text-[12.5px] font-semibold leading-snug text-[var(--text)] line-clamp-2 group-hover:text-[#2563EB] transition">{{ row.title }}</h4>
            <div class="mt-1 flex items-center gap-1.5 text-[10.5px] text-[var(--text-secondary)]">
              <span>{{ formatViews(row.views) }} dibaca</span>
              <span v-if="(row.trend || 0) > 0" class="inline-flex items-center gap-0.5 font-bold text-emerald-600">
                <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="m6 15 6-6 6 6"/></svg>
                NAIK
              </span>
            </div>
          </div>
        </NuxtLink>
      </div>
    </div>

    <!-- Kategori -->
    <div v-if="categories.length" class="rounded-[16px] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm">
      <h3 class="font-bold text-[13.5px] text-[var(--text)] mb-3">Kategori</h3>
      <div class="flex flex-wrap gap-1.5">
        <NuxtLink
          v-for="cat in categories"
          :key="cat.name"
          :to="localePath('/berita?kategori=' + encodeURIComponent(cat.name))"
          class="px-2.5 py-1.5 rounded-full bg-[var(--surface-2)] text-[11.5px] font-semibold text-[var(--text-secondary)] hover:bg-[#0F172A] hover:text-white transition inline-flex items-center gap-1.5"
        >
          {{ cat.name }}
          <span class="px-1.5 py-0.5 rounded-full bg-white/20 text-[10px]">{{ cat.count }}</span>
        </NuxtLink>
      </div>
    </div>

    <!-- Agenda -->
    <div v-if="showAgenda && agenda.length" class="rounded-[16px] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm">
      <h3 class="font-bold text-[13.5px] text-[var(--text)] mb-3">Agenda Terdekat</h3>
      <div class="space-y-2.5">
        <NuxtLink
          v-for="item in agenda"
          :key="item.id"
          :to="localePath('/agenda')"
          class="group flex gap-2.5 p-2 -m-2 rounded-xl hover:bg-[var(--surface-2)] transition"
        >
          <div class="shrink-0 w-11 rounded-lg bg-[#0F4C75] text-white text-center py-1.5">
            <div class="text-[15px] font-black leading-none">{{ dayOf(item.startAt) }}</div>
            <div class="text-[8.5px] font-bold tracking-widest uppercase opacity-80 mt-0.5">{{ monthAbbr(item.startAt) }}</div>
          </div>
          <div class="min-w-0">
            <h4 class="text-[12.5px] font-semibold leading-snug text-[var(--text)] line-clamp-2 group-hover:text-[#2563EB] transition">{{ item.title }}</h4>
            <div class="mt-0.5 text-[10.5px] text-[var(--text-secondary)] truncate">{{ agendaTime(item) }}</div>
          </div>
        </NuxtLink>
      </div>
    </div>

    <!-- Pengumuman -->
    <div v-if="showPengumuman && announcements.length" class="rounded-[16px] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm">
      <div class="flex items-center justify-between mb-3">
        <h3 class="font-bold text-[13.5px] text-[var(--text)] flex items-center gap-1.5">
          <span class="w-1 h-4 rounded-full bg-amber-500"></span>
          {{ $t('pengumuman.sidebarTitle') }}
        </h3>
        <NuxtLink :to="localePath('/pengumuman')" class="text-[10.5px] font-bold text-[#2563EB] hover:underline">{{ $t('pengumuman.viewAll') }}</NuxtLink>
      </div>
      <div class="space-y-2.5">
        <NuxtLink
          v-for="item in announcements"
          :key="item.id"
          :to="localePath('/pengumuman/' + item.id)"
          class="group block p-2 -m-2 rounded-xl hover:bg-[var(--surface-2)] transition"
        >
          <div v-if="item.prioritas === 'MENDESAK' || item.prioritas === 'PENTING'" class="flex items-center gap-1.5 mb-1">
            <span
              class="text-[9px] font-black px-1.5 py-0.5 rounded"
              :class="item.prioritas === 'MENDESAK' ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-700'"
            >
              {{ item.prioritas === 'MENDESAK' ? $t('pengumuman.urgent') : $t('pengumuman.important') }}
            </span>
          </div>
          <h4 class="text-[12.5px] font-semibold leading-snug text-[var(--text)] line-clamp-2 group-hover:text-[#2563EB] transition">{{ item.title }}</h4>
          <div class="mt-0.5 text-[10.5px] text-[var(--text-secondary)]">{{ announcementDate(item) }}</div>
        </NuxtLink>
      </div>
    </div>

    <!-- Galeri -->
    <div v-if="photos.length" class="rounded-[16px] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm">
      <div class="flex items-center justify-between mb-3">
        <h3 class="font-bold text-[13.5px] text-[var(--text)]">Galeri Terkait</h3>
        <NuxtLink :to="localePath('/galeri')" class="text-[10.5px] font-bold text-[#2563EB] hover:underline">Lihat Semua</NuxtLink>
      </div>
      <div class="grid grid-cols-2 gap-2">
        <NuxtLink
          v-for="photo in photos"
          :key="photo.id"
          :to="localePath('/galeri')"
          class="group relative rounded-xl overflow-hidden h-[68px] block"
        >
          <img
            v-if="photo.driveFileId"
            :src="`/api/media/${photo.driveFileId}`"
            :alt="photo.title || photo.albumTitle || 'Foto'"
            class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
          <div v-else class="w-full h-full" :class="gradientClass(photo.albumTitle || '')"></div>
          <div class="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"></div>
          <span class="absolute bottom-1.5 left-2 right-2 text-[9.5px] font-bold text-white leading-tight line-clamp-1">
            {{ photo.title || photo.albumTitle || 'Galeri' }}
          </span>
        </NuxtLink>
      </div>
    </div>

    <!-- Newsletter -->
    <div class="relative rounded-[18px] overflow-hidden bg-gradient-to-br from-[#0F4C75] to-[#2563EB] p-4 text-white no-print">
      <div class="absolute inset-0 tenun-pattern opacity-60"></div>
      <div class="relative">
        <h3 class="font-bold text-[13.5px] flex items-center gap-1.5">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></svg>
          Dapatkan Berita Terbaru
        </h3>
        <p class="mt-1 text-[11px] leading-4 text-blue-100/90">
          Langganan newsletter {{ dinasName }}, info pendidikan &amp; kebudayaan langsung ke email.
        </p>
        <form class="mt-3 flex gap-1.5" @submit.prevent="subscribe">
          <input
            v-model="email"
            type="email"
            name="email-newsletter"
            aria-label="Email newsletter"
            placeholder="Email Anda"
            class="flex-1 min-w-0 h-9 px-3 rounded-full bg-white text-[12px] text-slate-700 placeholder:text-slate-400 outline-none"
          />
          <button type="submit" class="h-9 px-3.5 rounded-full bg-[#F59E0B] text-[#0F172A] text-[11.5px] font-black hover:bg-[#FBBF24] transition disabled:opacity-60" :disabled="subscribing">
            Subscribe
          </button>
        </form>
        <p class="mt-2 text-[10px] text-blue-100/80" :class="newsletterError ? 'text-red-200' : ''">
          {{ newsletterMessage || 'Update mingguan • Gratis, tanpa spam' }}
        </p>
      </div>
    </div>

    <!-- Tag -->
    <div v-if="tags.length" class="rounded-[16px] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm">
      <h3 class="font-bold text-[13.5px] text-[var(--text)] mb-2.5">Tag Populer</h3>
      <div class="flex flex-wrap gap-1.5">
        <NuxtLink
          v-for="tag in tags"
          :key="tag"
          :to="localePath('/berita?search=' + encodeURIComponent(tag))"
          class="px-2.5 py-1 rounded-full bg-[var(--bg)] border border-[var(--border)] text-[10.5px] font-semibold text-[var(--text-secondary)] hover:border-blue-300 hover:text-blue-600 transition"
        >
          #{{ tag }}
        </NuxtLink>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import ShareBar from '~/components/publik/ShareBar.vue'

const props = withDefaults(defineProps<{
  title?: string
  popular?: any[]
  tags?: string[]
  dinasName?: string
}>(), {
  title: '',
  popular: () => [],
  tags: () => [],
  dinasName: 'Disdikbud NTT',
})

defineEmits<{
  (e: 'notify', message: string): void
}>()

const localePath = useLocalePath()

// Widget dirender saat SSR (lazy hanya menunda blokir navigasi klien) agar
// sidebar tidak kosong lalu "melompat" setelah hidrasi.
const { data: kategoriData } = await useFetch<any[]>('/api/kategori', { lazy: true })
const { data: agendaData } = await useFetch<any[]>('/api/agenda?upcoming=true&showInPublic=true&limit=3', { lazy: true })
const { data: galleryData } = await useFetch<any[]>('/api/galeri?status=aktif&limit=4', { lazy: true })
const { data: pengumumanData } = await useFetch<any[]>('/api/pengumuman?status=Aktif&limit=12', { lazy: true })

const { isEnabled } = useModules()
const showAgenda = computed(() => isEnabled('agenda'))
const showPengumuman = computed(() => isEnabled('pengumuman'))

const categories = computed(() =>
  (kategoriData.value || [])
    .filter((k: any) => (k.status || 'Aktif') === 'Aktif' && Number(k.publishedCount ?? k.count) > 0)
    .map((k: any) => ({ name: k.name as string, count: Number(k.publishedCount ?? k.count) }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8),
)
const agenda = computed(() => (agendaData.value || []).slice(0, 3))
const photos = computed(() => (galleryData.value || []).slice(0, 4))

// Pengumuman penting didahulukan, lalu terbaru; yang kadaluarsa disembunyikan.
const announcements = computed(() => {
  const rank = (p: string) => (p === 'MENDESAK' ? 0 : p === 'PENTING' ? 1 : 2)
  return (pengumumanData.value || [])
    .filter((r: any) => !r?.hidePublic)
    .sort((a: any, b: any) => {
      const d = rank(a?.prioritas) - rank(b?.prioritas)
      if (d !== 0) return d
      const ta = new Date(a?.publishedAt || a?.createdAt || 0).getTime() || 0
      const tb = new Date(b?.publishedAt || b?.createdAt || 0).getTime() || 0
      return tb - ta
    })
    .slice(0, 3)
})

function announcementDate(row: any) {
  const base = row?.publishedAt || row?.createdAt
  if (!base) return ''
  const d = new Date(base)
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString(dateLocaleTag(), { day: '2-digit', month: 'short', year: 'numeric' })
}

const email = ref('')
const subscribing = ref(false)
const newsletterMessage = ref('')
const newsletterError = ref(false)

async function subscribe() {
  if (!email.value.trim() || subscribing.value) return
  subscribing.value = true
  newsletterMessage.value = ''
  newsletterError.value = false
  try {
    const res = await $fetch<{ message?: string }>('/api/newsletter', {
      method: 'POST',
      body: { email: email.value.trim(), source: 'berita-detail' },
    })
    newsletterMessage.value = res?.message || 'Berhasil berlangganan'
    email.value = ''
  } catch (e: any) {
    newsletterError.value = true
    newsletterMessage.value = e?.data?.statusMessage || 'Gagal berlangganan, coba lagi.'
  } finally {
    subscribing.value = false
  }
}

function formatViews(n: any) {
  const v = Number(n) || 0
  if (v >= 1000) return (v / 1000).toFixed(1).replace('.0', '') + 'K'
  return String(v)
}

function dayOf(input: any) {
  const d = new Date(input)
  return Number.isNaN(d.getTime()) ? '--' : String(d.getDate()).padStart(2, '0')
}

function monthAbbr(input: any) {
  const d = new Date(input)
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString(dateLocaleTag(), { month: 'short' }).toUpperCase()
}

function agendaTime(item: any) {
  const d = new Date(item.startAt)
  const time = Number.isNaN(d.getTime()) ? '' : d.toLocaleTimeString(dateLocaleTag(), { hour: '2-digit', minute: '2-digit' })
  const loc = item.location || item.linkOnline || ''
  return [time, loc].filter(Boolean).join(' • ')
}

function gradientClass(seed: string) {
  let h = 0
  for (let i = 0; i < (seed || '').length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0
  return [
    'bg-gradient-to-br from-[#0F4C75] to-[#2563EB]',
    'bg-gradient-to-br from-[#334155] to-[#0F172A]',
    'bg-gradient-to-br from-[#15803D] to-[#10B981]',
    'bg-gradient-to-br from-[#6D28D9] to-[#9333EA]',
    'bg-gradient-to-br from-[#B45309] to-[#F59E0B]',
    'bg-gradient-to-br from-[#B91C1C] to-[#F97316]',
  ][h % 6]
}
</script>
