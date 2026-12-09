let lockCount = 0
let savedOverflow = ''
let savedPaddingRight = ''

function applyLock() {
  const body = document.body
  const scrollbar = window.innerWidth - document.documentElement.clientWidth
  savedOverflow = body.style.overflow
  savedPaddingRight = body.style.paddingRight
  body.style.overflow = 'hidden'
  if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`
}

function releaseLock() {
  const body = document.body
  body.style.overflow = savedOverflow
  body.style.paddingRight = savedPaddingRight
}

/**
 * Kunci scroll halaman selama overlay aktif. Aman dipakai bersamaan
 * oleh beberapa overlay (dihitung dengan ref-count).
 */
export function useScrollLock(isActive: () => boolean) {
  if (!import.meta.client) return

  let held = false
  const sync = (active: boolean) => {
    if (active && !held) {
      held = true
      if (lockCount++ === 0) applyLock()
    } else if (!active && held) {
      held = false
      if (--lockCount === 0) releaseLock()
    }
  }

  watch(isActive, sync, { immediate: true })
  onBeforeUnmount(() => sync(false))
}
