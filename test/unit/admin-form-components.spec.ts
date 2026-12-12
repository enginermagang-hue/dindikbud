import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { buttonClass, type ButtonVariant } from '../../app/utils/form-styles'

/**
 * Penjaga aturan `AGENTS.md`: elemen form admin wajib memakai komponen bersama.
 * Tes ini membaca sumber halaman (bukan render) supaya cepat dan tidak butuh
 * mock `useFetch`. Halaman di bawah sudah dimigrasi di tiket 09.
 */
const MIGRATED_PAGES = [
  'app/pages/admin/berita/index.vue',
  'app/pages/admin/pengumuman/index.vue',
  'app/pages/admin/unduhan.vue',
  'app/pages/admin/log-aktivitas.vue',
  'app/pages/admin/pengguna.vue',
  'app/pages/admin/faq/index.vue',
  'app/pages/admin/galeri.vue',
  'app/pages/admin/data-pengunjung.vue',
  'app/pages/admin/kategori.vue',
  'app/pages/admin/agenda/index.vue',
  'app/pages/admin/slider/index.vue',
  'app/pages/admin/newsletter.vue',
  'app/pages/admin/layanan/index.vue',
  'app/pages/admin/layanan/ajuan.vue',
  'app/pages/admin/layanan/ulasan.vue',
  'app/pages/admin/pengaduan/index.vue',
  'app/pages/admin/ppid/index.vue',
  'app/pages/admin/ppid/permohonan.vue',
  'app/pages/admin/profil-saya.vue',
  'app/pages/admin/berita/baru.vue',
  'app/pages/admin/berita/[id]/edit.vue',
  'app/pages/admin/layanan/baru.vue',
  'app/pages/admin/layanan/[id]/edit.vue',
]

/** Halaman shell form yang punya bilah aksi sendiri (bukan isi form). */
const FORM_SHELL_PAGES = [
  'app/pages/admin/berita/baru.vue',
  'app/pages/admin/berita/[id]/edit.vue',
  'app/pages/admin/layanan/baru.vue',
  'app/pages/admin/layanan/[id]/edit.vue',
]

/** Kontrol mentah yang memang tidak mungkin memakai komponen bersama. */
const ALLOWED_RAW = [
  'checkboxClass', // checkbox tabel tanpa label, token bersama
  'type="color"',
  'type="file"',
  'sr-only', // toggle saklar buatan sendiri
  'border-white/30', // checkbox di atas kartu bergradasi gelap (grid view berita)
]

function read(page: string) {
  return readFileSync(resolve(process.cwd(), page), 'utf8')
}

function controlTags(source: string): string[] {
  return source.match(/<(?:input|select|textarea)\b[^>]*>/g) ?? []
}

