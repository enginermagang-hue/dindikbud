<template>
  <div>
    <!-- Top utility bar -->
    <div class="w-full bg-ink text-white text-[11px] leading-[1.2] tracking-wide transition-all duration-300" :class="isFixed ? 'fixed top-0 inset-x-0 z-50 shadow-sm animate-slide-down' : ''">
      <div class="container-page h-[var(--header-bar)] flex items-center justify-between gap-2">
        <div class="hidden md:flex items-center gap-4 truncate">
          <span class="flex items-center gap-1.5">
            <svg class="w-3 h-3 opacity-70" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 6-9 12-9 12S3 16 3 10a9 9 0 0 1 18 0Z"/><circle cx="12" cy="10" r="3"/></svg>
            {{ info.alamat || 'Jl. Polisi Militer No.2 Oebobo, Kupang 85111' }}
          </span>
          <span class="opacity-30">|</span>
          <a v-if="info.telepon" :href="`tel:${info.telepon}`" class="flex items-center gap-1.5 hover:text-white/80">
            <svg class="w-3 h-3 opacity-70" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2 4.2 2 2 0 0 1 4 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.8 2Z"/></svg>
            {{ info.telepon }}
          </a>
          <span class="flex items-center gap-1.5">
            <svg class="w-3 h-3 opacity-70" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></svg>
            {{ info.email_kontak || 'disdikbud@nttprov.go.id' }}
          </span>
          <span class="hidden lg:flex items-center gap-1.5">
            <svg class="w-3 h-3 opacity-70" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
            {{ hoursLabel }}
          </span>
        </div>

        <div class="flex items-center gap-3 ml-auto">
          <div class="flex items-center gap-2">
            <span class="opacity-60 hidden sm:inline">{{ $t('header.follow') }}</span>
            <a
              v-for="s in socialTop"
              :key="s.platform + s.url"
              :href="s.url"
              target="_blank"
              rel="noopener"
              class="w-5 h-5 rounded-full bg-white/10 hover:bg-white/20 grid place-items-center transition"
              :aria-label="s.platform"
            >
              <SocialIcon :platform="s.platform" class="w-2.5 h-2.5" />
            </a>
          </div>
          <div class="h-4 w-px bg-white/15 hidden sm:block"></div>
          <details class="relative group">
            <summary class="list-none cursor-pointer flex items-center gap-1 opacity-90 hover:opacity-100">
              <span class="px-2 py-0.5 rounded bg-white/10 uppercase">{{ locale }}</span>
              <svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m6 9 6 6 6-6"/></svg>
            </summary>
            <div class="absolute right-0 mt-2 bg-[var(--surface)] text-[var(--text-secondary)] rounded-lg shadow-lg border border-[var(--border)] min-w-[9rem] z-50 hidden group-open:block overflow-hidden">
              <NuxtLink
                v-for="loc in availableLocales"
                :key="loc.code"
                :to="switchLocalePath(loc.code)"
                class="block px-3 py-2 text-[12px] hover:bg-[var(--surface-2)]"
                @click="rememberLocale(loc.code)"
              >
                {{ loc.name }}
              </NuxtLink>
            </div>
          </details>
          <div class="h-4 w-px bg-white/15 hidden sm:block"></div>
          <ThemeToggle variant="light" />
          <div class="h-4 w-px bg-white/15 hidden sm:block"></div>
          <div class="flex items-center gap-1">
            <span class="opacity-60 text-[10px]">A</span>
            <button type="button" class="w-5 h-5 rounded bg-white/10 hover:bg-white/20 transition" :aria-label="$t('a11y.decreaseText')" @click="changeFont(-1)">-</button>
            <button type="button" class="w-5 h-5 rounded bg-white/10 hover:bg-white/20 transition" :aria-label="$t('a11y.increaseText')" @click="changeFont(1)">+</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Main header -->
    <header class="bg-[var(--surface)]/95 backdrop-blur shadow-sm border-b border-[var(--border)] transition-all duration-300" :class="isFixed ? 'fixed top-[var(--header-bar)] inset-x-0 z-40 animate-slide-down' : 'sticky top-0 z-40'">
      <div class="container-page">
        <div class="flex items-center justify-between gap-4 h-[var(--header-main)]">
          <NuxtLink :to="localePath('/')" class="flex items-center gap-2.5 shrink-0">
            <div class="w-11 h-11 rounded-xl bg-brand-700 grid place-items-center overflow-hidden shrink-0 shadow-sm">
              <img v-if="info.logo_url" :src="info.logo_url" alt="Logo" class="w-full h-full object-contain bg-white p-1" />
              <svg v-else class="w-6 h-6 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="m2 9 10-5 10 5-10 5L2 9Z"/><path d="M6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5"/><path d="M22 9v6"/></svg>
            </div>
            <div class="min-w-0 xs:hidden hidden sm:block">
              <div class="flex items-center gap-1.5">
                <span class="font-extrabold tracking-tight text-[15px] text-brand-700 leading-none">{{ info.singkatan || 'DISDIKBUD NTT' }}</span>
                <span class="text-[8px] px-1 py-0.5 rounded bg-accent text-white font-bold tracking-widest leading-none">{{ $t('header.official') }}</span>
              </div>
              <div class="text-[9.5px] font-semibold tracking-[0.16em] text-[var(--text-secondary)] mt-1 truncate">{{ info.provinsi || $t('site.province') }}</div>
              <div class="text-[10px] italic text-brand-700/70 -mt-0.5 hidden sm:block truncate">{{ info.tagline || $t('header.taglineFallback') }}</div>
            </div>
          </NuxtLink>

          <!-- Desktop nav -->
          <nav class="hidden lg:flex items-center gap-0.5">
            <div v-for="item in navItems" :key="item.labelKey" class="relative group">
              <NuxtLink
                :to="itemHref(item)"
                class="px-3 py-6 text-[13px] font-semibold flex items-center gap-1 border-b-2 transition whitespace-nowrap"
                :class="isActive(item) ? 'border-brand-700 text-brand-700' : 'border-transparent text-[var(--text-secondary)] hover:text-brand-700 hover:border-brand-200'"
              >
                {{ $t(item.labelKey) }}
                <svg v-if="item.children" class="w-3 h-3 opacity-60" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m6 9 6 6 6-6"/></svg>
              </NuxtLink>
              <div
                v-if="item.children"
                class="absolute left-0 top-full pt-2 hidden group-hover:block group-focus-within:block z-50"
              >
                <div class="bg-[var(--surface)] border border-[var(--border)] rounded-xl shadow-xl py-2 min-w-[13rem] overflow-hidden">
                  <NuxtLink
                    v-for="child in item.children"
                    :key="child.labelKey + (child.query ? JSON.stringify(child.query) : '')"
                    :to="itemHref(child)"
                    class="block px-4 py-2 text-[13px] text-[var(--text-secondary)] hover:bg-[var(--surface-2)] hover:text-brand-700"
                  >
                    {{ $t(child.labelKey) }}
                  </NuxtLink>
                </div>
              </div>
            </div>
          </nav>

          <div class="flex items-center gap-2 shrink-0">
            <button
              type="button"
              class="w-9 h-9 rounded-full grid place-items-center text-[var(--text-secondary)] hover:bg-[var(--surface-2)] transition"
              :aria-label="$t('a11y.search')"
              @click="openSearch"
            >
              <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
            </button>
            <a
              :href="hrefFor(info.ppid_url || '/ppid')"
              class="h-9 px-4 rounded-full bg-brand-700 text-white text-[13px] font-semibold hover:bg-brand-800 transition shadow-sm flex items-center"
            >
              PPID
            </a>
            <button
              type="button"
              class="lg:hidden w-9 h-9 rounded-full grid place-items-center text-[var(--text)] hover:bg-[var(--surface-2)]"
              :aria-label="mobileOpen ? $t('a11y.close') : $t('a11y.menu')"
              @click="mobileOpen = !mobileOpen"
            >
              <svg v-if="!mobileOpen" class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
              <svg v-else class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18M6 6l12 12"/></svg>
            </button>
          </div>
        </div>

        <!-- Mobile menu -->
        <div v-show="mobileOpen" class="lg:hidden pb-4 border-t border-[var(--border)] pt-2">
          <div class="flex flex-col">
            <div v-for="item in navItems" :key="item.labelKey">
              <div class="flex items-center justify-between">
                <NuxtLink
                  :to="itemHref(item)"
                  class="flex-1 px-3 py-2.5 rounded-lg text-[14px] font-semibold"
                  :class="isActive(item) ? 'text-brand-700 bg-brand-50' : 'text-[var(--text)]'"
                  @click="closeMobile"
                >
                  {{ $t(item.labelKey) }}
                </NuxtLink>
                <button
                  v-if="item.children"
                  type="button"
                  class="px-3 py-2.5 text-[var(--text-secondary)]"
                  :aria-label="$t('a11y.openSubmenu', { label: $t(item.labelKey) })"
                  @click="mobileSub = mobileSub === item.labelKey ? null : item.labelKey"
                >
                  <svg class="w-4 h-4 transition-transform" :class="mobileSub === item.labelKey ? 'rotate-180' : ''" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m6 9 6 6 6-6"/></svg>
                </button>
              </div>
              <div v-if="item.children && mobileSub === item.labelKey" class="pl-4 flex flex-col gap-0.5 mb-1">
                <NuxtLink
                  v-for="child in item.children"
                  :key="child.labelKey + (child.query ? JSON.stringify(child.query) : '')"
                  :to="itemHref(child)"
                  class="px-3 py-2 rounded-lg text-[13px] text-[var(--text-secondary)] hover:bg-[var(--surface-2)]"
                  @click="closeMobile"
                >
                  {{ $t(child.labelKey) }}
                </NuxtLink>
              </div>
            </div>
          </div>
          <div class="mt-3 flex items-center gap-2 px-3">
            <a :href="hrefFor(info.lapor_url || '/kontak')" class="flex-1 h-9 rounded-full border border-[var(--border)] text-[13px] font-semibold grid place-items-center">
              {{ $t('nav.complaint') }}
            </a>
            <a :href="hrefFor(info.ppid_url || '/ppid')" class="flex-1 h-9 rounded-full bg-brand-700 text-white text-[13px] font-semibold grid place-items-center">
              PPID
            </a>
          </div>
        </div>
      </div>
    </header>

    <div v-if="isFixed" class="h-[var(--header-h)]" aria-hidden="true"></div>

    <!-- Search overlay -->
    <Teleport to="body">
      <div v-if="searchOpen" class="fixed inset-0 z-[70]">
        <div class="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" @click="searchOpen = false"></div>
        <div ref="searchPanel" role="dialog" aria-modal="true" :aria-label="$t('a11y.search')" tabindex="-1" class="relative max-w-2xl mx-auto mt-24 px-4">
          <form class="bg-[var(--surface)] rounded-2xl shadow-2xl overflow-hidden" @submit.prevent="submitSearch">
            <div class="flex items-center gap-3 px-5 py-4">
              <svg class="w-5 h-5 text-[var(--text-muted)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
              <input
                ref="searchInput"
                v-model="searchQuery"
                type="search"
                :placeholder="$t('header.searchPlaceholder')"
                class="flex-1 text-[15px] outline-none bg-transparent"
              />
              <button type="button" class="text-[var(--text-muted)] hover:text-[var(--text)]" :aria-label="$t('a11y.close')" @click="searchOpen = false">
                <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18M6 6l12 12"/></svg>
              </button>
            </div>
            <div class="px-5 py-3 border-t border-[var(--border)] bg-[var(--surface-2)] text-[12px] text-[var(--text-secondary)] flex items-center justify-between">
              <span>{{ $t('header.searchHint') }}</span>
              <button type="submit" class="font-semibold text-brand-700">{{ $t('common.search') }} →</button>
            </div>
          </form>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { moduleForPath } from '#shared/utils/public-modules'

