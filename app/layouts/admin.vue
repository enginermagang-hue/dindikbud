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

/**
 * Badge sidebar bersifat dekoratif. Jangan biarkan kegagalan jaringan
 * (mis. Turso timeout sesaat) melempar rejection yang memicu overlay error
 * di seluruh layout admin.
 */
function safeRefreshCounts() {
  if (document.visibilityState !== 'visible') return
  Promise.resolve(refreshCounts()).catch(() => {})
}

// Segarkan badge tiap 5 menit: badge tidak perlu real-time dan tiap refresh
// berarti 5 query COUNT ke Turso. Pindah halaman tetap menyegarkan.
if (import.meta.client) {
  useIntervalFn(safeRefreshCounts, 5 * 60_000)
}

watch(() => route.path, () => {
  if (import.meta.client) safeRefreshCounts()
})

async function logout() {
  await $fetch('/api/auth/logout', { method: 'POST' })
  await navigateTo('/admin/login')
}
</script>
