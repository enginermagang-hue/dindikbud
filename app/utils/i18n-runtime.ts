import { useNuxtApp } from '#imports'

/**
 * Helper locale untuk komponen/fungsi non-setup (mis. formatter tanggal di
 * dalam computed). Membaca locale aktif sehingga hasilnya reaktif saat bahasa
 * diganti.
 */
export function currentLocaleCode(): 'id' | 'en' {
  try {
    const i18n = useNuxtApp().$i18n as any
    const code = String(i18n?.locale?.value ?? i18n?.locale ?? 'id')
    return code === 'en' ? 'en' : 'id'
  } catch {
    return 'id'
  }
}

/** Tag locale untuk Intl/toLocaleDateString. */
export function dateLocaleTag(): string {
  return currentLocaleCode() === 'en' ? 'en-US' : 'id-ID'
}

/** Terjemahan di luar setup (mis. label status di composable). */
export function tRuntime(key: string, params?: Record<string, unknown>): string {
  try {
    const i18n = useNuxtApp().$i18n as any
    return String(i18n.t(key, params ?? {}))
  } catch {
    return key
  }
}
