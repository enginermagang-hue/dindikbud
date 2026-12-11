<template>
  <!-- Backdrop mobile -->
  <Transition
    enter-active-class="transition-opacity duration-300 ease-out"
    enter-from-class="opacity-0"
    enter-to-class="opacity-100"
    leave-active-class="transition-opacity duration-200 ease-in"
    leave-from-class="opacity-100"
    leave-to-class="opacity-0"
  >
    <div
      v-if="mobileOpen"
      class="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-sm lg:hidden"
      aria-hidden="true"
      @click="closeMobile"
    />
  </Transition>

  <aside
    ref="asideRef"
    class="admin-sidebar fixed top-0 left-0 z-50 h-screen flex flex-col bg-[var(--sidebar-bg)] border-r border-[var(--sidebar-border)] transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] lg:translate-x-0"
    :class="[
      rail ? 'is-collapsed' : '',
      mobileOpen ? 'translate-x-0' : '-translate-x-full',
    ]"
    aria-label="Navigasi admin"
  >
    <!-- Logo -->
    <div
      class="h-[64px] flex items-center shrink-0 border-b border-[var(--sidebar-border)]"
      :class="rail ? 'justify-center gap-0 px-2' : 'gap-3 px-4'"
    >
      <div class="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center shadow-lg shadow-blue-600/25 shrink-0">
        <svg class="w-5 h-5 text-white" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
        </svg>
      </div>
      <div class="sidebar-label min-w-0 flex-1">
        <div class="flex items-center gap-1.5">
          <span class="text-[13px] font-bold tracking-tight text-[var(--text)] leading-none">Dindikbud</span>
          <span class="text-[9px] font-bold tracking-wider px-1.5 py-0.5 rounded bg-blue-600 text-white leading-none">ADMIN</span>
        </div>
        <div class="text-[10.5px] text-[var(--text-muted)] mt-1 truncate">CMS Dinas Pendidikan</div>
      </div>
      <button
        type="button"
        class="lg:hidden w-8 h-8 rounded-lg bg-[var(--sidebar-hover)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text)] shrink-0"
        aria-label="Tutup navigasi"
        @click="closeMobile"
      >
        <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M18 6 6 18" /><path d="m6 6 12 12" />
        </svg>
      </button>
    </div>

    <!-- Pencarian menu -->
    <div class="px-3 pt-3 shrink-0">
      <button
        v-if="rail"
        type="button"
        class="w-full h-9 rounded-xl bg-[var(--sidebar-hover)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50"
        aria-label="Cari menu"
        @click="expandAndFocus"
      >
        <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" />
        </svg>
      </button>
      <div v-else class="relative">
        <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[var(--text-muted)]">
          <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" />
          </svg>
        </div>
        <input
          id="admin-nav-search"
          ref="searchRef"
          v-model="query"
          type="text"
          placeholder="Cari menu..."
          aria-label="Cari menu admin"
          class="w-full h-9 pl-9 pr-12 rounded-xl bg-[var(--sidebar-hover)] border border-transparent text-[12.5px] text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:bg-[var(--sidebar-bg)] focus:border-[var(--sidebar-accent)] focus:ring-2 focus:ring-blue-500/20 transition-all"
          @keydown.esc="query = ''"
          @keydown.enter.prevent="goToFirstResult"
        />
        <kbd
          v-if="!query"
          class="absolute right-2 top-1/2 -translate-y-1/2 hidden sm:grid place-items-center h-5 px-1.5 rounded border border-[var(--sidebar-border)] text-[10px] font-medium text-[var(--text-muted)] pointer-events-none"
        >Ctrl K</kbd>
        <button
          v-else
          type="button"
          class="absolute right-2 top-1/2 -translate-y-1/2 w-5 h-5 grid place-items-center rounded text-[var(--text-muted)] hover:text-[var(--text)]"
          aria-label="Bersihkan pencarian"
          @click="query = ''"
        >
          <svg class="w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M18 6 6 18" /><path d="m6 6 12 12" />
          </svg>
        </button>
      </div>
    </div>

    <!-- Menu -->
    <div class="flex-1 overflow-y-auto px-3 py-4 admin-sidebar-scroll">
      <!-- Dashboard -->
      <nav class="space-y-1" aria-label="Utama">
        <NuxtLink
          to="/admin"
          class="group relative flex items-center rounded-xl text-[13.5px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50"
          :class="[
            rail ? 'justify-center gap-0 px-0 py-2.5' : 'gap-3 px-3 py-2.5',
            route.path === '/admin'
              ? 'bg-[var(--sidebar-active-bg)] text-[var(--sidebar-active-text)]'
              : 'text-[var(--sidebar-text)] hover:bg-[var(--sidebar-hover)] hover:text-[var(--text)]',
          ]"
          :aria-current="route.path === '/admin' ? 'page' : undefined"
          :title="rail ? 'Dashboard' : undefined"
        >
          <span
            v-if="route.path === '/admin'"
            class="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full bg-[var(--sidebar-accent)]"
            aria-hidden="true"
          />
          <svg
            class="w-[18px] h-[18px] shrink-0"
            :class="route.path === '/admin' ? 'text-[var(--sidebar-accent)]' : 'text-[var(--text-muted)] group-hover:text-[var(--text)]'"
            xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
          >
            <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" />
          </svg>
          <span class="sidebar-label flex-1 text-left truncate">Dashboard</span>
        </NuxtLink>
      </nav>

      <!-- Grup -->
      <div v-for="group in filteredGroups" :key="group.title" class="mt-5 first:mt-4">
        <button
          v-if="!rail"
          type="button"
          class="w-full flex items-center gap-1.5 px-3 mb-2 text-[10px] font-bold tracking-[0.14em] uppercase text-[var(--sidebar-heading)] hover:text-[var(--text-secondary)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50 rounded"
          :aria-expanded="groupOpen(group.title)"
          :aria-controls="`nav-group-${slugify(group.title)}`"
          @click="toggleGroup(group.title)"
        >
          <span class="flex-1 text-left">{{ group.title }}</span>
          <svg
            class="w-3 h-3 transition-transform duration-200"
            :class="groupOpen(group.title) ? 'rotate-90' : ''"
            xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"
          >
            <path d="m9 18 6-6-6-6" />
          </svg>
        </button>
        <div v-else class="mx-auto mb-2 h-px w-6 bg-[var(--sidebar-border)]" aria-hidden="true"></div>

        <nav
          v-show="rail || groupOpen(group.title)"
          :id="`nav-group-${slugify(group.title)}`"
          class="space-y-1"
          :aria-label="group.title"
        >
          <AdminNavItem
            v-for="item in group.matchedItems"
            :key="item.to"
            :item="item"
            :collapsed="rail"
            :open="query.trim() ? true : isSubmenuOpen(item.to)"
            :counts="counts"
            @toggle-group="toggleSubmenu(item.to)"
            @open-group="setSubmenuOpen(item.to)"
            @request-expand="expand()"
          />
        </nav>
      </div>

      <!-- Tidak ada hasil -->
      <div v-if="!filteredGroups.length" class="mt-8 px-3 text-center">
        <svg class="w-8 h-8 mx-auto text-[var(--text-muted)] opacity-60" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" />
        </svg>
        <p class="mt-2 text-[12px] text-[var(--text-muted)]">Menu tidak ditemukan</p>
        <button type="button" class="mt-2 text-[12px] font-medium text-[var(--sidebar-accent)] hover:underline" @click="query = ''">
          Reset pencarian
        </button>
      </div>
    </div>

    <!-- User card -->
    <div class="p-3 border-t border-[var(--sidebar-border)] shrink-0">
      <div
        class="flex items-center rounded-xl bg-[var(--sidebar-hover)] border border-[var(--sidebar-border)]"
        :class="rail ? 'p-1.5 justify-center gap-0' : 'px-3 py-2.5 gap-3'"
      >
        <div class="relative shrink-0">
          <div class="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-violet-500 flex items-center justify-center text-white text-[13px] font-semibold">
            {{ initial }}
          </div>
          <span class="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-[var(--sidebar-bg)]" aria-hidden="true"></span>
        </div>
        <div class="sidebar-label flex-1 min-w-0">
          <div class="text-[12.5px] font-semibold text-[var(--text)] truncate leading-tight">{{ user?.name || 'Admin' }}</div>
          <div class="text-[11px] text-[var(--text-muted)] truncate mt-0.5">{{ user?.bidang || user?.role || 'Admin' }}</div>
        </div>
        <button
          v-if="!rail"
          type="button"
          class="w-7 h-7 rounded-lg grid place-items-center text-[var(--text-muted)] hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors shrink-0"
          title="Keluar"
          aria-label="Keluar"
          @click="emit('logout')"
        >
          <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M9 21H5a2 2 0 0 0-2-2V5a2 2 0 0 0 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" x2="9" y1="12" y2="12" />
          </svg>
        </button>
      </div>

      <!-- Toggle collapse (desktop) -->
      <button
        type="button"
        class="mt-2 hidden lg:flex w-full items-center gap-2 h-8 rounded-lg text-[11.5px] font-medium text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--sidebar-hover)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50"
        :class="rail ? 'justify-center' : 'px-2'"
        :aria-expanded="!rail"
        :title="rail ? 'Perluas sidebar (Ctrl+B)' : 'Ciutkan sidebar (Ctrl+B)'"
        @click="toggleCollapse"
      >
        <svg
          class="w-4 h-4 shrink-0 transition-transform duration-300"
          :class="rail ? 'rotate-180' : ''"
          xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
        >
          <path d="m11 17-5-5 5-5" /><path d="m18 17-5-5 5-5" />
        </svg>
        <span v-if="!rail" class="sidebar-label">Ciutkan</span>
      </button>
    </div>
  </aside>
