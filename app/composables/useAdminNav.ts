export interface SidebarCounts {
  komentarPending: number
  ulasanPending: number
  pengaduanBaru: number
  ppidPermohonanBaru: number
  ajuanBaru: number
}

export type SidebarBadgeKey = keyof SidebarCounts

export interface AdminNavChild {
  to: string
  label: string
  badgeKey?: SidebarBadgeKey
}

export interface AdminNavItem {
  to: string
  label: string
  icon: string
  roles?: string[]
  badgeKey?: SidebarBadgeKey
  children?: AdminNavChild[]
}

export interface AdminNavGroup {
  title: string
  roles?: string[]
  items: AdminNavItem[]
}

/**
 * Sumber tunggal struktur menu admin. Dipakai sidebar, pencarian menu,
 * dan breadcrumb header — jadi menambah menu cukup di satu tempat.
 * Ikon berupa string SVG statis internal (bukan input pengguna).
 */
export const adminNavGroups: AdminNavGroup[] = [
  {
    title: 'Konten',
    items: [
      {
        to: '/admin/berita',
        label: 'Berita',
        roles: ['superadmin', 'admin', 'editor', 'penulis'],
        icon: '<path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/><path d="M18 14h-8"/><path d="M15 18h-5"/><path d="M10 6h8v4h-8V6Z"/>',
      },
      {
        to: '/admin/kategori',
        label: 'Kategori',
        roles: ['superadmin', 'admin', 'editor'],
        icon: '<path d="M4 4h16v4H4z"/><path d="M4 10h16v4H4z"/><path d="M4 16h16v4H4z"/>',
      },
      {
        to: '/admin/pengumuman',
        label: 'Pengumuman',
        roles: ['superadmin', 'admin', 'editor'],
        icon: '<path d="M11 5.5a.5.5 0 0 1 .5-.5h8a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-.5.5h-8a.5.5 0 0 1-.5-.5v-2Z"/><path d="M3 5.5A.5.5 0 0 1 3.5 5h4a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-.5.5h-4A.5.5 0 0 1 3 7.5v-2Z"/><path d="M3 12.5a.5.5 0 0 1 .5-.5h8a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-.5.5h-8a.5.5 0 0 1-.5-.5v-2Z"/><path d="M15 12.5a.5.5 0 0 1 .5-.5h4a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-.5.5h-4a.5.5 0 0 1-.5-.5v-2Z"/>',
      },
      {
        to: '/admin/layanan',
        label: 'Layanan',
        roles: ['superadmin', 'admin', 'editor'],
        icon: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
        children: [
          { to: '/admin/layanan', label: 'Daftar Layanan' },
          { to: '/admin/layanan/ajuan', label: 'Permohonan Layanan', badgeKey: 'ajuanBaru' },
          { to: '/admin/layanan/ulasan', label: 'Ulasan Layanan', badgeKey: 'ulasanPending' },
        ],
      },
      {
        to: '/admin/ppid',
        label: 'PPID',
        roles: ['superadmin', 'admin', 'editor'],
        icon: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/>',
        children: [
          { to: '/admin/ppid', label: 'Daftar Informasi' },
          { to: '/admin/ppid/permohonan', label: 'Permohonan PPID', badgeKey: 'ppidPermohonanBaru' },
        ],
      },
      {
        to: '/admin/slider',
        label: 'Slider & Banner',
        roles: ['superadmin', 'admin', 'editor'],
        icon: '<rect x="2" y="5" width="20" height="14" rx="2" ry="2"/><line x1="2" y1="10" x2="22" y2="10"/>',
      },
      {
        to: '/admin/galeri',
        label: 'Galeri',
        roles: ['superadmin', 'admin', 'editor', 'penulis'],
        icon: '<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L7 21"/>',
      },
      {
        to: '/admin/agenda',
        label: 'Agenda',
        roles: ['superadmin', 'admin', 'editor'],
        icon: '<rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/>',
      },
      {
        to: '/admin/unduhan',
        label: 'Unduhan',
        roles: ['superadmin', 'admin', 'editor'],
        icon: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
      },
      {
        to: '/admin/faq',
        label: 'FAQ',
        roles: ['superadmin', 'admin', 'editor'],
        icon: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
      },
      {
        to: '/admin/terjemahan',
        label: 'Terjemahan EN',
        roles: ['superadmin', 'admin', 'editor'],
        icon: '<path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/>',
      },
    ],
  },
  {
    title: 'Analitik',
    roles: ['superadmin', 'admin', 'editor'],
    items: [
      {
        to: '/admin/data-pengunjung',
        label: 'Data Pengunjung',
        icon: '<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
      },
    ],
  },
  {
    title: 'Interaksi',
    roles: ['superadmin', 'admin', 'editor'],
    items: [
      {
        to: '/admin/pengaduan',
        label: 'Pengaduan',
        badgeKey: 'pengaduanBaru',
        icon: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
      },
      {
        to: '/admin/komentar',
        label: 'Komentar',
        badgeKey: 'komentarPending',
        icon: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><circle cx="12" cy="8" r="3"/><path d="M12 11v4"/><path d="M10 14h4"/>',
      },
      {
        to: '/admin/newsletter',
        label: 'Newsletter',
        icon: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
      },
    ],
  },
  {
    title: 'Pengaturan',
    roles: ['superadmin', 'admin', 'editor'],
    items: [
      {
        to: '/admin/profil',
        label: 'Profil Dinas',
        icon: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
      },
      {
        to: '/admin/profil-saya',
        label: 'Profil Saya',
        icon: '<path d="M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM12 14a7 7 0 0 0-7 7h14a7 7 0 0 0-7-7z"/>',
      },
      {
        to: '/admin/sosmed',
        label: 'API Sosmed',
        icon: '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>',
      },
      {
        to: '/admin/modul',
        label: 'Modul Publik',
        roles: ['superadmin', 'admin'],
        icon: '<line x1="4" x2="4" y1="21" y2="14"/><line x1="4" x2="4" y1="10" y2="3"/><line x1="12" x2="12" y1="21" y2="12"/><line x1="12" x2="12" y1="8" y2="3"/><line x1="20" x2="20" y1="21" y2="16"/><line x1="20" x2="20" y1="12" y2="3"/><line x1="2" x2="6" y1="14" y2="14"/><line x1="10" x2="14" y1="8" y2="8"/><line x1="18" x2="22" y1="16" y2="16"/>',
      },
    ],
  },
  {
    title: 'Pengguna',
    roles: ['superadmin', 'admin'],
    items: [
      {
        to: '/admin/pengguna',
        label: 'Kelola Pengguna',
        roles: ['superadmin', 'admin'],
        icon: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
      },
      {
        to: '/admin/log-aktivitas',
        label: 'Log Aktivitas',
        roles: ['superadmin', 'admin'],
        icon: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
      },
    ],
  },
]

