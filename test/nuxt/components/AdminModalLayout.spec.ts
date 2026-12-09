import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { h, nextTick } from 'vue'
import AdminModal from '~/components/admin/Modal.vue'
import AdminFormSection from '~/components/admin/form/Section.vue'
import AdminFormGrid from '~/components/admin/form/Grid.vue'
import AdminFormActions from '~/components/admin/form/Actions.vue'

describe('AdminModal', () => {
  it('renders the title, subtitle, and slot content', async () => {
    const wrapper = await mountSuspended(AdminModal, {
      props: { title: 'Tambah Bidang', subtitle: 'Bidang akan tampil di halaman profil' },
      slots: { default: () => '<p>Isi modal</p>' },
    })

    expect(wrapper.text()).toContain('Tambah Bidang')
    expect(wrapper.text()).toContain('Bidang akan tampil di halaman profil')
    expect(wrapper.text()).toContain('Isi modal')
  })

  it('is hidden until opened and emits open then close', async () => {
    const wrapper = await mountSuspended(AdminModal, {
      props: { title: 'Tambah Bidang' },
    })

    const overlay = wrapper.get('.hs-overlay')
    expect(overlay.classes()).toContain('hidden')

    ;(wrapper.vm as any).open()
    await nextTick()
    expect(wrapper.emitted('open')).toHaveLength(1)

    ;(wrapper.vm as any).close()
    await nextTick()
    expect(wrapper.emitted('close')).toHaveLength(1)
  })

  it('accepts an argument on open so existing callers keep working', async () => {
    const wrapper = await mountSuspended(AdminModal, {
      props: { title: 'Edit Bidang' },
    })

    ;(wrapper.vm as any).open({ id: 7, nama: 'Sekretariat' })
    await nextTick()

    expect(wrapper.emitted('open')).toHaveLength(1)
  })

  it('exposes an overlay id used by the Preline close button', async () => {
    const wrapper = await mountSuspended(AdminModal, {
      props: { title: 'Tambah Bidang' },
    })

    const overlayId = (wrapper.vm as any).overlayId as string
    expect(overlayId).toBeTruthy()
    expect(wrapper.get('.hs-overlay').attributes('id')).toBe(overlayId)
  })

  it('renders a footer only when the slot is provided', async () => {
    const withoutFooter = await mountSuspended(AdminModal, {
      props: { title: 'Tanpa footer' },
    })
    expect(withoutFooter.find('.border-t.bg-\\[var\\(--surface-2\\)\\]').exists()).toBe(false)

    const withFooter = await mountSuspended(AdminModal, {
      props: { title: 'Dengan footer' },
      slots: { footer: () => h('button', { type: 'button' }, 'Simpan') },
    })
    expect(withFooter.text()).toContain('Simpan')
  })

  it('applies the requested width class', async () => {
    const wrapper = await mountSuspended(AdminModal, {
      props: { title: 'Lebar', size: 'xl' },
    })

    expect(wrapper.html()).toContain('sm:max-w-[900px]')
  })
})

describe('AdminFormSection', () => {
  it('renders the title, description, and body', async () => {
    const wrapper = await mountSuspended(AdminFormSection, {
      props: { title: 'Publikasi', description: 'Wajib isi' },
      slots: { default: () => '<p>Isi section</p>' },
    })

    expect(wrapper.text()).toContain('Publikasi')
    expect(wrapper.text()).toContain('Wajib isi')
    expect(wrapper.text()).toContain('Isi section')
  })

  it('renders the actions slot on the right', async () => {
    const wrapper = await mountSuspended(AdminFormSection, {
      props: { title: 'SEO' },
      slots: { actions: () => '<span>80/100</span>' },
    })

    expect(wrapper.text()).toContain('80/100')
  })
})

describe('AdminFormGrid', () => {
  it('renders children in a responsive grid', async () => {
    const wrapper = await mountSuspended(AdminFormGrid, {
      props: { columns: 3 },
      slots: { default: () => [h('div', 'a'), h('div', 'b'), h('div', 'c')] },
    })

    expect(wrapper.text()).toContain('a')
    expect(wrapper.text()).toContain('c')
    expect(wrapper.html()).toContain('md:grid-cols-3')
  })
})

describe('AdminFormActions', () => {
  it('emits save and cancel', async () => {
    const wrapper = await mountSuspended(AdminFormActions)

    const buttons = wrapper.findAll('button')
    await buttons[0]!.trigger('click')
    await buttons[1]!.trigger('click')

    expect(wrapper.emitted('cancel')).toHaveLength(1)
    expect(wrapper.emitted('save')).toHaveLength(1)
  })

  it('shows the error and disables both buttons while saving', async () => {
    const wrapper = await mountSuspended(AdminFormActions, {
      props: { saving: true, error: 'Pertanyaan wajib diisi' },
    })

    expect(wrapper.get('[role="alert"]').text()).toBe('Pertanyaan wajib diisi')
    for (const button of wrapper.findAll('button')) {
      expect(button.attributes('disabled')).toBeDefined()
    }
    expect(wrapper.text()).toContain('Menyimpan...')
  })

  it('hides the save button when asked', async () => {
    const wrapper = await mountSuspended(AdminFormActions, {
      props: { showSave: false },
    })

    expect(wrapper.findAll('button')).toHaveLength(1)
  })
})