</template>

<script setup lang="ts">
import type { SidebarCounts } from '~/composables/useAdminNav'

const props = defineProps<{
  user: { name?: string; email?: string; role?: string; bidang?: string } | null
  counts: Partial<SidebarCounts>
}>()

const emit = defineEmits<{ (e: 'logout'): void }>()

const route = useRoute()
const {
  collapsed,
  mobileOpen,
  query,
  isGroupOpen,
  toggleGroup,
  isSubmenuOpen,
  toggleSubmenu,
  setSubmenuOpen,
  toggleCollapse,
  expand,
  closeMobile,
} = useAdminSidebar()

const asideRef = ref<HTMLElement | null>(null)
const searchRef = ref<HTMLInputElement | null>(null)

useFocusTrap(() => mobileOpen.value, asideRef)

/**
 * Mode ciut hanya berlaku di desktop. Default `true` agar SSR merender sesuai
 * mayoritas (desktop); di mobile drawer tertutup saat SSR sehingga koreksi
 * setelah mount tidak terlihat.
 */
const isDesktop = ref(true)
if (import.meta.client) {
  const mq = window.matchMedia('(min-width: 1024px)')
  isDesktop.value = mq.matches
  mq.addEventListener('change', (e) => {
    isDesktop.value = e.matches
  })
}

