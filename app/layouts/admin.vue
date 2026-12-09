<template>
  <div class="min-h-screen bg-[var(--bg)] text-[var(--text)] antialiased overflow-x-clip">
    <!-- Mobile backdrop -->
    <div v-if="sidebarOpen" class="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-sm lg:hidden" @click="sidebarOpen = false"></div>

    <!-- Sidebar -->
    <aside
      class="fixed top-0 left-0 z-50 h-screen w-[280px] bg-[var(--sidebar-bg)] border-r border-[var(--sidebar-border)] flex flex-col transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] lg:translate-x-0"
      :class="sidebarOpen ? 'translate-x-0' : '-translate-x-full'"
    >
      <!-- Logo -->
      <div class="h-[64px] flex items-center gap-3 px-6 border-b border-white/5 shrink-0">
        <div class="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-600/20">
          <svg class="w-5 h-5 text-white" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
          </svg>
        </div>
        <div>
          <div class="text-[15px] font-semibold tracking-tight text-white leading-none">Dindikbud</div>
          <div class="text-[11px] text-slate-400 font-medium mt-0.5 tracking-wide">Admin CMS</div>
        </div>
        <button type="button" class="lg:hidden ml-auto w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-slate-400 hover:text-white" @click="sidebarOpen = false" aria-label="Close sidebar">
          <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
          </svg>
        </button>
      </div>

      <!-- Nav -->
      <div class="flex-1 overflow-y-auto px-3 py-5 space-y-6 admin-sidebar-scroll">
        <div>
          <div class="px-3 mb-3 text-[11px] font-semibold tracking-widest text-slate-500 uppercase">Menu</div>
          <nav class="space-y-1">
            <NuxtLink
              to="/admin"
              class="w-full group flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13.5px] font-medium transition-all"
              :class="isActive('/admin') ? 'bg-white text-slate-900 shadow-sm shadow-white/10' : 'text-[var(--sidebar-text)] hover:bg-white/[0.06] hover:text-white'"
            >
              <svg class="w-[18px] h-[18px]" :class="isActive('/admin') ? 'text-slate-900' : 'text-slate-400 group-hover:text-white'" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                <polyline points="9 22 9 12 15 12 15 22" />
              </svg>
              <span class="flex-1 text-left">Dashboard</span>
            </NuxtLink>
          </nav>
        </div>

        <div v-for="(group, gi) in visibleGroups" :key="group.title">
          <div class="px-3 mb-3 text-[11px] font-semibold tracking-widest text-slate-500 uppercase">{{ group.title }}</div>
          <nav class="space-y-1">
            <div v-for="item in group.items" :key="item.to">
              <template v-if="item.children?.length">
                <button
                  type="button"
                  class="w-full group flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13.5px] font-medium transition-all"
                  :class="isGroupActive(item) ? 'bg-white text-slate-900 shadow-sm shadow-white/10' : 'text-[var(--sidebar-text)] hover:bg-white/[0.06] hover:text-white'"
                  :aria-expanded="isExpanded(item)"
                  @click="toggleGroup(item)"
                >
                  <svg class="w-[18px] h-[18px]" :class="isGroupActive(item) ? 'text-slate-900' : 'text-slate-400 group-hover:text-white'" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" v-html="item.icon" />
                  <span class="flex-1 text-left">{{ item.label }}</span>
                  <svg
                    class="w-4 h-4 shrink-0 transition-transform duration-200"
                    :class="[isGroupActive(item) ? 'text-slate-900' : 'text-slate-500', isExpanded(item) ? 'rotate-90' : '']"
                    xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
                  >
                    <path d="m9 18 6-6-6-6" />
                  </svg>
                </button>

                <div v-show="isExpanded(item)" class="mt-1 ml-[26px] pl-3 border-l border-white/10 space-y-0.5">
                  <NuxtLink
                    v-for="child in item.children"
                    :key="child.to"
                    :to="child.to"
                    class="flex items-center gap-2 px-3 py-2 rounded-lg text-[13px] font-medium transition-all"
                    :class="isExactActive(child.to) ? 'bg-white/10 text-white' : 'text-[var(--sidebar-text)] hover:bg-white/[0.06] hover:text-white'"
                  >
                    <span class="w-1.5 h-1.5 rounded-full shrink-0" :class="isExactActive(child.to) ? 'bg-blue-400' : 'bg-slate-500'"></span>
                    <span class="flex-1 text-left">{{ child.label }}</span>
                    <span
                      v-if="child.badge"
                      class="px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold leading-none"
                    >{{ child.badge }}</span>
                  </NuxtLink>
                </div>
              </template>

              <NuxtLink
                v-else
                :to="item.to"
                class="w-full group flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13.5px] font-medium transition-all"
                :class="isActive(item.to) ? 'bg-white text-slate-900 shadow-sm shadow-white/10' : 'text-[var(--sidebar-text)] hover:bg-white/[0.06] hover:text-white'"
              >
                <svg class="w-[18px] h-[18px]" :class="isActive(item.to) ? 'text-slate-900' : 'text-slate-400 group-hover:text-white'" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" v-html="item.icon" />
                <span class="flex-1 text-left">{{ item.label }}</span>
              </NuxtLink>
            </div>
          </nav>
        </div>
      </div>

      <!-- User card -->
      <div class="p-3 border-t border-white/5">
        <div class="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.06]">
          <div class="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-violet-500 flex items-center justify-center text-white text-[13px] font-semibold">
            {{ (user?.name || 'A').charAt(0).toUpperCase() }}
          </div>
          <div class="flex-1 min-w-0">
            <div class="text-[13px] font-medium text-white truncate">{{ user?.name || 'Admin' }}</div>
            <div class="text-[11px] text-slate-400 truncate">{{ user?.email || 'admin' }}</div>
          </div>
          <button type="button" class="text-slate-400 hover:text-white" @click="logout" title="Logout">
            <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M9 21H5a2 2 0 0 0-2-2V5a2 2 0 0 0 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" x2="9" y1="12" y2="12" />
            </svg>
          </button>
        </div>
      </div>
    </aside>

    <!-- Content -->
    <div class="lg:pl-[280px] min-h-screen flex flex-col">
      <header class="sticky z-30 top-0 backdrop-blur-xl bg-[var(--surface)]/80 border-b border-[var(--border)]">
        <div class="h-[64px] px-4 lg:px-8 flex items-center gap-3">
          <button type="button" class="lg:hidden w-9 h-9 rounded-xl border border-[var(--border)] bg-[var(--surface)] flex items-center justify-center hover:bg-[var(--surface-2)]" @click="sidebarOpen = true" aria-label="Toggle navigation">
            <svg class="w-5 h-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          <div class="relative flex-1 max-w-[420px]">
            <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[var(--text-muted)]">
              <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
            </div>
            <input
              type="text"
              placeholder="Cari proyek, pengguna, berita..."
              class="w-full h-10 pl-10 pr-4 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13.5px] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 focus:bg-[var(--surface)] transition-all"
            />
          </div>

          <div class="flex items-center gap-1.5 ml-auto">
            <ThemeToggle />
            <button type="button" class="w-10 h-10 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text)] hover:bg-[var(--surface)] transition-colors relative" aria-label="Notifications">
              <svg class="w-[18px] h-[18px]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
                <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
              </svg>
              <span class="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-white text-[11px] font-bold flex items-center justify-center border-2 border-[var(--surface)]">3</span>
            </button>

            <div class="relative">
              <button
                type="button"
                class="flex items-center gap-2.5 pl-1 pr-2 py-1 rounded-full border border-[var(--border)] bg-[var(--surface-2)] hover:bg-[var(--surface)] transition-colors"
                @click="accountOpen = !accountOpen"
              >
                <div class="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center text-[12px] font-semibold">
                  {{ (user?.name || 'A').charAt(0).toUpperCase() }}
                </div>
                <div class="hidden sm:block text-left mr-1">
                  <div class="text-[12.5px] font-semibold leading-none">{{ user?.name || 'Admin' }}</div>
                  <div class="text-[11px] text-[var(--text-muted)] leading-none mt-1">{{ user?.bidang || user?.role || 'Admin' }}</div>
                </div>
                <svg class="w-4 h-4 text-[var(--text-muted)] transition-transform" :class="accountOpen ? 'rotate-180' : ''" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>

              <div v-if="accountOpen" class="absolute right-0 mt-2 w-64 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-[0_16px_40px_-12px_rgba(0,0,0,0.25)] overflow-hidden z-50">
                <div class="p-4 flex gap-3 border-b border-[var(--border)]">
                  <div class="w-10 h-10 rounded-full bg-slate-900 text-white flex items-center justify-center font-semibold">
                    {{ (user?.name || 'A').charAt(0).toUpperCase() }}
                  </div>
                  <div>
                    <div class="text-[13.5px] font-semibold">{{ user?.name || 'Admin' }}</div>
                    <div class="text-[12px] text-[var(--text-muted)]">{{ user?.email || 'admin' }}</div>
                  </div>
                </div>
                <div class="p-2 space-y-0.5">
                  <NuxtLink to="/admin/profil" class="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium hover:bg-[var(--surface-2)] text-left" @click="accountOpen = false">
                    <svg class="w-4 h-4 text-[var(--text-muted)]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                    Profil Saya
                  </NuxtLink>
                  <button type="button" class="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium hover:bg-[var(--surface-2)] text-left" @click="accountOpen = false">
                    <svg class="w-4 h-4 text-[var(--text-muted)]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                    Pengaturan
                  </button>
                  <div class="h-px bg-[var(--border)] my-1"></div>
                  <button type="button" class="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10 text-left" @click="logout">
                    <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M9 21H5a2 2 0 0 0-2-2V5a2 2 0 0 0 2-2h4" />
                      <polyline points="16 17 21 12 16 7" />
                      <line x1="21" x2="9" y1="12" y2="12" />
                    </svg>
                    Keluar
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main class="flex-1 px-4 lg:px-8 py-6">
        <slot />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
