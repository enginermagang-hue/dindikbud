/**
 * Akses status modul publik dari komponen.
 *
 * Memakai URL `/api/settings` yang sama dengan header/beranda/footer sehingga
 * `useFetch` men-dedupe request-nya saat SSR — satu query DB untuk seluruh
 * halaman, bukan satu per komponen.
 */
import type { PublicModuleKey } from '#shared/utils/public-modules'
import { isModuleEnabled, PUBLIC_MODULES } from '#shared/utils/public-modules'

export function useModules() {
  const { data } = useFetch<Record<string, any>>('/api/settings')

  const settings = computed<Record<string, any>>(() => data.value || {})

  function isEnabled(key: PublicModuleKey): boolean {
    return isModuleEnabled(settings.value, key)
  }

  const enabledKeys = computed<PublicModuleKey[]>(
    () => PUBLIC_MODULES.filter((m) => isEnabled(m.key)).map((m) => m.key),
  )

  return { settings, isEnabled, enabledKeys }
}
