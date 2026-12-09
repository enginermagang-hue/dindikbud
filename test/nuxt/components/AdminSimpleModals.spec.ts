import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { nextTick } from 'vue'
import AdminCabangModal from '~/components/admin/CabangModal.vue'
import AdminGaleriAlbumModal from '~/components/admin/GaleriAlbumModal.vue'
import AdminDasarHukumModal from '~/components/admin/DasarHukumModal.vue'
import AdminFaqModal from '~/components/admin/FaqModal.vue'
import AdminDownloadModal from '~/components/admin/DownloadModal.vue'
import AdminPpidKontenModal from '~/components/admin/PpidKontenModal.vue'
import AdminPpidDokumenModal from '~/components/admin/PpidDokumenModal.vue'
import AdminPpidPermohonanModal from '~/components/admin/PpidPermohonanModal.vue'
import AdminStrukturPejabatModal from '~/components/admin/StrukturPejabatModal.vue'
import AdminPengaduanModal from '~/components/admin/PengaduanModal.vue'

function saveButton(wrapper: { findAll: (selector: string) => Array<{ text: () => string, trigger: (event: string) => Promise<void>, attributes: (name: string) => string | undefined }> }) {
  // Tombol simpan selalu yang terakhir dirender (footer/aksi ada setelah body).
  return wrapper.findAll('button').at(-1)
}

describe('AdminCabangModal', () => {
  it('renders every field and fills them from an existing row', async () => {
    const wrapper = await mountSuspended(AdminCabangModal)

    ;(wrapper.vm as any).open({ wilayah: 'WILAYAH I', nama: 'Cabang Kupang', kabupaten: 'Kupang', koordinator: 'Budi', alamat: 'Jl. Merdeka', sekolah: 12 }, 0)
    await nextTick()

    const values = wrapper.findAll('input').map(node => (node.element as HTMLInputElement).value)
    expect(values).toEqual(['WILAYAH I', 'Cabang Kupang', 'Kupang', 'Budi', 'Jl. Merdeka', '12'])
    expect(wrapper.text()).toContain('Edit Cabang Dinas')
  })

  it('emits the trimmed payload with a numeric school count', async () => {
    const wrapper = await mountSuspended(AdminCabangModal)

    ;(wrapper.vm as any).open()
    await nextTick()
    await wrapper.findAll('input')[1]!.setValue('  Cabang Baru  ')
    await wrapper.findAll('input')[5]!.setValue('7')
    await saveButton(wrapper)!.trigger('click')

    expect(wrapper.emitted('saved')?.[0]?.[0]).toEqual({
      wilayah: '',
      nama: 'Cabang Baru',
      kabupaten: '',
      koordinator: '',
      alamat: '',
      sekolah: 7,
    })
  })

  it('disables saving until the name is filled', async () => {
    const wrapper = await mountSuspended(AdminCabangModal)

    ;(wrapper.vm as any).open()
    await nextTick()

    expect(saveButton(wrapper)!.attributes('disabled')).toBeDefined()
  })
})

describe('AdminGaleriAlbumModal', () => {
  it('fills the album and shows the cover preview', async () => {
    const wrapper = await mountSuspended(AdminGaleriAlbumModal)

    ;(wrapper.vm as any).open({ id: 3, title: 'Hardiknas', description: 'Peringatan', coverImageId: 9, status: 'arsip' })
    await nextTick()

    expect((wrapper.findAll('input')[0]!.element as HTMLInputElement).value).toBe('Hardiknas')
    expect((wrapper.findAll('textarea')[0]!.element as HTMLTextAreaElement).value).toBe('Peringatan')
    // Pratinjau cover lama dirender oleh daftar berkas yang sudah ada, bukan
    // oleh placeholder Preline yang tersembunyi.
    expect(wrapper.get('ul img').attributes('src')).toBe('/api/media/9')
    expect(wrapper.text()).toContain('Edit Album')

    wrapper.unmount()
  })

  it('refuses to save without a title', async () => {
    const wrapper = await mountSuspended(AdminGaleriAlbumModal)

    ;(wrapper.vm as any).open()
    await nextTick()

    expect(saveButton(wrapper)!.attributes('disabled')).toBeDefined()
    wrapper.unmount()
  })
})

