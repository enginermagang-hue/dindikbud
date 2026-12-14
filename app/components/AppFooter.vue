<template>
  <footer class="bg-ink text-slate-300">
    <div class="container-page pt-12 pb-6">
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8">
        <!-- Identity -->
        <div class="lg:col-span-4">
          <div class="flex items-center gap-2.5">
            <div class="w-10 h-10 rounded-xl bg-brand-700 grid place-items-center overflow-hidden">
              <img v-if="info.logo_url" :src="info.logo_url" alt="Logo" class="w-full h-full object-contain bg-white p-1" />
              <svg v-else class="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="m2 9 10-5 10 5-10 5L2 9Z"/><path d="M6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5"/><path d="M22 9v6"/></svg>
            </div>
            <div>
              <div class="font-black text-white text-[14px] leading-none">{{ info.singkatan || 'DISDIKBUD NTT' }}</div>
              <div class="text-[9px] tracking-[0.16em] opacity-70 mt-1">{{ info.provinsi || $t('site.province') }}</div>
            </div>
          </div>
          <p class="mt-4 text-[12.5px] leading-relaxed opacity-80">{{ info.deskripsi_pendek || $t('footer.description') }}</p>
          <div class="mt-4 space-y-2 text-[12.5px]">
            <div class="flex gap-2">
              <svg class="w-4 h-4 shrink-0 opacity-60 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 6-9 12-9 12S3 16 3 10a9 9 0 0 1 18 0Z"/><circle cx="12" cy="10" r="3"/></svg>
              <span>{{ info.alamat || 'Jl. Polisi Militer No.2 Oebobo, Kupang 85111' }}</span>
            </div>
            <div v-if="info.telepon" class="flex gap-2">
              <svg class="w-4 h-4 shrink-0 opacity-60 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2 4.2 2 2 0 0 1 4 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.8 2Z"/></svg>
              <a :href="`tel:${info.telepon}`" class="hover:text-white">{{ info.telepon }}</a>
            </div>
            <div class="flex gap-2">
              <svg class="w-4 h-4 shrink-0 opacity-60 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></svg>
              <a :href="`mailto:${info.email_kontak || 'disdikbud@nttprov.go.id'}`" class="hover:text-white break-all">{{ info.email_kontak || 'disdikbud@nttprov.go.id' }}</a>
            </div>
            <div class="flex gap-2">
              <svg class="w-4 h-4 shrink-0 opacity-60 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
              <span>{{ hoursLabel }}</span>
            </div>
          </div>
          <div class="mt-5 flex items-center gap-2">
            <a
              v-for="s in socialList"
              :key="s.platform + s.url"
              :href="s.url"
              target="_blank"
              rel="noopener"
              class="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 grid place-items-center transition"
              :aria-label="s.platform"
            >
              <SocialIcon :platform="s.platform" class="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        <!-- Profil -->
        <div class="lg:col-span-2">
          <div class="font-bold text-white text-[12px] tracking-widest mb-4">{{ $t('footer.profile') }}</div>
          <div class="flex flex-col gap-2 text-[12.5px]">
            <NuxtLink :to="localePath('/visi-misi')" class="hover:text-white hover:translate-x-1 transition inline-block">{{ $t('nav.visiMisi') }}</NuxtLink>
            <NuxtLink :to="localePath('/sejarah')" class="hover:text-white hover:translate-x-1 transition inline-block">{{ $t('nav.history') }}</NuxtLink>
            <NuxtLink :to="localePath('/struktur-organisasi')" class="hover:text-white hover:translate-x-1 transition inline-block">{{ $t('nav.structure') }}</NuxtLink>
            <NuxtLink :to="localePath('/tugas-fungsi')" class="hover:text-white hover:translate-x-1 transition inline-block">{{ $t('nav.duties') }}</NuxtLink>
            <NuxtLink :to="localePath('/struktur-organisasi')" class="hover:text-white hover:translate-x-1 transition inline-block">{{ $t('footer.officials') }}</NuxtLink>
            <NuxtLink :to="localePath('/') + '#sambutan'" class="hover:text-white hover:translate-x-1 transition inline-block">{{ $t('footer.welcome') }}</NuxtLink>
          </div>
        </div>

        <!-- Layanan -->
        <div class="lg:col-span-2">
          <div class="font-bold text-white text-[12px] tracking-widest mb-4">{{ $t('footer.services') }}</div>
          <div class="flex flex-col gap-2 text-[12.5px]">
            <NuxtLink :to="localePath('/berita')" class="hover:text-white hover:translate-x-1 transition inline-block">{{ $t('footer.news') }}</NuxtLink>
            <NuxtLink v-if="isEnabled('pengumuman')" :to="localePath('/pengumuman')" class="hover:text-white hover:translate-x-1 transition inline-block">{{ $t('nav.announcements') }}</NuxtLink>
            <NuxtLink v-if="isEnabled('agenda')" :to="localePath('/agenda')" class="hover:text-white hover:translate-x-1 transition inline-block">{{ $t('nav.agenda') }}</NuxtLink>
            <NuxtLink :to="localePath('/galeri')" class="hover:text-white hover:translate-x-1 transition inline-block">{{ $t('nav.gallery') }}</NuxtLink>
            <NuxtLink v-if="isEnabled('unduhan')" :to="localePath('/unduhan')" class="hover:text-white hover:translate-x-1 transition inline-block">{{ $t('footer.downloads') }}</NuxtLink>
            <NuxtLink v-if="isEnabled('layanan')" :to="localePath('/layanan')" class="hover:text-white hover:translate-x-1 transition inline-block">{{ $t('nav.services') }}</NuxtLink>
            <a :href="hrefFor(info.ppid_url || '/ppid')" class="hover:text-white hover:translate-x-1 transition inline-block">PPID</a>
            <NuxtLink :to="localePath('/kontak')" class="hover:text-white hover:translate-x-1 transition inline-block">{{ $t('nav.contact') }}</NuxtLink>
          </div>
        </div>

        <!-- Office & newsletter -->
        <div class="lg:col-span-4">
          <div class="font-bold text-white text-[12px] tracking-widest mb-4">{{ $t('footer.office') }}</div>
          <div class="rounded-xl overflow-hidden border border-white/10 bg-white/5">
            <div v-if="mapsEmbed" class="h-[108px] [&_iframe]:w-full [&_iframe]:h-full [&_iframe]:border-0" v-html="mapsEmbed"></div>
            <div v-else class="h-[108px] grid place-items-center text-center px-3">
              <div>
                <svg class="w-6 h-6 mx-auto mb-1.5 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 6-9 12-9 12S3 16 3 10a9 9 0 0 1 18 0Z"/><circle cx="12" cy="10" r="3"/></svg>
                <div class="text-[12px] font-semibold text-white">{{ $t('footer.mapTitle') }}</div>
                <div class="text-[10px] opacity-50">{{ info.koordinat_lat || '-10.1772' }}, {{ info.koordinat_lng || '123.6070' }}</div>
              </div>
            </div>
          </div>

          <div id="newsletter" v-if="newsletterEnabled" class="mt-4 scroll-mt-24">
            <div class="text-[12px] font-bold text-white mb-2">{{ info.newsletter_title || $t('footer.newsletter') }}</div>
            <form class="flex gap-2" @submit.prevent="subscribe">
              <input
                v-model="email"
                type="email"
                required
                :placeholder="$t('footer.emailPlaceholder')"
                class="flex-1 h-9 rounded-full bg-white/10 border border-white/10 px-3.5 text-[12px] text-white placeholder:text-white/40 outline-none focus:border-accent"
              />
              <button
                type="submit"
                :disabled="subscribing"
                class="h-9 px-4 rounded-full bg-accent text-white text-[12px] font-bold hover:bg-accent-dark transition disabled:opacity-60"
              >
                {{ subscribing ? '...' : $t('footer.subscribe') }}
              </button>
            </form>
            <p class="mt-2 text-[10.5px] opacity-50">{{ newsletterMessage || $t('footer.newsletterHint') }}</p>
          </div>
        </div>
      </div>

      <!-- Bottom -->
      <div class="mt-10 pt-5 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-3 text-[11.5px]">
        <div class="flex flex-wrap items-center justify-center md:justify-start gap-x-2 gap-y-1 opacity-80 text-center md:text-left">
          <span>© {{ new Date().getFullYear() }} {{ info.nama_resmi || info.nama_dinas || 'Disdikbud NTT' }}</span>
          <span class="hidden md:inline opacity-30">|</span>
          <span class="flex items-center gap-1">{{ $t('footer.visitorsToday') }} {{ formatCount(stats?.today) }}</span>
          <span class="opacity-30">•</span>
          <span>{{ $t('footer.visitorsTotal') }} {{ formatCount(stats?.total) }}</span>
        </div>
        <div class="flex items-center gap-4 opacity-80">
          <NuxtLink :to="localePath('/kebijakan-privasi')" class="hover:text-white">{{ $t('footer.privacy') }}</NuxtLink>
          <NuxtLink :to="localePath('/sitemap')" class="hover:text-white">{{ $t('footer.sitemap') }}</NuxtLink>
          <span class="flex items-center gap-1">
            <svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20Z"/></svg>
            {{ (info.domain_website || 'disdikbud.nttprov.go.id').replace(/^https?:\/\//, '') }}
          </span>
        </div>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
const localePath = useLocalePath()
const { t } = useI18n()
const { isEnabled } = useModules()
const { data: settingsData } = await useFetch<any>('/api/settings')
const { data: stats } = await useFetch<any>('/api/stats/public')
const info = computed(() => settingsData.value || {})
const mapsEmbed = computed(() => safeMapsEmbed(info.value.maps_embed_url))
const newsletterEnabled = computed(() => (info.value.newsletter_enabled ?? 'true') !== 'false')

const socialList = computed<any[]>(() => {
  try {
    const parsed = JSON.parse(info.value.social_media_json || '[]')
    return Array.isArray(parsed) ? parsed.filter((s: any) => s?.url) : []
  } catch {
    return []
  }
})

const HARI_INDEX: Record<string, number> = {
  minggu: 0, senin: 1, selasa: 2, rabu: 3, kamis: 4, jumat: 5, sabtu: 6,
}

function dayName(raw: unknown) {
  const idx = HARI_INDEX[String(raw || '').trim().toLowerCase()]
  if (idx === undefined) return String(raw || '')
  // 7 Januari 2024 adalah hari Minggu.
  return new Intl.DateTimeFormat(dateLocaleTag(), { weekday: 'long' }).format(new Date(2024, 0, 7 + idx))
}

const hoursLabel = computed(() => {
  const fallback = t('footer.hoursFallback')
  try {
    const rows = JSON.parse(info.value.jam_operasional_json || '[]')
    const active = (Array.isArray(rows) ? rows : []).filter((r: any) => r?.aktif && r?.mulai && r?.selesai)
    if (!active.length) return fallback
    const start = active.map((r: any) => r.mulai).sort()[0]
    const end = active.map((r: any) => r.selesai).sort().slice(-1)[0]
    const days = active.map((r: any) => dayName(r.hari)).filter(Boolean)
    const dayLabel = days.length > 1 ? `${days[0]}–${days[days.length - 1]}` : (days[0] || '')
    return dayLabel ? `${dayLabel} ${start}–${end} WITA` : `${start}–${end} WITA`
  } catch {
    return fallback
  }
})

const email = ref('')
const subscribing = ref(false)
const newsletterMessage = ref('')

async function subscribe() {
  if (!email.value.trim()) return
  subscribing.value = true
  newsletterMessage.value = ''
  try {
    const res: any = await $fetch('/api/newsletter', { method: 'POST', body: { email: email.value.trim(), source: 'footer' } })
    newsletterMessage.value = res?.message || 'Berhasil berlangganan'
    email.value = ''
  } catch (e: any) {
    newsletterMessage.value = e?.data?.statusMessage || 'Gagal berlangganan'
  } finally {
    subscribing.value = false
  }
}

function formatCount(n: any) {
  const v = Number(n) || 0
  if (v >= 1_000_000) return (v / 1_000_000).toFixed(1).replace('.0', '') + 'M'
  if (v >= 1000) return (v / 1000).toFixed(1).replace('.0', '') + 'K'
  return String(v)
}

function hrefFor(url: string) {
  if (/^(https?:|mailto:|tel:)/i.test(url)) return url
  return localePath(url)
}
</script>
