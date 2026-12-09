import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { nextTick } from 'vue'
import AdminBidangModal from '~/components/admin/BidangModal.vue'

const existing = {
  nama: 'Sekretariat',
  staf: 12,
  peg: '12 Pegawai',
  email: 'sekretariat@disdikbud.go.id',
  kontak: '0380-123456',
  tugas: 'Melayani administrasi dinas',
  deskripsi: 'Urusan kesekretariatan',
  fungsi: ['Mengelola surat', 'Menyusun laporan'],
  seksi: [{ nama: 'Umum', deskripsi: 'Rumah tangga' }],
  program: ['Digitalisasi arsip', 'Pelatihan staf'],
}

describe('AdminBidangModal', () => {
  it('renders all fields inside the shared modal', async () => {
    const wrapper = await mountSuspended(AdminBidangModal)

    expect(wrapper.text()).toContain('Nama Bidang')
    expect(wrapper.text()).toContain('Tugas Bidang')
    expect(wrapper.text()).toContain('Program Unggulan')
    expect(wrapper.findAll('input').length).toBeGreaterThanOrEqual(5)
    expect(wrapper.findAll('textarea').length).toBeGreaterThanOrEqual(4)
  })

  it('fills the form when opened with an existing item', async () => {
    const wrapper = await mountSuspended(AdminBidangModal)

    ;(wrapper.vm as any).open(existing, 0)
    await nextTick()

    const nama = wrapper.findAll('input')[0]!.element as HTMLInputElement
    expect(nama.value).toBe('Sekretariat')
    expect(wrapper.text()).toContain('Edit Bidang')

    const textareas = wrapper.findAll('textarea').map(node => (node.element as HTMLTextAreaElement).value)
    expect(textareas.some(value => value.includes('Mengelola surat'))).toBe(true)
  })

  it('shows the add title when opened without an item', async () => {
    const wrapper = await mountSuspended(AdminBidangModal)

    ;(wrapper.vm as any).open()
    await nextTick()

    expect(wrapper.text()).toContain('Tambah Bidang')
  })

  it('emits the normalised bidang when saved', async () => {
    const wrapper = await mountSuspended(AdminBidangModal)

    ;(wrapper.vm as any).open(existing, 0)
    await nextTick()

    const saveButton = wrapper.findAll('button').find(button => button.text().includes('Simpan'))!
    await saveButton.trigger('click')

    const saved = wrapper.emitted('saved')?.[0]?.[0] as any
    expect(saved.nama).toBe('Sekretariat')
    expect(saved.fungsi).toEqual(['Mengelola surat', 'Menyusun laporan'])
    expect(saved.seksi).toEqual([{ nama: 'Umum', deskripsi: 'Rumah tangga' }])
    expect(saved.program).toEqual(['Digitalisasi arsip', 'Pelatihan staf'])
  })

  it('disables saving while the name is empty', async () => {
    const wrapper = await mountSuspended(AdminBidangModal)

    ;(wrapper.vm as any).open()
    await nextTick()

    const saveButton = wrapper.findAll('button').find(button => button.text().includes('Simpan'))!
    expect(saveButton.attributes('disabled')).toBeDefined()
  })

  it('keeps the existing data shape when saving a new bidang', async () => {
    const wrapper = await mountSuspended(AdminBidangModal)

    ;(wrapper.vm as any).open()
    await nextTick()

    await wrapper.findAll('input')[0]!.setValue('Bidang Baru')
    const saveButton = wrapper.findAll('button').find(button => button.text().includes('Simpan'))!
    await saveButton.trigger('click')

    const saved = wrapper.emitted('saved')?.[0]?.[0] as any
    expect(saved).toEqual({
      nama: 'Bidang Baru',
      staf: 0,
      peg: '',
      email: '',
      kontak: '',
      tugas: '',
      deskripsi: '',
      fungsi: [],
      seksi: [],
      program: [],
    })
  })
})
