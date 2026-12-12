import { beforeEach, describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { defineComponent, h, nextTick, reactive } from 'vue'
import { useDraftAutosave } from '~/composables/useDraftAutosave'

interface DraftData {
  title: string
}

/** Komponen uji minimal: satu state reaktif yang diautosave. */
function makeHarness(key = 'test') {
  return defineComponent({
    setup(_, { expose }) {
      const form = reactive<DraftData>({ title: '' })
      const draft = useDraftAutosave<DraftData>({
        key: () => key,
        snapshot: () => ({ title: form.title }),
        onRestore: (data) => {
          form.title = data.title
        },
        delay: 10,
      })
      expose({ form, draft })
      return () => h('div', form.title)
    },
  })
}

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

describe('useDraftAutosave', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('menyimpan snapshot ke localStorage setelah debounce', async () => {
    const wrapper = await mountSuspended(makeHarness('simpan'))
    const vm = wrapper.vm as any

    vm.form.title = 'Judul tersimpan'
    await nextTick()
    await wait(40)

    const raw = window.localStorage.getItem('berita-draft:simpan')
    expect(raw).toBeTruthy()
    expect(JSON.parse(raw!).data).toEqual({ title: 'Judul tersimpan' })
    expect(vm.draft.savedAt.value).toBeInstanceOf(Date)
    expect(vm.draft.isDirty.value).toBe(false)
  })

  it('menawarkan draft yang ditemukan saat mount, lalu memulihkannya', async () => {
    window.localStorage.setItem(
      'berita-draft:pulihkan',
      JSON.stringify({ savedAt: new Date().toISOString(), data: { title: 'Draft lama' } }),
    )

    const wrapper = await mountSuspended(makeHarness('pulihkan'))
    const vm = wrapper.vm as any

    expect(vm.draft.hasDraft.value).toBe(true)
    expect(vm.draft.draftSavedAt.value).toBeInstanceOf(Date)
    expect(vm.form.title).toBe('')

    vm.draft.restore()
    await nextTick()

    expect(vm.form.title).toBe('Draft lama')
    expect(vm.draft.hasDraft.value).toBe(false)
  })

  it('tidak menimpa draft yang belum diputuskan dengan ketikan baru', async () => {
    window.localStorage.setItem(
      'berita-draft:jangan-timpa',
      JSON.stringify({ savedAt: new Date().toISOString(), data: { title: 'Draft lama' } }),
    )

    const wrapper = await mountSuspended(makeHarness('jangan-timpa'))
    const vm = wrapper.vm as any

    vm.form.title = 'Ketik baru'
    await nextTick()
    await wait(40)

    const stored = JSON.parse(window.localStorage.getItem('berita-draft:jangan-timpa')!)
    expect(stored.data.title).toBe('Draft lama')
  })

  it('clear menghapus draft setelah simpan ke server', async () => {
    const wrapper = await mountSuspended(makeHarness('bersihkan'))
    const vm = wrapper.vm as any

    vm.form.title = 'Akan disimpan'
    await nextTick()
    await wait(40)
    expect(window.localStorage.getItem('berita-draft:bersihkan')).toBeTruthy()

    vm.draft.clear()
    await nextTick()

    expect(window.localStorage.getItem('berita-draft:bersihkan')).toBeNull()
    expect(vm.draft.savedAt.value).toBeNull()
  })

  it('discard membuang draft lama tanpa menyentuh form', async () => {
    window.localStorage.setItem(
      'berita-draft:buang',
      JSON.stringify({ savedAt: new Date().toISOString(), data: { title: 'Draft lama' } }),
    )

    const wrapper = await mountSuspended(makeHarness('buang'))
    const vm = wrapper.vm as any

    vm.draft.discard()
    await nextTick()

    expect(vm.draft.hasDraft.value).toBe(false)
    expect(window.localStorage.getItem('berita-draft:buang')).toBeNull()
    expect(vm.form.title).toBe('')
  })
})
