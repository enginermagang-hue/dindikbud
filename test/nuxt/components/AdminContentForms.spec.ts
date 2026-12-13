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
            { id: 1, name: 'Pendidikan', slug: 'pendidikan', count: 12 },
            { id: 2, name: 'Kebudayaan', slug: 'kebudayaan', count: 3 },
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
  it('renders the flat canvas and the sidebar panels', async () => {
    const wrapper = await mountSuspended(AdminBeritaForm)

    // Judul & editor di kanvas datar.
    expect(wrapper.find('#berita-judul').exists()).toBe(true)
    expect(wrapper.find('.ck-editor-host').exists()).toBe(true)

    // Panel meta box ala WordPress ada di sidebar.
    const panels = wrapper.findAll('aside section')
    const titles = panels.map(panel => panel.get('h3').text())
    expect(titles).toEqual([
      'Publikasi',
      'Kategori',
      'Tag',
      'Gambar Utama',
      'Ringkasan',
      'Galeri Foto',
      'SEO',
      'Lanjutan',
      'Tips Menulis',
    ])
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

    // BeritaForm tidak lagi merender tombol terbit sendiri; aksi ada di shell
    // halaman. Kontraknya sekarang: `submitWith('published')` tetap mengirim
    // status yang benar.
    expect(wrapper.findAll('button').filter(b => b.text() === 'Terbitkan').length).toBe(0)

    ;(wrapper.vm as any).submitWith('published')
    await nextTick()
    expect(wrapper.emitted('submit')?.[0]?.[0]).toMatchObject({ status: 'published' })
  })

  it('emits update:status whenever the status dropdown changes', async () => {
    const wrapper = await mountSuspended(AdminBeritaForm)

    const select = wrapper.findAll('select').find(s => s.findAll('option').some(o => o.text() === 'Published'))!
    await select.setValue('published')
    await nextTick()

    expect(wrapper.emitted('update:status')?.at(-1)?.[0]).toBe('published')
  })

  it('never renders a delete action inside the form (it belongs to the page header)', async () => {
    // Aksi destruktif pindah ke sticky bar halaman edit; form hanya berisi field.
    const wrapper = await mountSuspended(AdminBeritaForm)
    expect(wrapper.text()).not.toContain('Hapus Berita')

    // Prop & emit lama sudah tidak ada: form tidak bisa lagi menghapus apa pun.
    expect((wrapper.vm as any).$props.canDelete).toBeUndefined()
    expect(wrapper.emitted('delete')).toBeUndefined()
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

  it('tidak menulis draft lokal hanya karena hidrasi data server', async () => {
    window.localStorage.clear()

    await mountSuspended(AdminBeritaForm, {
      props: { initial: { id: 42, title: 'Judul Server', content: '<p>Isi</p>', status: 'draft' } },
    })
    await new Promise((resolve) => setTimeout(resolve, 40))

    expect(window.localStorage.getItem('berita-draft:42')).toBeNull()
  })

  it('uses theme tokens instead of hardcoded light-mode colors', async () => {
    const wrapper = await mountSuspended(AdminBeritaForm)
    const html = wrapper.html()

    expect(html).not.toMatch(/\bbg-white\b/)
    expect(html).not.toMatch(/\bslate-\d{2,3}\b/)
    expect(html).toContain('var(--surface)')
  })

  it('keeps every metadata panel inside the scrollable sidebar', async () => {
    const wrapper = await mountSuspended(AdminBeritaForm)

    const aside = wrapper.get('aside')
    // Sidebar punya tinggi terbatas + scroll sendiri, jadi isi setinggi apa pun terjangkau.
    expect(aside.classes().join(' ')).toContain('xl:overflow-y-auto')
    expect(aside.classes().join(' ')).toContain('xl:max-h-')

    const titles = aside.findAll('h3').map(h => h.text())
    for (const title of ['Publikasi', 'Kategori', 'Tag', 'Gambar Utama', 'Ringkasan', 'Galeri Foto', 'SEO', 'Lanjutan', 'Tips Menulis'])
      expect(titles).toContain(title)
  })

  it('sizes the canvas, editor, and rail from viewport tokens instead of fixed pixels', async () => {
    const wrapper = await mountSuspended(AdminBeritaForm)
    const html = wrapper.html()

    // Tidak ada lagi angka mati untuk lebar kanvas, tinggi editor, atau rail.
    expect(html).not.toContain('max-w-[860px]')
    expect(html).not.toContain('320px')
    expect(html).not.toContain('136px')
    expect(html).not.toContain('152px')

    expect(html).toContain('var(--editor-rail-w)')
    expect(html).toContain('var(--editor-body-min-h)')
    expect(html).toContain('var(--admin-sticky-offset)')

    // Kanvas mengisi sisa kolom: tidak ada max-width/cap pada kanvas.
    const canvas = wrapper.get('div.min-w-0.space-y-6')
    expect(canvas.classes()).not.toContain('max-w-[var(--editor-canvas-max)]')
    expect(canvas.classes().some(c => c.startsWith('max-w-'))).toBe(false)

    // Rail memakai scrollbar kustom, bukan scrollbar bawaan.
    const aside = wrapper.get('aside')
    expect(aside.classes()).toContain('admin-rail-scroll')
  })

  it('makes the title textarea grow with its content (Preline autoheight)', async () => {
    const wrapper = await mountSuspended(AdminBeritaForm)
    const title = wrapper.get('#berita-judul')

    // Kontrak markup Preline 4.2.0: `rows="1"` + atribut bare.
    expect(title.attributes('data-hs-textarea-auto-height')).toBeDefined()
    expect(title.attributes('rows')).toBe('1')
    // Docs v5.1 memakai atribut ini; versi terpasang tidak mengenalnya.
    expect(title.attributes('data-hs-default-height')).toBeUndefined()

    // Tinggi default bertoken; `overflow-y-auto` adalah fallback tanpa JS
    // (judul panjang tetap bisa digulir, bukan terpotong).
    expect(title.classes()).toContain('resize-none')
    expect(title.classes()).toContain('overflow-y-auto')
    expect(title.classes().join(' ')).toContain('var(--editor-title-min-h)')

    // Perubahan programatik (restore draft / hidrasi) tidak boleh melempar error.
    await title.setValue('Disdikbud NTT Gelar Festival Flobamorata 2026 di Kupang')
    expect((wrapper.vm as any).form.title).toContain('Flobamorata')
  })

  it('opens only the Publikasi panel by default and shows summaries for the rest', async () => {
    const wrapper = await mountSuspended(AdminBeritaForm)

    const toggles = wrapper.findAll('aside button[aria-expanded][aria-controls^="admin-panel-"]')
    expect(toggles).toHaveLength(9)
    expect(toggles[0]!.attributes('aria-expanded')).toBe('true')
    for (const toggle of toggles.slice(1)) expect(toggle.attributes('aria-expanded')).toBe('false')

    // Panel tertutup tetap menunjukkan nilai penting (Publikasi terbuka → tanpa summary).
    expect(wrapper.text()).toContain('Belum dipilih')
    expect(wrapper.text()).toContain('Belum ada tag')
    expect(wrapper.text()).toContain('0/100 Cukup')
  })

  it('merges the extra categories into a collapsed disclosure', async () => {
    const wrapper = await mountSuspended(AdminBeritaForm)

    // Tidak ada lagi kartu "Kategori Detail" terpisah.
    expect(wrapper.text()).not.toContain('Kategori Detail')

    const toggle = wrapper.get('button[aria-controls="kategori-tambahan-body"]')
    expect(toggle.attributes('aria-expanded')).toBe('false')
    expect(toggle.text()).toContain('Kategori Tambahan')

    await toggle.trigger('click')
    expect(toggle.attributes('aria-expanded')).toBe('true')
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