describe('AdminDasarHukumModal', () => {
  it('fills every field from an existing regulation', async () => {
    const wrapper = await mountSuspended(AdminDasarHukumModal)

    ;(wrapper.vm as any).open({ nama: 'Pergub 45', tahun: '2023', jenis: 'Peraturan Gubernur', deskripsi: 'Tentang', file_url: '/x.pdf', file_name: 'x.pdf', ukuran: '1 MB' }, 2)
    await nextTick()

    const values = wrapper.findAll('input').map(node => (node.element as HTMLInputElement).value)
    expect(values.slice(0, 2)).toEqual(['Pergub 45', '2023'])
    expect(wrapper.text()).toContain('Edit Peraturan')
    expect(wrapper.text()).toContain('x.pdf')
    expect(wrapper.text()).toContain('Simpan Perubahan')
  })

  it('emits the same payload shape as before', async () => {
    const wrapper = await mountSuspended(AdminDasarHukumModal)

    ;(wrapper.vm as any).open()
    await nextTick()
    await wrapper.findAll('input')[0]!.setValue('Pergub 1')
    await wrapper.findAll('input')[1]!.setValue('2024')
    await saveButton(wrapper)!.trigger('click')

    expect(wrapper.emitted('saved')?.[0]?.[0]).toEqual({
      nama: 'Pergub 1',
      tahun: '2024',
      deskripsi: '',
      jenis: '',
      file_url: '',
      file_name: '',
      ukuran: '',
    })
  })
})

describe('AdminFaqModal', () => {
  it('renders the category options and the shared tag input', async () => {
    const wrapper = await mountSuspended(AdminFaqModal, {
      props: { categories: ['Umum', 'BOS'] },
    })

    ;(wrapper.vm as any).open()
    await nextTick()

    const options = wrapper.findAll('option').map(option => option.text())
    expect(options).toContain('Umum')
    expect(options).toContain('BOS')
    expect(options).toContain('+ Tambah Kategori Baru')
    expect(wrapper.text()).toContain('Tambah FAQ Baru')
  })

  it('parses comma separated tags into the tag input', async () => {
    const wrapper = await mountSuspended(AdminFaqModal)

    ;(wrapper.vm as any).open({ id: 1, question: 'Apa itu?', answer: 'Ini', tags: 'bos, ijazah', active: false, showHomepage: true })
    await nextTick()

    expect(wrapper.text()).toContain('bos')
    expect(wrapper.text()).toContain('ijazah')
    expect(wrapper.text()).toContain('Edit FAQ')
  })

  it('disables saving when question or answer is empty', async () => {
    const wrapper = await mountSuspended(AdminFaqModal)

    ;(wrapper.vm as any).open({ id: 1, question: 'Apa itu?', answer: '', tags: '' })
    await nextTick()

    await saveButton(wrapper)!.trigger('click')
    expect(wrapper.emitted('saved')).toBeUndefined()
    expect(wrapper.get('[role="alert"]').text()).toBe('Pertanyaan dan jawaban wajib diisi')
  })
})