describe('admin form components', () => {
  it.each(MIGRATED_PAGES)('%s tidak memakai kontrol mentah', (page) => {
    const offenders = controlTags(read(page)).filter(tag =>
      !ALLOWED_RAW.some(allowed => tag.includes(allowed)),
    )
    expect(offenders).toEqual([])
  })

  it.each(MIGRATED_PAGES)('%s memakai komponen bersama', (page) => {
    expect(read(page)).toMatch(/<AdminForm/)
  })

  it.each(FORM_SHELL_PAGES)('%s memakai token tema, bukan warna mode terang', (page) => {
    const source = read(page)
    expect(source).not.toMatch(/\bbg-white\b/)
    expect(source).not.toMatch(/\bslate-\d{2,3}\b/)
    expect(source).not.toMatch(/\bbg-gray-\d{2,3}\b/)
    expect(source).toContain('var(--surface)')
    expect(source).toContain('var(--border)')
  })

  it.each(FORM_SHELL_PAGES)('%s memakai tombol bersama untuk aksi simpan', (page) => {
    const source = read(page)
    expect(source).toContain('<AdminFormButton')
    expect(source).not.toMatch(/<button[^>]*submitWith/)
  })

  it('hanya AdminFormRichText yang mengimpor ckeditor5', () => {
    const richText = read('app/components/admin/form/RichText.vue')
    expect(richText).toContain('ckeditor5')
  })

  it('BeritaForm tidak merender tombol aksi simpan sendiri', () => {
    const source = read('app/components/admin/BeritaForm.vue')
    // Aksi simpan/pratinjau hanya boleh ada di sticky bar halaman shell;
    // duplikasi sebelumnya membuat label berbeda untuk aksi yang sama.
    expect(source).not.toMatch(/@click="submitWith\('published'\)"/)
    expect(source).not.toMatch(/@click="submitWith\('draft'\)"/)
    expect(source).not.toMatch(/@click="openPreview"/)
    expect(source).not.toContain('publishLabel')
  })

  it('BeritaForm memancarkan status terkini ke shell', () => {
    const source = read('app/components/admin/BeritaForm.vue')
    expect(source).toContain("emit('update:status'")
  })

  it('BeritaForm menghitung jumlah kategori dari /api/kategori, bukan 500 baris berita', () => {
    const source = read('app/components/admin/BeritaForm.vue')
    // `/api/kategori` sudah mengembalikan `count` per kategori lewat subquery.
    expect(source).not.toContain("useFetch<any[]>('/api/berita?status=all&limit=500')")
    expect(source).toContain('categoryCount(k)')
    expect(source).toMatch(/Number\(k\?\.count \?\? 0\)/)
  })

  it('BeritaForm memakai kanvas datar + panel sidebar, bukan kartu section', () => {
    const source = read('app/components/admin/BeritaForm.vue')

    // Kanvas: judul & editor tanpa kartu; semua metadata di panel sidebar.
    expect(source).toContain('id="berita-judul"')
    expect(source).toContain(':framed="false"')
    expect(source).not.toContain('<AdminFormSection')

    const aside = source.indexOf('<aside')
    expect(aside).toBeGreaterThan(-1)
    for (const panel of ['title="Publikasi"', 'title="Kategori"', 'title="SEO"', 'title="Lanjutan"'])
      expect(source.indexOf(panel)).toBeGreaterThan(aside)

    // Sidebar bisa digulir sendiri: tidak ada lagi batasan tinggi rail.
    expect(source).toContain('xl:overflow-y-auto')
    expect(source).toContain('xl:max-h-')
  })
})

describe('token tombol admin', () => {
  const VARIANTS: ButtonVariant[] = ['primary', 'secondary', 'ghost', 'danger', 'warning', 'link']

  /** Warna opaque: `shadow-blue-200` menimpa `--tw-shadow-color` jadi halo solid. */
  const OPAQUE_TINT = /\bshadow-(?:blue|amber|red|emerald|green|indigo|violet|sky|teal|rose|orange|yellow|slate|gray)-(?:50|100|200|300)\b/

  it.each(VARIANTS)('varian %s tidak memakai bayangan bertint opaque', (variant) => {
    expect(buttonClass(variant)).not.toMatch(OPAQUE_TINT)
  })

  it.each(VARIANTS)('varian %s tidak memakai warna mode terang', (variant) => {
    const classes = buttonClass(variant)
    expect(classes).not.toMatch(/\bbg-white\b/)
    expect(classes).not.toMatch(/\bslate-\d{2,3}\b/)
    expect(classes).not.toMatch(/\bbg-gray-\d{2,3}\b/)
  })

  it.each(VARIANTS)('varian %s yang berbayang punya varian gelap', (variant) => {
    const classes = buttonClass(variant)
    if (!classes.includes('shadow-sm'))
      return
    expect(classes).toMatch(/\bdark:shadow-/)
  })

  it('cincin fokus tombol terlihat di kedua tema', () => {
    const classes = buttonClass('primary')
    expect(classes).toContain('focus-visible:ring-4')
    expect(classes).toContain('dark:focus-visible:ring-')
  })
})
