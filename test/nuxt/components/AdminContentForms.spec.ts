import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { nextTick } from 'vue'
import AdminBeritaForm from '~/components/admin/BeritaForm.vue'
import AdminLayananForm from '~/components/admin/LayananForm.vue'

const { useFetchMock } = vi.hoisted(() => ({ useFetchMock: vi.fn() }))

vi.mock('#imports', async (importOriginal) => {
  const actual = await importOriginal<Record<string, unknown>>()
  return { ...actual, useFetch: useFetchMock }
})

beforeEach(() => {
  useFetchMock.mockReset()
  useFetchMock.mockImplementation((url: string) => {
    if (url === '/api/kategori') {
      return {
        data: {
          value: [
            { id: 1, name: 'Pendidikan', slug: 'pendidikan' },
            { id: 2, name: 'Kebudayaan', slug: 'kebudayaan' },
          ],
        },
      }
    }
    if (url === '/api/auth/me') {
      return { data: { value: { user: { name: 'Admin NTT', role: 'admin' } } } }
    }
    return { data: { value: [] } }
  })
})

describe('AdminBeritaForm', () => {
  it('renders the shared section cards and the rich text editor', async () => {
    const wrapper = await mountSuspended(AdminBeritaForm)

    expect(wrapper.text()).toContain('Kategori Utama')
    expect(wrapper.text()).toContain('Ringkasan / Excerpt')
    expect(wrapper.text()).toContain('SEO & Preview')
    expect(wrapper.text()).toContain('Pengaturan Lanjutan')
    expect(wrapper.find('.ck-editor-host').exists()).toBe(true)
  })

  it('builds the payload with the same shape as before', async () => {
    const wrapper = await mountSuspended(AdminBeritaForm)
    const vm = wrapper.vm as any

    vm.submitWith('draft')
    await nextTick()

    const payload = wrapper.emitted('submit')?.[0]?.[0] as any
    expect(payload).toMatchObject({
      status: 'draft',
      visibility: 'public',
      allowComments: true,
      template: 'default',
      tags: '',
      categoryIds: [],
      attachments: [],
      gallery: [],
      scheduledAt: null,
    })
    expect(payload).toHaveProperty('seoTitle')
    expect(payload).toHaveProperty('focusKeyword')
  })

  it('shows the SEO score from title, cover, category, and excerpt', async () => {
    const wrapper = await mountSuspended(AdminBeritaForm)
    const vm = wrapper.vm as any

    // Belum ada apa pun: skor 0.
    expect(wrapper.text()).toContain('0/100')

    const title = wrapper.findAll('textarea')[0]!
    await title.setValue('Festival Flobamorata')
    const excerpt = wrapper.findAll('textarea').find(t => t.attributes('maxlength') === '160')!
    await excerpt.setValue('Ringkasan singkat berita.')

    // Judul pendek (25) + excerpt (25) = 50.
    expect(wrapper.text()).toContain('50/100')
  })

  it('keeps the per-role publish button contract', async () => {
    const wrapper = await mountSuspended(AdminBeritaForm)

    // Admin melihat tombol terbit; label dari prop `publishLabel`.
    const publishButtons = wrapper.findAll('button').filter(b => b.text() === 'Terbitkan Sekarang')
    expect(publishButtons.length).toBeGreaterThan(0)

    await publishButtons[0]!.trigger('click')
    expect(wrapper.emitted('submit')?.[0]?.[0]).toMatchObject({ status: 'published' })
  })

  it('renders the draft delete button only when canDelete is set', async () => {
    const withoutDelete = await mountSuspended(AdminBeritaForm)
    expect(withoutDelete.text()).not.toContain('Hapus Draft')

    const withDelete = await mountSuspended(AdminBeritaForm, { props: { canDelete: true } })
    expect(withDelete.text()).toContain('Hapus Draft')

    const deleteButton = withDelete.findAll('button').find(b => b.text() === 'Hapus Draft')!
    await deleteButton.trigger('click')
    expect(withDelete.emitted('delete')).toHaveLength(1)
  })

  it('hydrates the form from the initial record in edit mode', async () => {
    const wrapper = await mountSuspended(AdminBeritaForm, {
      props: {
        initial: {
          id: 12,
          title: 'Judul Lama',
          excerpt: 'Ringkasan lama',
          content: '<p>Isi lama</p>',
          status: 'published',
          coverImageId: 'abc',
          visibility: 'password',
          hasPassword: true,
          allowComments: false,
          isHeadline: true,
          breakingNews: true,
          template: 'full-width',
          seoTitle: 'SEO lama',
          seoDescription: 'Deskripsi lama',
          focusKeyword: 'lama',
          categoryId: 1,
          tags: 'satu, dua',
          categoryIds: [2],
          attachments: [{ id: 5, fileId: 'file-1', name: 'edaran.pdf', size: 100 }],
          gallery: [{ id: 6, fileId: 'foto-1', name: 'foto.jpg' }],
        },
      },
    })

    const vm = wrapper.vm as any
    vm.submitWith('published')
    await nextTick()

    const payload = wrapper.emitted('submit')?.[0]?.[0] as any
    expect(payload).toMatchObject({
      title: 'Judul Lama',
      excerpt: 'Ringkasan lama',
      status: 'published',
      visibility: 'password',
      allowComments: false,
      isHeadline: true,
      isBreaking: true,
      template: 'full-width',
      seoTitle: 'SEO lama',
      tags: 'satu,dua',
      categoryIds: [2],
      categoryId: 1,
    })
    expect(payload.attachments).toEqual([
      { fileId: 'file-1', name: 'edaran.pdf', size: 100, mimeType: undefined },
    ])
    expect(payload.gallery).toEqual([{ fileId: 'foto-1', name: 'foto.jpg', size: undefined }])
  })

  it('opens the preview overlay without leaving the page', async () => {
    const wrapper = await mountSuspended(AdminBeritaForm)

    expect(wrapper.text()).not.toContain('Pratinjau Berita')
    ;(wrapper.vm as any).openPreview()
    await nextTick()
    expect(wrapper.text()).toContain('Pratinjau Berita')
    expect(wrapper.text()).toContain('Konten belum diisi')
  })

  it('uses theme tokens instead of hardcoded light-mode colors', async () => {
    const wrapper = await mountSuspended(AdminBeritaForm)
    const html = wrapper.html()

    expect(html).not.toMatch(/\bbg-white\b/)
    expect(html).not.toMatch(/\bslate-\d{2,3}\b/)
    expect(html).toContain('var(--surface)')
  })
})

