import { isModuleEnabled, moduleForPath } from '#shared/utils/public-modules'

/**
 * Menyembunyikan halaman modul publik yang dinonaktifkan dari admin.
 *
 * Menu, section beranda, dan tautan sudah difilter di komponen; middleware ini
 * menutup celah akses langsung ke URL (mis. bookmark `/agenda`). Halaman yang
 * dimatikan dijawab 404 lewat `app/error.vue` yang sudah ada.
 *
 * Sengaja fail-open: bila `/api/settings` gagal, situs tetap tampil normal
 * daripada seluruh halaman publik ikut mati karena gangguan API.
 *
 * Sengaja tanpa cache: hanya path modul yang memicu request, dan status harus
 * langsung mengikuti perubahan dari halaman admin (navigasi klien tidak reload).
 */
export default defineNuxtRouteMiddleware(async (to) => {
  // Area admin & API tidak pernah diblokir modul.
  if (to.path.startsWith('/admin') || to.path.startsWith('/api')) return

  const key = moduleForPath(to.path)
  if (!key) return

  let settings: Record<string, any>
  try {
    settings = await $fetch<Record<string, any>>('/api/settings')
  } catch {
    return
  }

  if (!isModuleEnabled(settings, key)) {
    throw createError({ statusCode: 404, statusMessage: 'Not Found', fatal: true })
  }
})