describe('AdminDownloadModal', () => {
  it('fills the document and keeps the file requirement', async () => {
    const wrapper = await mountSuspended(AdminDownloadModal)

    ;(wrapper.vm as any).open({ id: 4, title: 'Formulir', description: 'Isi', category: 'Formulir', tags: 'ppdb, 2026', fileName: 'form.pdf', size: 2048, status: 'nonaktif' })
    await nextTick()

    expect((wrapper.findAll('input')[0]!.element as HTMLInputElement).value).toBe('Formulir')
    expect(wrapper.text()).toContain('form.pdf')
    expect(wrapper.text()).toContain('2.0 KB')
    expect(wrapper.text()).toContain('ppdb')
    expect(saveButton(wrapper)!.attributes('disabled')).toBeDefined()
  })

  it('shows an error when saving without a file', async () => {
    const wrapper = await mountSuspended(AdminDownloadModal)

    ;(wrapper.vm as any).open({ title: 'Tanpa file' })
    await nextTick()

    await (wrapper.vm as any).save()
    expect(wrapper.get('[role="alert"]').text()).toBe('File wajib diupload')
  })
})

describe('AdminPpidKontenModal', () => {
  it('parses the stored contact JSON', async () => {
    const wrapper = await mountSuspended(AdminPpidKontenModal)

    ;(wrapper.vm as any).open({
      ppid_tentang: 'Tentang PPID',
      ppid_kontak: JSON.stringify({ alamat: 'Jl. A', email: 'a@b.c', telepon: '123', jamLayanan: '08.00' }),
    })
    await nextTick()

    expect((wrapper.findAll('textarea')[0]!.element as HTMLTextAreaElement).value).toBe('Tentang PPID')
    const values = wrapper.findAll('input').map(node => (node.element as HTMLInputElement).value)
    expect(values).toEqual(['Jl. A', 'a@b.c', '123', '08.00'])
  })
})

describe('AdminPpidDokumenModal', () => {
  it('renders the category and status option cards from the stored row', async () => {
    const wrapper = await mountSuspended(AdminPpidDokumenModal)

    ;(wrapper.vm as any).open({ id: 8, kategori: 'pengadaan', title: 'Laporan', tahun: '2026', order: 3, status: 'draft' })
    await nextTick()

    const checked = wrapper.findAll('[role="radio"][aria-checked="true"]').map(node => node.text())
    expect(checked.join(' ')).toContain('Pengadaan')
    expect(checked.join(' ')).toContain('Draft')
    expect(wrapper.text()).toContain('Edit Dokumen PPID')
  })

  it('rejects saving without a title', async () => {
    const wrapper = await mountSuspended(AdminPpidDokumenModal)

    ;(wrapper.vm as any).open()
    await nextTick()

    await (wrapper.vm as any).save()
    expect(wrapper.get('[role="alert"]').text()).toBe('Judul wajib diisi')
  })
})

describe('AdminStrukturPejabatModal', () => {
  it('fills the official and shows initials when there is no photo', async () => {
    const wrapper = await mountSuspended(AdminStrukturPejabatModal)

    ;(wrapper.vm as any).open({ nama: 'Ambrosius Kodo', jabatan: 'Kepala Dinas', eselon: 'II.a', tampil: false }, 1)
    await nextTick()

    expect(wrapper.text()).toContain('AK')
    expect(wrapper.text()).toContain('Edit Pejabat')
    expect(wrapper.text()).toContain('Simpan Perubahan')
    expect((wrapper.findAll('input')[0]!.element as HTMLInputElement).value).toBe('Ambrosius Kodo')
  })

  it('emits the same payload shape', async () => {
    const wrapper = await mountSuspended(AdminStrukturPejabatModal)

    ;(wrapper.vm as any).open()
    await nextTick()
    await wrapper.findAll('input')[0]!.setValue('Nama')
    await wrapper.findAll('input')[1]!.setValue('Jabatan')
    await saveButton(wrapper)!.trigger('click')

    expect(wrapper.emitted('saved')?.[0]?.[0]).toMatchObject({
      nama: 'Nama',
      jabatan: 'Jabatan',
      status: 'Aktif',
      foto_url: '',
      tampil: true,
    })
  })
})

