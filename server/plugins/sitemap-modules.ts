import { useDb } from '../utils/db'
import { settings } from '../db/schema'
import { isModuleEnabled, moduleForPath, PUBLIC_MODULES } from '#shared/utils/public-modules'

/**
 * Membuang URL modul publik yang dinonaktifkan dari `/sitemap.xml`.
 *
 * Halaman sudah di-404-kan oleh middleware dan tautannya hilang dari navigasi;
 * tanpa ini crawler masih menemukan URL mati di sitemap. Hook
 * `sitemap:resolved` berjalan sebelum XML dirender sehingga cukup memfilter
 * daftar entry, bukan menyentuh sumber datanya.
 *
 * Catatan: sitemap produksi di-cache `cacheMaxAgeSeconds` (default 600 detik),
 * jadi perubahan baru terlihat paling lambat ~10 menit setelah disimpan.
 */
export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook('sitemap:resolved', async (ctx: any) => {
    const urls = ctx?.urls
    if (!Array.isArray(urls) || !urls.length) return

    let map: Record<string, string | null>
    try {
      const db = useDb()
      const rows = await db
        .select({ key: settings.key, value: settings.value })
        .from(settings)
      map = rows.reduce<Record<string, string | null>>((acc, r) => {
        acc[r.key] = r.value
        return acc
      }, {})
    } catch (error) {
      // Fail-open: jangan hilangkan URL hanya karena DB sesaat tidak bisa dibaca.
      console.warn('[sitemap-modules] gagal membaca settings:', (error as Error)?.message)
      return
    }

    const disabled = new Set(
      PUBLIC_MODULES.filter((m) => !isModuleEnabled(map, m.key)).map((m) => m.key),
    )
    if (!disabled.size) return

    ctx.urls = urls.filter((entry: any) => {
      const raw = entry?._relativeLoc || entry?.loc || entry?.url || ''
      let pathname = String(raw)
      // `loc` sudah absolut saat hook ini berjalan; buang origin-nya.
      if (/^https?:\/\//i.test(pathname)) {
        try {
          pathname = new URL(pathname).pathname
        } catch {
          return true
        }
      }
      const key = moduleForPath(pathname)
      if (!key) return true
      return !disabled.has(key)
    })
  })
})
