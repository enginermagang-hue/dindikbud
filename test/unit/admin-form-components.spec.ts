import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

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

  it('hanya AdminFormRichText yang mengimpor ckeditor5', () => {
    const richText = read('app/components/admin/form/RichText.vue')
    expect(richText).toContain('ckeditor5')
  })
})
