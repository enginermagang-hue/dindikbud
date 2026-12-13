<template>
  <header
    class="sticky z-30 top-0 backdrop-blur-xl bg-[var(--surface)]/80 border-b border-[var(--border)]"
  >
    <div class="h-[var(--admin-topbar-h)] px-4 lg:px-8 flex items-center gap-3">
      <button
        type="button"
        class="lg:hidden w-9 h-9 rounded-xl border border-[var(--border)] bg-[var(--surface)] flex items-center justify-center hover:bg-[var(--surface-2)] shrink-0"
        aria-label="Buka navigasi"
        @click="openMobile"
      >
        <svg class="w-5 h-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      <AdminBreadcrumb :crumbs="crumbs" class="flex-1" />

      <div class="flex items-center gap-1.5 shrink-0">
        <ThemeToggle />

        <!-- Notifikasi -->
        <div ref="notifRef" class="relative">
          <button
            type="button"
            class="w-10 h-10 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text)] hover:bg-[var(--surface)] transition-colors relative focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50"
            aria-label="Notifikasi"
            :aria-expanded="notifOpen"
            @click="toggleNotif"
          >
            <svg class="w-[18px] h-[18px]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
            </svg>
            <span
              v-if="totalPending > 0"
              class="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold grid place-items-center border-2 border-[var(--surface)]"
            >{{ totalPending > 99 ? '99+' : totalPending }}</span>
          </button>

          <div
            v-if="notifOpen"
            class="absolute right-0 mt-2 w-72 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-[0_16px_40px_-12px_rgba(0,0,0,0.25)] overflow-hidden z-50"
          >
            <div class="px-4 py-3 border-b border-[var(--border)] text-[13px] font-semibold">Menunggu Tindakan</div>
            <div v-if="!notifItems.length" class="px-4 py-6 text-center text-[12.5px] text-[var(--text-muted)]">
              Tidak ada item yang menunggu.
            </div>
            <NuxtLink
              v-for="item in notifItems"
              :key="item.to"
              :to="item.to"
              class="flex items-center gap-2.5 px-4 py-2.5 text-[13px] hover:bg-[var(--surface-2)] transition-colors"
              @click="notifOpen = false"
            >
              <span class="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
              <span class="flex-1">{{ item.label }}</span>
              <span class="text-[11px] font-bold px-1.5 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400">{{ item.count }}</span>
            </NuxtLink>
          </div>
        </div>

        <!-- Akun -->
        <div ref="accountRef" class="relative">
          <button
            type="button"
            class="flex items-center gap-2.5 pl-1 pr-2 py-1 rounded-full border border-[var(--border)] bg-[var(--surface-2)] hover:bg-[var(--surface)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50"
            :aria-expanded="accountOpen"
            aria-label="Menu akun"
            @click="toggleAccount"
          >
            <div class="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-violet-500 text-white flex items-center justify-center text-[12px] font-semibold">
              {{ initial }}
            </div>
            <div class="hidden sm:block text-left mr-1">
              <div class="text-[12.5px] font-semibold leading-none">{{ user?.name || 'Admin' }}</div>
              <div class="text-[11px] text-[var(--text-muted)] leading-none mt-1">{{ user?.bidang || user?.role || 'Admin' }}</div>
            </div>
            <svg class="w-4 h-4 text-[var(--text-muted)] transition-transform hidden sm:block" :class="accountOpen ? 'rotate-180' : ''" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>

          <div
            v-if="accountOpen"
            class="absolute right-0 mt-2 w-64 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-[0_16px_40px_-12px_rgba(0,0,0,0.25)] overflow-hidden z-50"
          >
            <div class="p-4 flex gap-3 border-b border-[var(--border)]">
              <div class="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-violet-500 text-white flex items-center justify-center font-semibold">
                {{ initial }}
              </div>
              <div class="min-w-0">
                <div class="text-[13.5px] font-semibold truncate">{{ user?.name || 'Admin' }}</div>
                <div class="text-[12px] text-[var(--text-muted)] truncate">{{ user?.email || 'admin' }}</div>
              </div>
            </div>
            <div class="p-2 space-y-0.5">
              <NuxtLink
                to="/admin/profil-saya"
                class="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium hover:bg-[var(--surface-2)] text-left"
                @click="accountOpen = false"
              >
                <svg class="w-4 h-4 text-[var(--text-muted)]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
                </svg>
                Profil Saya
              </NuxtLink>
              <NuxtLink
                to="/admin/profil"
                class="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium hover:bg-[var(--surface-2)] text-left"
                @click="accountOpen = false"
              >
                <svg class="w-4 h-4 text-[var(--text-muted)]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" /><circle cx="12" cy="12" r="3" />
                </svg>
                Pengaturan Dinas
              </NuxtLink>
              <NuxtLink
                to="/"
                target="_blank"
                class="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium hover:bg-[var(--surface-2)] text-left"
                @click="accountOpen = false"
              >
                <svg class="w-4 h-4 text-[var(--text-muted)]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /><polyline points="15 3 21 3 21 9" /><line x1="10" x2="21" y1="14" y2="3" />
                </svg>
                Lihat Website
              </NuxtLink>
              <div class="h-px bg-[var(--border)] my-1"></div>
              <button
                type="button"
                class="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10 text-left"
                @click="emit('logout')"
              >
                <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M9 21H5a2 2 0 0 0-2-2V5a2 2 0 0 0 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" x2="9" y1="12" y2="12" />
                </svg>
                Keluar
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import type { SidebarCounts } from '~/composables/useAdminNav'

