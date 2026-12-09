import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import { nextTick } from 'vue'
import AdminFormUpload from '~/components/admin/form/Upload.vue'
import AdminAgendaModal from '~/components/admin/AgendaModal.vue'
import AdminGaleriAlbumModal from '~/components/admin/GaleriAlbumModal.vue'
import AdminGaleriPhotoModal from '~/components/admin/GaleriPhotoModal.vue'
import AdminGaleriUploadModal from '~/components/admin/GaleriUploadModal.vue'
import AdminPengumumanModal from '~/components/admin/PengumumanModal.vue'
import AdminSliderModal from '~/components/admin/SliderModal.vue'
import AdminSliderSettingsModal from '~/components/admin/SliderSettingsModal.vue'

const { fetchMock } = vi.hoisted(() => ({ fetchMock: vi.fn() }))
mockNuxtImport('$fetch', () => fetchMock)

beforeEach(() => {
  fetchMock.mockReset()
  fetchMock.mockResolvedValue({})
})

describe('AdminFormUpload', () => {
  it('configures Preline with the accepted types and size limit', async () => {
    const wrapper = await mountSuspended(AdminFormUpload, {
      props: { accept: 'image/*', maxSizeMb: 3, maxFiles: 4, multiple: true },
    })

    const config = JSON.parse(wrapper.attributes('data-hs-file-upload') as string)
    expect(config).toMatchObject({
      url: '/api/upload',
      paramName: 'file',
      acceptedFiles: 'image/*',
      maxFiles: 4,
      maxFilesize: 3,
      singleton: false,
    })
    expect(wrapper.text()).toContain('JPG/PNG')
    expect(wrapper.text()).toContain('maks 3MB')
  })

  it('renders one dropzone trigger for the dropzone variant', async () => {
    const wrapper = await mountSuspended(AdminFormUpload, {
      props: { accept: 'image/*' },
    })

    expect(wrapper.findAll('[data-hs-file-upload-trigger]')).toHaveLength(1)
    expect(wrapper.get('[data-hs-file-upload-trigger]').element.tagName).toBe('DIV')
  })

  it('renders a compact round trigger for the button variant', async () => {
    const wrapper = await mountSuspended(AdminFormUpload, {
      props: { accept: 'image/*', variant: 'button', dropLabel: 'Upload foto' },
    })

    const trigger = wrapper.get('[data-hs-file-upload-trigger]')
    expect(trigger.element.tagName).toBe('BUTTON')
    expect(trigger.attributes('aria-label')).toBe('Upload foto')
  })

  it('lists files that already exist on the record and lets them be removed', async () => {
    const wrapper = await mountSuspended(AdminFormUpload, {
      props: {
        accept: 'image/*',
        modelValue: [
          { id: 9, name: 'cover.jpg', previewUrl: '/api/media/9' },
          { id: 10, name: 'foto.jpg' },
        ],
      },
    })

    expect(wrapper.text()).toContain('cover.jpg')
    expect(wrapper.get('ul img').attributes('src')).toBe('/api/media/9')

    await wrapper.findAll('ul button')[0]!.trigger('click')

    expect(wrapper.emitted('remove')?.[0]?.[0]).toMatchObject({ id: 9 })
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([
      [{ id: 10, name: 'foto.jpg' }],
    ])
  })

  it('shows a file icon instead of a thumbnail for non-image uploads', async () => {
    const wrapper = await mountSuspended(AdminFormUpload, {
      props: {
        accept: '.pdf',
        modelValue: [{ id: 4, name: 'pergub.pdf', size: 2048 }],
      },
    })

    expect(wrapper.find('ul img').exists()).toBe(false)
    expect(wrapper.text()).toContain('pergub.pdf')
  })

  it('can hide the existing-file list when the caller renders its own preview', async () => {
    const wrapper = await mountSuspended(AdminFormUpload, {
      props: {
        accept: 'image/*',
        showExisting: false,
        modelValue: [{ id: 9, name: 'cover.jpg' }],
      },
    })

    expect(wrapper.find('ul').exists()).toBe(false)
    expect(wrapper.text()).not.toContain('cover.jpg')
  })
})