describe('AdminLayananForm', () => {
  it('renders every section and the shared editor', async () => {
    const wrapper = await mountSuspended(AdminLayananForm)

    expect(wrapper.text()).toContain('Ikon / Gambar')
    expect(wrapper.text()).toContain('Persyaratan')
    expect(wrapper.text()).toContain('Prosedur / Alur Layanan')
    expect(wrapper.text()).toContain('Detail Publik')
    expect(wrapper.text()).toContain('Dasar Hukum')
    expect(wrapper.text()).toContain('Kontak Petugas')
    expect(wrapper.find('.ck-editor-host').exists()).toBe(true)
  })

  it('builds the payload with the same shape as before', async () => {
    const wrapper = await mountSuspended(AdminLayananForm)
    const vm = wrapper.vm as any

    vm.submitWith('draft')
    await nextTick()

    const payload = wrapper.emitted('submit')?.[0]?.[0] as any
    expect(payload).toMatchObject({
      status: 'draft',
      icon: 'document',
      attachments: [],
      procedure: [],
      meta: {
        featured: false,
        benefits: [],
        audience: [],
        legalBasis: [],
        documents: [],
        contact: { name: '', role: '', phone: '', email: '' },
      },
    })
  })

  it('keeps procedure steps in the payload and supports reordering', async () => {
    const wrapper = await mountSuspended(AdminLayananForm)
    const vm = wrapper.vm as any

    const addButton = wrapper.findAll('button').find(b => b.text() === '+ Langkah')!
    await addButton.trigger('click')
    await addButton.trigger('click')

    const titleInputs = wrapper.findAll('input[placeholder="Judul langkah"]')
    await titleInputs[0]!.setValue('Langkah A')
    await titleInputs[1]!.setValue('Langkah B')

    vm.moveStep(0, 1)
    await nextTick()

    vm.submitWith('published')
    await nextTick()

    const payload = wrapper.emitted('submit')?.[0]?.[0] as any
    expect(payload.procedure.map((s: any) => s.title)).toEqual(['Langkah B', 'Langkah A'])
    expect(payload.status).toBe('published')
  })

  it('drops empty procedure steps before submitting', async () => {
    const wrapper = await mountSuspended(AdminLayananForm)
    const vm = wrapper.vm as any

    const addButton = wrapper.findAll('button').find(b => b.text() === '+ Langkah')!
    await addButton.trigger('click')
    await addButton.trigger('click')

    const titleInputs = wrapper.findAll('input[placeholder="Judul langkah"]')
    await titleInputs[1]!.setValue('Hanya ini')

    vm.submitWith('draft')
    await nextTick()

    const payload = wrapper.emitted('submit')?.[0]?.[0] as any
    expect(payload.procedure).toEqual([{ title: 'Hanya ini', description: '' }])
  })

  it('hydrates from the initial record including meta and attachments', async () => {
    const wrapper = await mountSuspended(AdminLayananForm, {
      props: {
        initial: {
          title: 'Legalisir Ijazah',
          slug: 'legalisir-ijazah',
          description: 'Layanan legalisir',
          content: '<p>Isi</p>',
          icon: 'document',
          status: 'published',
          requirements: 'Fotokopi KTP\nIjazah asli',
          procedure: [{ title: 'Datang', description: 'Ke loket' }],
          serviceTime: '3 hari',
          cost: 'Gratis',
          contact: 'Loket',
          order: 2,
          meta: {
            category: 'Legalisir',
            featured: true,
            benefits: ['Cepat'],
            legalBasis: [{ label: 'Permendikbud', url: 'https://x.id' }],
            contact: { name: 'Ani', role: 'Verifikator', phone: '0812', email: 'a@x.id' },
          },
          attachments: [{ id: 3, fileId: 'f-1', name: 'sop.pdf', size: 2048 }],
        },
      },
    })

    const vm = wrapper.vm as any
    vm.submitWith('draft')
    await nextTick()

    const payload = wrapper.emitted('submit')?.[0]?.[0] as any
    expect(payload).toMatchObject({
      title: 'Legalisir Ijazah',
      order: 2,
      serviceTime: '3 hari',
      meta: {
        category: 'Legalisir',
        featured: true,
        benefits: ['Cepat'],
        legalBasis: [{ label: 'Permendikbud', url: 'https://x.id' }],
        contact: { name: 'Ani', role: 'Verifikator', phone: '0812', email: 'a@x.id' },
      },
    })
    expect(payload.attachments).toEqual([
      { fileId: 'f-1', name: 'sop.pdf', size: 2048, mimeType: undefined },
    ])
  })

  it('auto-fills the slug from the title', async () => {
    const wrapper = await mountSuspended(AdminLayananForm)

    const title = wrapper.findAll('textarea')[0]!
    await title.setValue('Legalisir Ijazah & Transkrip')
    await nextTick()

    const slugInput = wrapper.get('input[placeholder="otomatis-dari-judul"]')
    expect((slugInput.element as HTMLInputElement).value).toBe('legalisir-ijazah-transkrip')
  })

  it('opens the preview overlay with the service summary', async () => {
    const wrapper = await mountSuspended(AdminLayananForm)

    expect(wrapper.text()).not.toContain('Pratinjau Layanan')
    ;(wrapper.vm as any).openPreview()
    await nextTick()
    expect(wrapper.text()).toContain('Pratinjau Layanan')
    expect(wrapper.text()).toContain('Konten belum diisi')
  })

  it('uses theme tokens instead of hardcoded light-mode colors', async () => {
    const wrapper = await mountSuspended(AdminLayananForm)
    const html = wrapper.html()

    expect(html).not.toMatch(/\bbg-white\b/)
    expect(html).not.toMatch(/\bslate-\d{2,3}\b/)
    expect(html).toContain('var(--surface)')
  })
})
