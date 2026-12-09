const FOCUSABLE_SELECTOR = [
  'a[href]',
  'area[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'iframe',
  '[tabindex]:not([tabindex="-1"])',
  '[contenteditable="true"]',
].join(',')

/**
 * Tahan fokus keyboard di dalam elemen overlay selama aktif, dan
 * kembalikan fokus ke elemen pemicu saat overlay ditutup.
 */
export function useFocusTrap(isActive: () => boolean, container: Ref<HTMLElement | null>) {
  if (!import.meta.client) return

  let previouslyFocused: HTMLElement | null = null

  function focusableItems(): HTMLElement[] {
    const root = container.value
    if (!root) return []
    return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR))
      .filter((el) => el.offsetParent !== null)
  }

  function onKeydown(event: KeyboardEvent) {
    if (event.key !== 'Tab' || !isActive()) return
    const root = container.value
    if (!root) return

    const items = focusableItems()
    if (!items.length) {
      event.preventDefault()
      root.focus?.()
      return
    }

    const first = items[0]
    const last = items[items.length - 1]
    if (!first || !last) return
    const active = document.activeElement
    const inside = active instanceof Node && root.contains(active)

    if (!inside) {
      event.preventDefault()
      first.focus()
    } else if (event.shiftKey && active === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && active === last) {
      event.preventDefault()
      first.focus()
    }
  }

  watch(isActive, async (active) => {
    if (active) {
      previouslyFocused = document.activeElement as HTMLElement | null
      document.addEventListener('keydown', onKeydown)
      await nextTick()
      const root = container.value
      const target = root?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR) || root
      target?.focus?.()
    } else {
      document.removeEventListener('keydown', onKeydown)
      previouslyFocused?.focus?.()
      previouslyFocused = null
    }
  }, { immediate: true })

  onBeforeUnmount(() => {
    document.removeEventListener('keydown', onKeydown)
  })
}