describe('AdminSliderSettingsModal', () => {
  it('loads the slider settings into the shared controls', async () => {
    fetchMock.mockResolvedValue({
      slider_wrapper_width_mode: 'fullwidth',
      slider_wrapper_height_mobile: '400',
      slider_wrapper_height_desktop: '520',
      slider_title_font_size_mobile: '22',
      slider_title_font_size_desktop: '36',
      slider_desc_font_size_mobile: '14',
      slider_desc_font_size_desktop: '17',
      slider_zoom_enabled: 'false',
    })

    const wrapper = await mountSuspended(AdminSliderSettingsModal)
    ;(wrapper.vm as any).open()
    await nextTick()
    await nextTick()

    const values = wrapper.findAll('input[type="number"]').map(node => (node.element as HTMLInputElement).value)
    expect(values).toEqual(['400', '520', '22', '36', '14', '17'])
    expect((wrapper.get('select').element as HTMLSelectElement).value).toBe('fullwidth')
    expect((wrapper.get('input[type="checkbox"]').element as HTMLInputElement).checked).toBe(false)
  })

  it('sends the settings as strings, matching the previous payload', async () => {
    fetchMock.mockResolvedValue({})

    const wrapper = await mountSuspended(AdminSliderSettingsModal)
    ;(wrapper.vm as any).open()
    await nextTick()

    await wrapper.findAll('button').at(-1)!.trigger('click')
    await nextTick()

    expect(fetchMock).toHaveBeenCalledWith('/api/settings', expect.objectContaining({
      method: 'PUT',
      body: expect.objectContaining({
        slider_wrapper_width_mode: 'standard',
        slider_wrapper_height_mobile: '360',
        slider_zoom_enabled: 'true',
      }),
    }))
    expect(wrapper.emitted('saved')).toHaveLength(1)
  })
})

describe('AdminSliderModal', () => {
  it('fills the slider form and keeps the existing image', async () => {
    const wrapper = await mountSuspended(AdminSliderModal)

    ;(wrapper.vm as any).open({
      id: 5,
      title: 'Festival Flobamorata',
      description: 'Pesta budaya',
      imageId: 21,
      overlay: 55,
      textPosition: 'center',
      active: false,
      order: 3,
    })
    await nextTick()

    const titleInput = wrapper.findAll('input[type="text"]').find(node => (node.element as HTMLInputElement).value === 'Festival Flobamorata')
    expect(titleInput).toBeTruthy()
    expect(wrapper.text()).toContain('Edit Slider')
    expect(wrapper.text()).toContain('55%')
    expect(wrapper.get('ul img').attributes('src')).toBe('/api/media/21')
    const checked = wrapper.findAll('[role="radio"][aria-checked="true"]').map(node => node.text())
    expect(checked.join(' ')).toContain('Tengah')
  })

  it('refuses to save without a title', async () => {
    const wrapper = await mountSuspended(AdminSliderModal)

    ;(wrapper.vm as any).open()
    await nextTick()
    await (wrapper.vm as any).save()

    expect(wrapper.get('[role="alert"]').text()).toBe('Judul wajib diisi')
    expect(wrapper.emitted('saved')).toBeUndefined()
  })

  it('refuses to save without an image', async () => {
    const wrapper = await mountSuspended(AdminSliderModal)

    ;(wrapper.vm as any).open({ title: 'Tanpa gambar' })
    await nextTick()
    await (wrapper.vm as any).save()

    expect(wrapper.get('[role="alert"]').text()).toBe('Gambar wajib diupload')
  })
})

describe('AdminGaleriPhotoModal', () => {
  it('fills the photo metadata and shows the image preview', async () => {
    const wrapper = await mountSuspended(AdminGaleriPhotoModal, {
      props: { albums: [{ id: 2, title: 'Hardiknas' }] },
    })

    ;(wrapper.vm as any).open({
      id: 11,
      driveFileId: 33,
      albumId: 2,
      title: 'Upacara',
      caption: 'Pagi',
      altText: 'Upacara bendera',
      tags: 'hardiknas, upacara',
      status: 'arsip',
      showInGallery: false,
    })
    await nextTick()

    expect(wrapper.get('img').attributes('src')).toBe('/api/media/33')
    expect(wrapper.text()).toContain('hardiknas')
    expect(wrapper.text()).toContain('upacara')
    expect((wrapper.findAll('input')[0]!.element as HTMLInputElement).value).toBe('Upacara')
    expect(wrapper.findAll('option').map(node => node.text())).toContain('Hardiknas')
  })

  it('does not show the status picker for writers', async () => {
    const wrapper = await mountSuspended(AdminGaleriPhotoModal, {
      props: { albums: [], isPenulis: true },
    })

    ;(wrapper.vm as any).open({ id: 11, driveFileId: 33 })
    await nextTick()

    expect(wrapper.text()).toContain('Foto Anda terbit setelah disetujui admin/editor.')
    expect(wrapper.findAll('select')).toHaveLength(1)
  })
})

