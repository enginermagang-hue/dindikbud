<template>
  <div class="min-h-screen bg-[var(--bg)] text-[var(--text)] antialiased overflow-x-clip">
    <a
      href="#admin-main"
      class="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:px-4 focus:py-2 focus:rounded-xl focus:bg-blue-600 focus:text-white focus:text-[13px] focus:font-semibold"
    >Lewati ke konten</a>

    <AdminSidebar :user="user" :counts="counts" @logout="logout" />

    <div
      class="min-h-screen flex flex-col transition-[padding] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]"
      :class="collapsed ? 'lg:pl-[var(--sidebar-w-collapsed)]' : 'lg:pl-[var(--sidebar-w)]'"
    >
      <AdminTopbar :user="user" :counts="counts" @logout="logout" />

      <main id="admin-main" class="flex-1 px-4 lg:px-8 py-6">
        <slot />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { SidebarCounts } from '~/composables/useAdminNav'

useSeoMeta({ robots: 'noindex, nofollow' })

const { data } = await useFetch('/api/auth/me')
const user = computed(() => (data.value as any)?.user as {
  name?: string
  email?: string
  role?: string
  bidang?: string
} | null)

// Satu request agregat untuk semua badge sidebar (bukan menarik tabel penuh).
const { data: countsData, refresh: refreshCounts } = await useFetch<SidebarCounts>(
  '/api/admin/sidebar-counts',
  { lazy: true, default: () => ({}) as SidebarCounts },
)
const counts = computed<Partial<SidebarCounts>>(() => countsData.value || {})

const { collapsed } = useAdminSidebar()
const route = useRoute()

// Segarkan badge setiap 60 detik saat tab terlihat, dan setiap kali pindah halaman.
if (import.meta.client) {
  useIntervalFn(() => {
    if (document.visibilityState === 'visible') refreshCounts()
  }, 60_000)
}

watch(() => route.path, () => refreshCounts())

async function logout() {
  await $fetch('/api/auth/logout', { method: 'POST' })
  await navigateTo('/admin/login')
}
</script>