const { locale, locales, t } = useI18n()
const localePath = useLocalePath()
const switchLocalePath = useSwitchLocalePath()
const route = useRoute()

// Cookie yang sama dengan server/middleware/locale-detect.ts: pilihan manual
// pengguna dipakai sebagai preferensi pada kunjungan berikutnya.
const localeCookie = useCookie<'id' | 'en' | null>('i18n_redirected', {
  maxAge: 60 * 60 * 24 * 365,
  sameSite: 'lax',
})

function rememberLocale(code: string) {
  localeCookie.value = code === 'en' ? 'en' : 'id'
}

const { data: settingsData } = await useFetch<any>('/api/settings')
const info = computed(() => settingsData.value || {})

const mobileOpen = ref(false)
const mobileSub = ref<string | null>(null)
const searchOpen = ref(false)
const searchQuery = ref('')
const searchInput = ref<HTMLInputElement | null>(null)
const fontSize = ref(16)
const isFixed = ref(false)

let scrollHandler: (() => void) | null = null
const availableLocales = computed(() => (locales.value as any[]).map((l) => ({ code: l.code, name: l.name })))

const socialList = computed<any[]>(() => {
  try {
    const parsed = JSON.parse(info.value.social_media_json || '[]')
    return Array.isArray(parsed) ? parsed.filter((s: any) => s?.url) : []
  } catch {
    return []
  }
})
const socialTop = computed(() => socialList.value.slice(0, 3))