describe('AdminGaleriUploadModal', () => {
  it('disables saving until at least one photo is uploaded', async () => {
    const wrapper = await mountSuspended(AdminGaleriUploadModal, {
      props: { albums: [] },
    })

    ;(wrapper.vm as any).open()
    await nextTick()

    expect(wrapper.findAll('button').at(-1)!.attributes('disabled')).toBeDefined()
    expect(wrapper.text()).toContain('Upload Foto')
  })

  it('renders the batch metadata fields', async () => {
    const wrapper = await mountSuspended(AdminGaleriUploadModal, {
      props: { albums: [{ id: 1, title: 'Album A' }] },
    })

    ;(wrapper.vm as any).open()
    await nextTick()

    const labels = wrapper.findAll('label').map(node => node.text())
    expect(labels).toEqual(expect.arrayContaining(['Judul (untuk semua foto)', 'Alt Text (SEO)', 'Tags']))
    expect(wrapper.findAll('[data-hs-file-upload-trigger]')).toHaveLength(1)
  })
})

describe('AdminAgendaModal', () => {
  it('fills the agenda and shows the attachment that already exists', async () => {
    const wrapper = await mountSuspended(AdminAgendaModal)

    ;(wrapper.vm as any).open({
      id: 4,
      title: 'Rakor Pendidikan',
      startAt: '2026-03-02T08:00:00Z',
      category: 'Rapat',
      participants: 40,
      checklist: 'undangan, konsumsi',
      attachmentDriveId: 77,
    })
    await nextTick()

    expect((wrapper.findAll('input')[0]!.element as HTMLInputElement).value).toBe('Rakor Pendidikan')
    expect(wrapper.text()).toContain('Edit Agenda')
    expect(wrapper.text()).toContain('undangan')
    expect(wrapper.text()).toContain('Lampiran terupload')
  })

  it('requires a title and a start date', async () => {
    const wrapper = await mountSuspended(AdminAgendaModal)

    ;(wrapper.vm as any).open()
    await nextTick()
    await (wrapper.vm as any).save()

    expect(wrapper.get('[role="alert"]').text()).toBe('Judul dan tanggal mulai wajib diisi')
  })
})

describe('AdminPengumumanModal', () => {
  it('fills the announcement and maps the priority cards', async () => {
    const wrapper = await mountSuspended(AdminPengumumanModal)

    ;(wrapper.vm as any).open({
      id: 8,
      title: 'Libur Sumpah Pemuda',
      content: '<p>Diberitahukan...</p>',
      status: 'Aktif',
      jenis: 'Libur & Cuti',
      prioritas: 'PENTING',
      nomor: '421/1',
      pinned: true,
    })
    await nextTick()

    expect((wrapper.findAll('input')[0]!.element as HTMLInputElement).value).toBe('Libur Sumpah Pemuda')
    const checked = wrapper.findAll('[role="radio"][aria-checked="true"]').map(node => node.text())
    expect(checked.join(' ')).toContain('PENTING')
    expect(checked.join(' ')).toContain('Aktif')
  })

  it('requires a title before saving', async () => {
    const wrapper = await mountSuspended(AdminPengumumanModal)

    ;(wrapper.vm as any).open()
    await nextTick()
    await (wrapper.vm as any).save()

    expect(wrapper.get('[role="alert"]').text()).toBe('Judul wajib diisi')
  })

  it('shows the scheduled date input only for the Scheduled status', async () => {
    const wrapper = await mountSuspended(AdminPengumumanModal)

    ;(wrapper.vm as any).open({ title: 'Terjadwal', content: '<p>x</p>', status: 'Draft' })
    await nextTick()
    expect(wrapper.findAll('input[type="datetime-local"]')).toHaveLength(0)

    ;(wrapper.vm as any).open({ title: 'Terjadwal', content: '<p>x</p>', status: 'Scheduled' })
    await nextTick()
    expect(wrapper.findAll('input[type="datetime-local"]')).toHaveLength(1)
  })
})