useSeoMeta({ robots: 'noindex, nofollow' })
const { data } = await useFetch('/api/auth/me')
const user = computed(() => (data.value as any)?.user)
const route = useRoute()

const sidebarOpen = ref(false)
const accountOpen = ref(false)

function isActive(path: string) {
  if (path === '/admin') return route.path === '/admin'
  return route.path === path || route.path.startsWith(path + '/')
}

function isExactActive(path: string) {
  return route.path === path
}

function isGroupActive(item: any) {
  if (isExactActive(item.to)) return true
  return (item.children || []).some((child: any) => isExactActive(child.to))
}

const expanded = ref<Record<string, boolean>>({})

function isExpanded(item: any) {
  return expanded.value[item.to] ?? isGroupActive(item)
}

function toggleGroup(item: any) {
  expanded.value[item.to] = !isExpanded(item)
}

const { data: ulasanPendingData } = await useFetch<any[]>('/api/admin/ulasan-layanan', { query: { status: 'pending' } })
const ulasanPendingCount = computed(() => (Array.isArray(ulasanPendingData.value) ? ulasanPendingData.value.length : 0))

const isPenulis = computed(() => user.value?.role === 'penulis')
const isAdmin = computed(() => user.value?.role === 'superadmin' || user.value?.role === 'admin')