const hoursLabel = computed(() => {
  try {
    const rows = JSON.parse(info.value.jam_operasional_json || '[]')
    const active = (Array.isArray(rows) ? rows : []).filter((r: any) => r?.aktif && r?.mulai && r?.selesai)
    if (!active.length) return t('header.hoursFallback')
    const start = active.map((r: any) => r.mulai).sort()[0]
    const end = active.map((r: any) => r.selesai).sort().slice(-1)[0]
    return t('header.hours', { start, end })
  } catch {
    return t('header.hoursFallback')
  }
})

interface NavChild { to: string; labelKey: string; query?: Record<string, string> }
interface NavItem { to: string; labelKey: string; children?: NavChild[] }

const { isEnabled } = useModules()

const baseNavItems: NavItem[] = [
  { to: '/', labelKey: 'nav.home' },
  {
    to: '/visi-misi',
    labelKey: 'nav.profile',
    children: [
      { to: '/visi-misi', labelKey: 'nav.visiMisi' },
      { to: '/sejarah', labelKey: 'nav.history' },
      { to: '/struktur-organisasi', labelKey: 'nav.structure' },
      { to: '/tugas-fungsi', labelKey: 'nav.duties' },
    ],
  },
  {
    to: '/berita',
    labelKey: 'nav.news',
    children: [
      { to: '/berita', query: { kategori: 'pendidikan' }, labelKey: 'nav.education' },
      { to: '/berita', query: { kategori: 'kebudayaan' }, labelKey: 'nav.culture' },
      { to: '/pengumuman', labelKey: 'nav.announcements' },
    ],
  },
  { to: '/agenda', labelKey: 'nav.agenda' },
  {
    to: '/galeri',
    labelKey: 'nav.gallery',
    children: [
      { to: '/galeri', labelKey: 'nav.photo' },
      { to: '/galeri/video', labelKey: 'nav.video' },
    ],
  },
  { to: '/layanan', labelKey: 'nav.services' },
  { to: '/unduhan', labelKey: 'nav.downloads' },
  { to: '/kontak', labelKey: 'nav.contact' },
]