const rail = computed(() => collapsed.value && isDesktop.value)

// Shortcut keyboard global: Ctrl/Cmd+B (ciut) dan Ctrl/Cmd+K (cari menu).
function onKeydown(event: KeyboardEvent) {
  const meta = event.metaKey || event.ctrlKey
  if (meta && event.key.toLowerCase() === 'b') {
    event.preventDefault()
    toggleCollapse()
    return
  }
  if (meta && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    expand()
    nextTick(() => searchRef.value?.focus())
    return
  }
  if (event.key === 'Escape' && mobileOpen.value) closeMobile()
}

if (import.meta.client) {
  onMounted(() => document.addEventListener('keydown', onKeydown))
  onBeforeUnmount(() => document.removeEventListener('keydown', onKeydown))
}

const initial = computed(() => (props.user?.name || 'A').charAt(0).toUpperCase())

const groups = computed(() => visibleNavGroups(props.user?.role))
const filteredGroups = computed(() => searchNavGroups(groups.value, query.value))

/** Saat mencari, semua grup hasil dianggap terbuka. */
function groupOpen(title: string) {
  if (query.value.trim()) return true
  return isGroupOpen(title)
}

function slugify(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-')
}

function expandAndFocus() {
  expand()
  nextTick(() => searchRef.value?.focus())
}

function goToFirstResult() {
  const first = filteredGroups.value[0]?.matchedItems[0]
  if (!first) return
  query.value = ''
  navigateTo(first.to)
}

// Tutup drawer mobile setiap kali pindah halaman.
watch(() => route.path, () => closeMobile())

// Pastikan grup yang memuat halaman aktif selalu terbuka.
watch(
  () => [route.path, groups.value.length] as const,
  () => {
    if (rail.value) return
    for (const group of groups.value) {
      const hasActive = group.items.some((item) => isNavItemActive(route.path, item))
      if (!hasActive) continue
      if (!isGroupOpen(group.title)) toggleGroup(group.title)
      for (const item of group.items) {
        if (item.children?.length && isNavItemActive(route.path, item) && !isSubmenuOpen(item.to)) {
          toggleSubmenu(item.to)
        }
      }
    }
  },
  { immediate: true },
)
</script>
