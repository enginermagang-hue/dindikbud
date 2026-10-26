<template>
  <header class="bg-white border-b border-gray-200 dark:bg-gray-900 dark:border-gray-700 sticky top-0 z-50">
    <nav class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex items-center justify-between h-16">
        <NuxtLink :to="localePath('/')" class="flex items-center gap-2.5 font-bold text-primary-600">
          <div class="w-9 h-9 rounded-lg bg-transparent flex items-center justify-center shrink-0 overflow-hidden">
            <img v-if="info.logo_url" :src="info.logo_url" alt="Logo" class="w-full h-full object-contain" />
            <span v-else class="text-[var(--text-muted)] text-[11px] font-bold">NTT</span>
          </div>
          <div class="flex flex-col leading-tight">
            <span class="text-[15px] font-semibold text-gray-900 dark:text-white">{{ info.singkatan || info.nama_dinas || $t('site.name') }}</span>
            <span v-if="info.tagline" class="text-[10.5px] font-normal text-gray-500 dark:text-gray-400 truncate max-w-[180px]">{{ info.tagline }}</span>
          </div>
        </NuxtLink>

        <!-- Desktop nav -->
        <div class="hidden md:flex items-center gap-6">
          <NuxtLink v-for="item in navItems" :key="item.to" :to="localePath(item.to)" class="text-sm font-medium text-gray-700 hover:text-primary-600 dark:text-gray-300">
            {{ $t(item.label) }}
          </NuxtLink>
        </div>

        <div class="flex items-center gap-3">
          <!-- Language switcher (native details, robust tanpa JS state) -->
          <details class="relative group">
            <summary class="list-none cursor-pointer inline-flex items-center gap-1 px-3 py-1.5 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-800">
              {{ locale.toUpperCase() }}
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" /></svg>
            </summary>
            <div class="absolute right-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg dark:bg-gray-800 dark:border-gray-700 min-w-[8rem] z-50 hidden group-open:block">
              <NuxtLink
                v-for="loc in availableLocales"
                :key="loc.code"
                :to="switchLocalePath(loc.code)"
                class="block px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                {{ loc.name }}
              </NuxtLink>
            </div>
          </details>

          <!-- Mobile menu button -->
          <button
            type="button"
            class="md:hidden inline-flex items-center justify-center p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
            @click="mobileOpen = !mobileOpen"
          >
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" /></svg>
          </button>
        </div>
      </div>

      <!-- Mobile menu (Vue-based) -->
      <div v-show="mobileOpen" class="md:hidden pb-4">
        <div class="flex flex-col gap-2">
          <NuxtLink v-for="item in navItems" :key="item.to" :to="localePath(item.to)" class="block px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800" @click="mobileOpen = false">
            {{ $t(item.label) }}
          </NuxtLink>
        </div>
      </div>
    </nav>
  </header>
</template>

<script setup lang="ts">
const { locale, locales } = useI18n()
const localePath = useLocalePath()
const switchLocalePath = useSwitchLocalePath()

const { data: settingsData } = await useFetch<any>('/api/settings')
const info = computed(() => settingsData.value || {})

const mobileOpen = ref(false)

const availableLocales = computed(() => (locales.value as any[]).map((l) => ({ code: l.code, name: l.name })))

const navItems = [
  { to: '/', label: 'nav.home' },
  { to: '/profil', label: 'nav.profile' },
  { to: '/berita', label: 'nav.news' },
  { to: '/pengumuman', label: 'nav.announcements' },
  { to: '/layanan', label: 'nav.services' },
  { to: '/galeri', label: 'nav.gallery' },
  { to: '/agenda', label: 'nav.agenda' },
  { to: '/unduhan', label: 'nav.downloads' },
  { to: '/faq', label: 'nav.faq' },
  { to: '/kontak', label: 'nav.contact' },
]
</script>