export function roleCanSee(roles: string[] | undefined, role?: string | null) {
  if (!roles) return true
  if (!role) return false
  return roles.includes(role)
}

/** Menu yang boleh dilihat per role (struktur sama, item sudah difilter). */
export function visibleNavGroups(role?: string | null): AdminNavGroup[] {
  return adminNavGroups
    .filter((g) => roleCanSee(g.roles, role))
    .map((g) => ({
      ...g,
      items: g.items.filter((item) => roleCanSee(item.roles, role)),
    }))
    .filter((g) => g.items.length > 0)
}

/** Cocokkan path aktif. `/admin` hanya cocok persis agar tidak menelan semua. */
export function isNavActive(current: string, target: string) {
  if (target === '/admin') return current === '/admin'
  return current === target || current.startsWith(target + '/')
}

/** Path child harus persis agar `/admin/layanan` tidak dobel aktif dengan `/admin/layanan/ulasan`. */
export function isNavChildActive(current: string, target: string) {
  if (target === '/admin/layanan') {
    return current === '/admin/layanan' || current === '/admin/layanan/baru' || /^\/admin\/layanan\/\d+(\/edit)?$/.test(current)
  }
  if (target === '/admin/ppid') {
    return current === '/admin/ppid'
  }
  return current === target || current.startsWith(target + '/')
}

