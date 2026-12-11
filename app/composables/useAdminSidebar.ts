/**
 * State sidebar admin: mode ciut, drawer mobile, grup terbuka, dan query pencarian.
 *
 * Semua state memakai `useState` (bukan `ref` modul / `useCookie` langsung) agar
 * satu nilai dipakai bersama oleh layout, sidebar, dan topbar — `useCookie`
 * membuat ref terpisah per pemanggilan sehingga bisa desync.
 *
 * Nilai awal dibaca dari cookie (SSR-safe, tanpa layout shift) lalu setiap
 * perubahan ditulis kembali ke cookie oleh watcher.
 */
export function useAdminSidebar() {
  const collapsedCookie = useCookie<boolean | null>('admin_sidebar_collapsed', {
    default: () => null,
    maxAge: 60 * 60 * 24 * 365,
    sameSite: 'lax',
    path: '/',
  })

  // Disimpan sebagai string "Konten|Layanan" agar cookie tetap kecil.
  const groupsCookie = useCookie<string | null>('admin_sidebar_groups', {
    default: () => null,
    maxAge: 60 * 60 * 24 * 365,
    sameSite: 'lax',
    path: '/',
  })

  const collapsed = useState<boolean>('admin-sidebar-collapsed', () => collapsedCookie.value === true)
  const openGroups = useState<string[]>('admin-sidebar-open-groups', () =>
    groupsCookie.value ? groupsCookie.value.split('|').filter(Boolean) : [],
  )
  const mobileOpen = useState<boolean>('admin-sidebar-mobile-open', () => false)
  const query = useState<string>('admin-sidebar-query', () => '')

  // Composable dipakai di beberapa komponen; cukup satu watcher yang menulis cookie.
  const persistBound = useState<boolean>('admin-sidebar-persist-bound', () => false)

  if (import.meta.client && !persistBound.value) {
    persistBound.value = true
    // Persistensi hanya di klien: menulis cookie saat SSR akan mengubah
    // header respons untuk setiap request.
    watch(collapsed, (value) => {
      collapsedCookie.value = value
    })
    watch(
      openGroups,
      (value) => {
        groupsCookie.value = value.join('|')
      },
      { deep: true },
    )
  }

  function groupKey(title: string) {
    return `g:${title}`
  }

  function itemKey(to: string) {
    return `i:${to}`
  }

  function isGroupOpen(title: string) {
    return openGroups.value.includes(groupKey(title))
  }

  function setGroupOpen(title: string, open: boolean) {
    const key = groupKey(title)
    const next = new Set(openGroups.value)
    if (open) next.add(key)
    else next.delete(key)
    openGroups.value = Array.from(next)
  }

  function toggleGroup(title: string) {
    setGroupOpen(title, !isGroupOpen(title))
  }

  /** Submenu (item dengan children) memakai namespace terpisah dari grup. */
  function isSubmenuOpen(to: string) {
    return openGroups.value.includes(itemKey(to))
  }

  function setSubmenuOpen(to: string, open = true) {
    const key = itemKey(to)
    const next = new Set(openGroups.value)
    if (open) next.add(key)
    else next.delete(key)
    openGroups.value = Array.from(next)
  }

  function toggleSubmenu(to: string) {
    setSubmenuOpen(to, !isSubmenuOpen(to))
  }

  function toggleCollapse() {
    collapsed.value = !collapsed.value
    if (collapsed.value) query.value = ''
  }

  function expand() {
    collapsed.value = false
  }

  function openMobile() {
    mobileOpen.value = true
  }

  function closeMobile() {
    mobileOpen.value = false
  }

  function focusSearch() {
    expand()
    nextTick(() => {
      const el = document.getElementById('admin-nav-search') as HTMLInputElement | null
      el?.focus()
      el?.select()
    })
  }

  useScrollLock(() => mobileOpen.value)

  return {
    collapsed,
    mobileOpen,
    query,
    isGroupOpen,
    toggleGroup,
    isSubmenuOpen,
    setSubmenuOpen,
    toggleSubmenu,
    toggleCollapse,
    expand,
    openMobile,
    closeMobile,
    focusSearch,
  }
}
