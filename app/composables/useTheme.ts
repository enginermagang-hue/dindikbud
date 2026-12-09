type Theme = 'light' | 'dark'

const systemDark = ref(false)
let initialized = false

export function useTheme() {
  const cookie = useCookie<Theme | null>('theme', {
    maxAge: 60 * 60 * 24 * 365,
    sameSite: 'lax',
    path: '/',
  })

  if (import.meta.client && !initialized) {
    initialized = true
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    systemDark.value = mq.matches
    mq.addEventListener('change', (e) => {
      systemDark.value = e.matches
    })
  }

  const isDark = computed<boolean>({
    get: () => (cookie.value ? cookie.value === 'dark' : systemDark.value),
    set: (v) => {
      cookie.value = v ? 'dark' : 'light'
    },
  })

  function toggle() {
    isDark.value = !isDark.value
  }

  if (import.meta.client) {
    watchEffect(() => {
      document.documentElement.classList.toggle('dark', isDark.value)
    })
  }

  return { isDark, toggle }
}