const groups = [
  {
    title: 'Konten',
    items: [
      { to: '/admin/berita', label: 'Berita', roles: ['superadmin', 'admin', 'editor', 'penulis'], icon: '<path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/><path d="M18 14h-8"/><path d="M15 18h-5"/><path d="M10 6h8v4h-8V6Z"/>' },
      { to: '/admin/kategori', label: 'Kategori', roles: ['superadmin', 'admin', 'editor'], icon: '<path d="M4 4h16v4H4z"/><path d="M4 10h16v4H4z"/><path d="M4 16h16v4H4z"/>' },
      { to: '/admin/pengumuman', label: 'Pengumuman', roles: ['superadmin', 'admin', 'editor'], icon: '<path d="M11 5.5a.5.5 0 0 1 .5-.5h8a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-.5.5h-8a.5.5 0 0 1-.5-.5v-2Z"/><path d="M3 5.5A.5.5 0 0 1 3.5 5h4a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-.5.5h-4A.5.5 0 0 1 3 7.5v-2Z"/><path d="M3 12.5a.5.5 0 0 1 .5-.5h8a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-.5.5h-8a.5.5 0 0 1-.5-.5v-2Z"/><path d="M15 12.5a.5.5 0 0 1 .5-.5h4a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-.5.5h-4a.5.5 0 0 1-.5-.5v-2Z"/>' },
      { to: '/admin/layanan', label: 'Layanan', roles: ['superadmin', 'admin', 'editor'], icon: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>', children: [
        { to: '/admin/layanan', label: 'Daftar Layanan' },
        { to: '/admin/layanan/ajuan', label: 'Permohonan Layanan' },
        { to: '/admin/layanan/ulasan', label: 'Ulasan Layanan', badge: ulasanPendingCount || undefined },
      ] },
      { to: '/admin/ppid', label: 'PPID', roles: ['superadmin', 'admin', 'editor'], icon: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/>', children: [
        { to: '/admin/ppid', label: 'Daftar Informasi' },
        { to: '/admin/ppid/permohonan', label: 'Permohonan PPID' },
      ] },
      { to: '/admin/slider', label: 'Slider & Banner', roles: ['superadmin', 'admin', 'editor'], icon: '<rect x="2" y="5" width="20" height="14" rx="2" ry="2"/><line x1="2" y1="10" x2="22" y2="10"/>' },
      { to: '/admin/galeri', label: 'Galeri', roles: ['superadmin', 'admin', 'editor', 'penulis'], icon: '<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L7 21"/>' },
      { to: '/admin/agenda', label: 'Agenda', roles: ['superadmin', 'admin', 'editor'], icon: '<rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/>' },
      { to: '/admin/unduhan', label: 'Unduhan', roles: ['superadmin', 'admin', 'editor'], icon: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>' },
      { to: '/admin/faq', label: 'FAQ', roles: ['superadmin', 'admin', 'editor'], icon: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>' },
      { to: '/admin/terjemahan', label: 'Terjemahan EN', roles: ['superadmin', 'admin', 'editor'], icon: '<path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/>' },
    ],
  },
  {
    title: 'Analitik',
    roles: ['superadmin', 'admin', 'editor'],
    items: [
      { to: '/admin/data-pengunjung', label: 'Data Pengunjung', icon: '<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>' },
    ],
  },
  {
    title: 'Interaksi',
    roles: ['superadmin', 'admin', 'editor'],
    items: [
       { to: '/admin/pengaduan', label: 'Pengaduan', icon: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>' },
      { to: '/admin/komentar', label: 'Komentar', icon: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><circle cx="12" cy="8" r="3"/><path d="M12 11v4"/><path d="M10 14h4"/>' },
      { to: '/admin/newsletter', label: 'Newsletter', icon: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>' },
    ],
  },
  {
    title: 'Pengaturan',
    roles: ['superadmin', 'admin', 'editor'],
    items: [
      { to: '/admin/profil', label: 'Profil Dinas', icon: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>' },
      { to: '/admin/profil-saya', label: 'Profil Saya', icon: '<path d="M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM12 14a7 7 0 0 0-7 7h14a7 7 0 0 0-7-7z"/>' },
      { to: '/admin/sosmed', label: 'API Sosmed', icon: '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>' },
    ],
  },
  {
    title: 'Pengguna',
    roles: ['superadmin', 'admin'],
    items: [
      { to: '/admin/pengguna', label: 'Kelola Pengguna', roles: ['superadmin', 'admin'], icon: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>' },
      { to: '/admin/log-aktivitas', label: 'Log Aktivitas', roles: ['superadmin', 'admin'], icon: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>' },
    ],
  },
]

const visibleGroups = computed(() => {
  const role = user.value?.role
  return groups
    .map((g: any) => ({
      ...g,
      items: (g.items || []).filter((item: any) => !item.roles || !role || item.roles.includes(role)),
    }))
    .filter((g: any) => (!g.roles || !role || g.roles.includes(role)) && g.items.length)
})

async function logout() {
  await $fetch('/api/auth/logout', { method: 'POST' })
  await navigateTo('/admin/login')
}
</script>