const props = defineProps<{
  user: { name?: string; email?: string; role?: string; bidang?: string } | null
  counts: Partial<SidebarCounts>
}>()

const emit = defineEmits<{ (e: 'logout'): void }>()

const route = useRoute()
const { openMobile } = useAdminSidebar()

const crumbs = computed(() => resolveBreadcrumb(visibleNavGroups(props.user?.role), route.path))
const initial = computed(() => (props.user?.name || 'A').charAt(0).toUpperCase())

const accountOpen = ref(false)
const notifOpen = ref(false)
const accountRef = ref<HTMLElement | null>(null)
const notifRef = ref<HTMLElement | null>(null)

function toggleAccount() {
  accountOpen.value = !accountOpen.value
  if (accountOpen.value) notifOpen.value = false
}

function toggleNotif() {
  notifOpen.value = !notifOpen.value
  if (notifOpen.value) accountOpen.value = false
}

const notifItems = computed(() => {
  const c = props.counts || {}
  return [
    { to: '/admin/komentar', label: 'Komentar menunggu', count: Number(c.komentarPending || 0) },
    { to: '/admin/layanan/ulasan', label: 'Ulasan menunggu', count: Number(c.ulasanPending || 0) },
    { to: '/admin/pengaduan', label: 'Pengaduan baru', count: Number(c.pengaduanBaru || 0) },
    { to: '/admin/ppid/permohonan', label: 'Permohonan PPID baru', count: Number(c.ppidPermohonanBaru || 0) },
    { to: '/admin/layanan/ajuan', label: 'Permohonan layanan baru', count: Number(c.ajuanBaru || 0) },
  ].filter((item) => item.count > 0)
})

const totalPending = computed(() => notifItems.value.reduce((sum, item) => sum + item.count, 0))

function onDocumentClick(event: MouseEvent) {
  const target = event.target as Node
  if (accountRef.value && !accountRef.value.contains(target)) accountOpen.value = false
  if (notifRef.value && !notifRef.value.contains(target)) notifOpen.value = false
}

function onKeydown(event: KeyboardEvent) {
  if (event.key !== 'Escape') return
  accountOpen.value = false
  notifOpen.value = false
}

if (import.meta.client) {
  onMounted(() => {
    document.addEventListener('click', onDocumentClick)
    document.addEventListener('keydown', onKeydown)
  })
  onBeforeUnmount(() => {
    document.removeEventListener('click', onDocumentClick)
    document.removeEventListener('keydown', onKeydown)
  })
}

watch(() => route.path, () => {
  accountOpen.value = false
  notifOpen.value = false
})
</script>