/**
 * Menu publik yang sudah difilter modul nonaktif.
 *
 * Anak menu ikut dibuang (mis. "Pengumuman" di dropdown Berita), dan dropdown
 * yang tersisa tanpa anak tidak lagi menampilkan panah submenu.
 */
const navItems = computed<NavItem[]>(() => {
  const allowed = (path: string) => {
    const key = moduleForPath(path)
    return key === null || isEnabled(key)
  }
  return baseNavItems
    .filter((item) => allowed(item.to))
    .map((item) => {
      if (!item.children?.length) return item
      const children = item.children.filter((child) => allowed(child.to))
      return { ...item, children: children.length ? children : undefined }
    })
})

function itemHref(item: NavItem | NavChild) {
  const query = (item as NavChild).query
  return query ? localePath({ path: item.to, query }) : localePath(item.to)
}

function isActive(item: NavItem | NavChild) {
  // Bandingkan dengan path yang sudah diprefix locale, bukan path mentah.
  const target = localePath(item.to)
  if (item.to === '/') return route.path === target
  return route.path === target || route.path.startsWith(target + '/')
}

function hrefFor(url: string) {
  if (/^(https?:|mailto:|tel:)/i.test(url)) return url
  return localePath(url)
}

function closeMobile() {
  mobileOpen.value = false
  mobileSub.value = null
}

function openSearch() {
  searchOpen.value = true
  nextTick(() => searchInput.value?.focus())
}

function submitSearch() {
  const q = searchQuery.value.trim()
  searchOpen.value = false
  if (!q) return
  navigateTo(localePath({ path: '/berita', query: { search: q } }))
  searchQuery.value = ''
}

function applyFontSize() {
  if (!import.meta.client) return
  document.documentElement.style.fontSize = `${fontSize.value}px`
  localStorage.setItem('site-font-size', String(fontSize.value))
}

function changeFont(delta: number) {
  fontSize.value = Math.min(19, Math.max(14, fontSize.value + delta))
  applyFontSize()
}

const onKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape') {
    searchOpen.value = false
    closeMobile()
  }
}

const searchPanel = ref<HTMLElement | null>(null)
useScrollLock(() => searchOpen.value)
useFocusTrap(() => searchOpen.value, searchPanel)

onMounted(() => {
  scrollHandler = () => {
    isFixed.value = window.scrollY > 300
  }
  window.addEventListener('scroll', scrollHandler, { passive: true })
  scrollHandler()

  const saved = Number(localStorage.getItem('site-font-size'))
  if (saved >= 14 && saved <= 19) fontSize.value = saved
  applyFontSize()

  window.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  if (scrollHandler) window.removeEventListener('scroll', scrollHandler)
  window.removeEventListener('keydown', onKeydown)
  if (import.meta.client) document.documentElement.style.fontSize = ''
})
</script>