export function isNavItemActive(current: string, item: AdminNavItem) {
  if (item.children?.length) {
    return item.children.some((child) => isNavChildActive(current, child.to))
  }
  return isNavActive(current, item.to)
}

export interface SearchResultGroup extends AdminNavGroup {
  matchedItems: AdminNavItem[]
}

/** Filter menu berdasarkan kata kunci (label item maupun label anak). */
export function searchNavGroups(groups: AdminNavGroup[], query: string): SearchResultGroup[] {
  const q = query.trim().toLowerCase()
  if (!q) return groups.map((g) => ({ ...g, matchedItems: g.items }))

  const out: SearchResultGroup[] = []
  for (const group of groups) {
    const matchedItems: AdminNavItem[] = []
    for (const item of group.items) {
      const itemHit = item.label.toLowerCase().includes(q)
      const childHits = (item.children || []).filter((c) => c.label.toLowerCase().includes(q))
      if (itemHit || childHits.length) {
        matchedItems.push(itemHit ? item : { ...item, children: childHits })
      }
    }
    if (matchedItems.length) out.push({ ...group, matchedItems })
  }
  return out
}

export interface Crumb {
  label: string
  to?: string
}

const EXTRA_LABELS: Record<string, string> = {
  baru: 'Tambah Baru',
  edit: 'Edit',
}

function titleize(segment: string) {
  if (EXTRA_LABELS[segment]) return EXTRA_LABELS[segment]
  if (/^\d+$/.test(segment)) return `#${segment}`
  return segment
    .split('-')
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join(' ')
}

/**
 * Breadcrumb dari struktur menu. Halaman detail (mis. /admin/berita/12/edit)
 * menambahkan segmen sisa path di belakang label menu terpanjang yang cocok.
 */
export function resolveBreadcrumb(groups: AdminNavGroup[], path: string): Crumb[] {
  const crumbs: Crumb[] = [{ label: 'Dashboard', to: '/admin' }]
  if (path === '/admin' || path === '/admin/') {
    // Halaman aktif tidak perlu berupa link.
    delete crumbs[0]!.to
    return crumbs
  }

  let best: { item: AdminNavItem; child?: AdminNavChild; len: number } | null = null
  for (const group of groups) {
    for (const item of group.items) {
      const candidates: { item: AdminNavItem; child?: AdminNavChild; to: string }[] = [
        { item, to: item.to },
        ...(item.children || []).map((child) => ({ item, child, to: child.to })),
      ]
      for (const c of candidates) {
        const hit = c.to === '/admin' ? path === c.to : path === c.to || path.startsWith(c.to + '/')
        if (hit && (!best || c.to.length > best.len)) {
          best = { item: c.item, child: c.child, len: c.to.length }
        }
      }
    }
  }

  if (!best) {
    const rest = path.replace(/^\/admin\/?/, '')
    for (const segment of rest.split('/').filter(Boolean)) {
      crumbs.push({ label: titleize(segment) })
    }
    return crumbs
  }

  const basePath = best.child?.to ?? best.item.to
  crumbs.push({ label: best.item.label, to: best.item.to })
  if (best.child) crumbs.push({ label: best.child.label, to: best.child.to })

  const rest = path.slice(basePath.length).split('/').filter(Boolean)
  rest.forEach((segment, index) => {
    const isLast = index === rest.length - 1
    crumbs.push({
      label: titleize(segment),
      to: isLast ? undefined : `${basePath}/${rest.slice(0, index + 1).join('/')}`,
    })
  })

  // Item terakhir tidak perlu jadi link.
  if (crumbs.length > 1) delete crumbs[crumbs.length - 1]!.to
  return crumbs
}