describe('AdminPengaduanModal', () => {
  it('shows the complaint details and the status badge', async () => {
    const wrapper = await mountSuspended(AdminPengaduanModal)

    ;(wrapper.vm as any).open({ id: 2, ticketNo: 'TKT-001', name: 'Sari', email: 's@x.id', phone: '', subject: 'Jalan rusak', message: 'Mohon diperbaiki', status: 'diproses', createdAt: '2026-01-02T03:04:00Z' })
    await nextTick()

    expect(wrapper.text()).toContain('TKT-001')
    expect(wrapper.text()).toContain('Jalan rusak')
    expect(wrapper.text()).toContain('Mohon diperbaiki')
    expect(wrapper.text()).toContain('Diproses')
    expect(wrapper.text()).toContain('—')
  })

  it('does not save when no complaint id is loaded', async () => {
    const wrapper = await mountSuspended(AdminPengaduanModal)

    ;(wrapper.vm as any).open()
    await nextTick()

    await (wrapper.vm as any).save()
    expect(wrapper.emitted('saved')).toBeUndefined()
  })
})

describe('AdminPpidPermohonanModal', () => {
  it('shows the request details and the status badge', async () => {
    const wrapper = await mountSuspended(AdminPpidPermohonanModal)

    ;(wrapper.vm as any).open({
      id: 3,
      ticketNo: 'PPID-003',
      jenis: 'permohonan',
      name: 'Yohanes',
      email: 'y@x.id',
      phone: '',
      identityNo: '123',
      alamat: 'Kupang',
      rincian: 'Minta salinan dokumen',
      tujuan: 'Riset',
      caraPeroleh: 'Email',
      status: 'diproses',
      createdAt: '2026-02-03T04:05:00Z',
    })
    await nextTick()

    expect(wrapper.text()).toContain('Detail Permohonan')
    expect(wrapper.text()).toContain('PPID-003')
    expect(wrapper.text()).toContain('Minta salinan dokumen')
    expect(wrapper.text()).toContain('Diproses')
    expect(wrapper.text()).toContain('—')
  })

  it('does not save when no request id is loaded', async () => {
    const wrapper = await mountSuspended(AdminPpidPermohonanModal)

    ;(wrapper.vm as any).open()
    await nextTick()
    await (wrapper.vm as any).save()

    expect(wrapper.emitted('saved')).toBeUndefined()
  })
})

describe('admin modal shells', () => {
  it('all migrated modals share the single Preline overlay shell', async () => {
    const modals: Array<{ name: string, mount: () => Promise<any> }> = [
      { name: 'CabangModal', mount: () => mountSuspended(AdminCabangModal) },
      { name: 'GaleriAlbumModal', mount: () => mountSuspended(AdminGaleriAlbumModal) },
      { name: 'DasarHukumModal', mount: () => mountSuspended(AdminDasarHukumModal) },
      { name: 'FaqModal', mount: () => mountSuspended(AdminFaqModal) },
      { name: 'DownloadModal', mount: () => mountSuspended(AdminDownloadModal) },
      { name: 'PpidKontenModal', mount: () => mountSuspended(AdminPpidKontenModal) },
      { name: 'PpidDokumenModal', mount: () => mountSuspended(AdminPpidDokumenModal) },
      { name: 'PpidPermohonanModal', mount: () => mountSuspended(AdminPpidPermohonanModal) },
      { name: 'StrukturPejabatModal', mount: () => mountSuspended(AdminStrukturPejabatModal) },
      { name: 'PengaduanModal', mount: () => mountSuspended(AdminPengaduanModal) },
    ]

    for (const modal of modals) {
      const wrapper = await modal.mount()
      const overlays = wrapper.findAll('.hs-overlay')
      expect(overlays, modal.name).toHaveLength(1)
      expect(overlays[0]!.classes(), modal.name).toContain('hidden')
      expect(overlays[0]!.attributes('id'), modal.name).toMatch(/^admin-modal-/)
      wrapper.unmount()
    }
  })
})
