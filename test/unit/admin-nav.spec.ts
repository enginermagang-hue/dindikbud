import { describe, expect, it } from 'vitest'
import {
  adminNavGroups,
  isNavActive,
  isNavChildActive,
  isNavItemActive,
  resolveBreadcrumb,
  roleCanSee,
  searchNavGroups,
  visibleNavGroups,
} from '../../app/composables/useAdminNav'

describe('roleCanSee', () => {
  it('membuka item tanpa batasan role untuk siapa pun', () => {
    expect(roleCanSee(undefined, 'editor')).toBe(true)
    expect(roleCanSee(undefined, undefined)).toBe(true)
  })

  it('menolak role yang tidak terdaftar, termasuk sesi tanpa role', () => {
    expect(roleCanSee(['admin'], 'editor')).toBe(false)
    expect(roleCanSee(['admin'], undefined)).toBe(false)
    expect(roleCanSee(['admin'], null)).toBe(false)
  })

  it('menerima role yang terdaftar', () => {
    expect(roleCanSee(['superadmin', 'admin'], 'admin')).toBe(true)
  })
})

describe('visibleNavGroups', () => {
  it('menyembunyikan grup Pengguna dari editor', () => {
    const titles = visibleNavGroups('editor').map((g) => g.title)
    expect(titles).not.toContain('Pengguna')
  })

  it('menampilkan grup Pengguna untuk admin', () => {
    const titles = visibleNavGroups('admin').map((g) => g.title)
    expect(titles).toContain('Pengguna')
  })

  it('tidak pernah menyisakan grup kosong setelah difilter', () => {
    for (const role of ['superadmin', 'admin', 'editor', 'penulis']) {
      for (const group of visibleNavGroups(role)) {
        expect(group.items.length).toBeGreaterThan(0)
      }
    }
  })

  it('memberi penulis akses ke berita dan galeri saja', () => {
    const items = visibleNavGroups('penulis').flatMap((g) => g.items.map((i) => i.to))
    expect(items).toContain('/admin/berita')
    expect(items).toContain('/admin/galeri')
    expect(items).not.toContain('/admin/kategori')
  })

  it('membatasi halaman Modul Publik ke superadmin dan admin', () => {
    const pathsFor = (role: string) => visibleNavGroups(role).flatMap((g) => g.items.map((i) => i.to))
    expect(pathsFor('superadmin')).toContain('/admin/modul')
    expect(pathsFor('admin')).toContain('/admin/modul')
    expect(pathsFor('editor')).not.toContain('/admin/modul')
    expect(pathsFor('penulis')).not.toContain('/admin/modul')
  })
})

describe('isNavActive', () => {
  it('mencocokkan /admin hanya secara persis agar tidak menelan semua menu', () => {
    expect(isNavActive('/admin', '/admin')).toBe(true)
    expect(isNavActive('/admin/berita', '/admin')).toBe(false)
  })

  it('mencocokkan path turunan untuk menu biasa', () => {
    expect(isNavActive('/admin/berita', '/admin/berita')).toBe(true)
    expect(isNavActive('/admin/berita/12/edit', '/admin/berita')).toBe(true)
    expect(isNavActive('/admin/berita-lain', '/admin/berita')).toBe(false)
  })
})

describe('isNavChildActive', () => {
  it('menandai halaman baru/edit sebagai bagian dari daftar layanan', () => {
    expect(isNavChildActive('/admin/layanan/baru', '/admin/layanan')).toBe(true)
    expect(isNavChildActive('/admin/layanan/7', '/admin/layanan')).toBe(true)
    expect(isNavChildActive('/admin/layanan/7/edit', '/admin/layanan')).toBe(true)
  })

  it('tidak membuat daftar layanan ikut aktif di halaman ajuan/ulasan', () => {
    expect(isNavChildActive('/admin/layanan/ajuan', '/admin/layanan')).toBe(false)
    expect(isNavChildActive('/admin/layanan/ulasan', '/admin/layanan')).toBe(false)
  })
})

describe('isNavItemActive', () => {
  const layanan = adminNavGroups
    .flatMap((g) => g.items)
    .find((i) => i.to === '/admin/layanan')!

  it('aktif bila salah satu anaknya aktif', () => {
    expect(isNavItemActive('/admin/layanan/ulasan', layanan)).toBe(true)
  })

  it('tidak aktif di halaman yang tidak berhubungan', () => {
    expect(isNavItemActive('/admin/berita', layanan)).toBe(false)
  })
})

describe('searchNavGroups', () => {
  it('mengembalikan semua item saat kata kunci kosong', () => {
    const result = searchNavGroups(adminNavGroups, '   ')
    expect(result.flatMap((g) => g.matchedItems).length)
      .toBe(adminNavGroups.flatMap((g) => g.items).length)
  })

  it('menemukan item berdasarkan label, tanpa peka huruf besar/kecil', () => {
    const result = searchNavGroups(adminNavGroups, 'berita')
    const labels = result.flatMap((g) => g.matchedItems.map((i) => i.label))
    expect(labels).toContain('Berita')
  })

  it('menyaring anak submenu dan menyisakan hanya yang cocok', () => {
    const result = searchNavGroups(adminNavGroups, 'ulasan')
    const layanan = result.flatMap((g) => g.matchedItems).find((i) => i.to === '/admin/layanan')
    expect(layanan?.children?.map((c) => c.label)).toEqual(['Ulasan Layanan'])
  })

  it('mengembalikan daftar kosong bila tidak ada yang cocok', () => {
    expect(searchNavGroups(adminNavGroups, 'zzz-tidak-ada')).toEqual([])
  })
})

describe('resolveBreadcrumb', () => {
  it('menghasilkan satu crumb tanpa link di dashboard', () => {
    expect(resolveBreadcrumb(adminNavGroups, '/admin')).toEqual([{ label: 'Dashboard' }])
  })

  it('membangun breadcrumb dari struktur menu untuk halaman tingkat satu', () => {
    const crumbs = resolveBreadcrumb(adminNavGroups, '/admin/berita')
    expect(crumbs[0]).toEqual({ label: 'Dashboard', to: '/admin' })
    expect(crumbs.at(-1)).toEqual({ label: 'Berita' })
  })

  it('menambahkan segmen detail di belakang menu terpanjang yang cocok', () => {
    const crumbs = resolveBreadcrumb(adminNavGroups, '/admin/berita/12/edit')
    expect(crumbs.map((c) => c.label)).toEqual(['Dashboard', 'Berita', '#12', 'Edit'])
  })

  it('tidak menjadikan crumb terakhir sebagai link', () => {
    const crumbs = resolveBreadcrumb(adminNavGroups, '/admin/layanan/ulasan')
    expect(crumbs.at(-1)?.to).toBeUndefined()
  })

  it('memecah path tak dikenal menjadi label yang bisa dibaca', () => {
    const crumbs = resolveBreadcrumb(adminNavGroups, '/admin/tidak-ada-halaman')
    expect(crumbs.map((c) => c.label)).toContain('Tidak Ada Halaman')
  })
})
