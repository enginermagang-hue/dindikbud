import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { defineComponent, h, nextTick, ref } from 'vue'
import { useTextareaAutoHeight } from '~/composables/useTextareaAutoHeight'

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * Komponen uji minimal: textarea + composable, meniru pemakaian di
 * `BeritaForm` (atribut Preline dipasang, nilainya reaktif).
 */
function makeHarness(delay = 10) {
  return defineComponent({
    setup(_, { expose }) {
      const el = ref<HTMLTextAreaElement | null>(null)
      const value = ref('')
      const api = useTextareaAutoHeight(el, value, { delay })
      expose({ el, value, api })
      return () =>
        h('textarea', {
          ref: (node: any) => { el.value = node },
          'value': value.value,
          'data-hs-textarea-auto-height': '',
          'onInput': (event: Event) => { value.value = (event.target as HTMLTextAreaElement).value },
        })
    },
  })
}

describe('useTextareaAutoHeight', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('asks Preline to re-measure when the value changes programmatically', async () => {
    const wrapper = await mountSuspended(makeHarness())
    const el = wrapper.get('textarea').element as HTMLTextAreaElement

    // Plugin Preline hanya mendengar event `input`; composable mengirim ulang.
    // (`new Event('input')` tidak mengubah `el.value` - yang diuji adalah
    // pemicunya, karena plugin membaca `scrollHeight` dari DOM.)
    const spy = vi.fn()
    el.addEventListener('input', spy)

    // Perubahan programatik (restore draft / hidrasi data server).
    ;(wrapper.vm as any).value = 'Judul dari draft lokal'
    await nextTick()
    await wait(40)

    expect(spy).toHaveBeenCalledTimes(1)
  })

  it('re-measures on window resize so breakpoint font changes are respected', async () => {
    const wrapper = await mountSuspended(makeHarness())
    const el = wrapper.get('textarea').element as HTMLTextAreaElement
    const spy = vi.fn()
    el.addEventListener('input', spy)

    window.dispatchEvent(new Event('resize'))
    await wait(40)

    expect(spy).toHaveBeenCalled()
  })

  it('debounces bursts of changes into a single measurement', async () => {
    const wrapper = await mountSuspended(makeHarness(30))
    const el = wrapper.get('textarea').element as HTMLTextAreaElement
    const spy = vi.fn()
    el.addEventListener('input', spy)

    const vm = wrapper.vm as any
    vm.value = 'a'
    vm.value = 'ab'
    vm.value = 'abc'
    await nextTick()
    await wait(90)

    expect(spy).toHaveBeenCalledTimes(1)
  })

  it('stops listening to resize after unmount', async () => {
    const wrapper = await mountSuspended(makeHarness())
    const remove = vi.spyOn(window, 'removeEventListener')

    wrapper.unmount()

    expect(remove).toHaveBeenCalledWith('resize', expect.any(Function))
  })
})
