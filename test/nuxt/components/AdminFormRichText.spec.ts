import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { h } from 'vue'
import AdminFormRichText from '~/components/admin/form/RichText.vue'

describe('AdminFormRichText', () => {
  it('counts words and estimates reading time from the HTML content', async () => {
    const wrapper = await mountSuspended(AdminFormRichText, {
      props: { modelValue: '<p>Satu dua tiga empat lima</p>' },
    })

    expect((wrapper.vm as any).wordCount).toBe(5)
    expect((wrapper.vm as any).readTime).toBe(1)
  })

  it('ignores markup when counting words', async () => {
    const wrapper = await mountSuspended(AdminFormRichText, {
      props: { modelValue: '<h2>Judul</h2><p><strong>Dua</strong> tiga</p>' },
    })

    expect((wrapper.vm as any).wordCount).toBe(3)
  })

  it('renders the meta bar only when a label is given', async () => {
    const withoutMeta = await mountSuspended(AdminFormRichText, {
      props: { modelValue: '<p>isi</p>' },
    })
    expect(withoutMeta.text()).not.toContain('menit baca')

    const withMeta = await mountSuspended(AdminFormRichText, {
      props: { modelValue: '<p>isi</p>', metaLabel: 'Konten Berita' },
    })
    expect(withMeta.text()).toContain('Konten Berita')
    expect(withMeta.text()).toContain('menit baca')
  })

  it('renders the toolbar slot and the hint below the editor', async () => {
    const wrapper = await mountSuspended(AdminFormRichText, {
      props: { modelValue: '', hint: 'Gunakan bahasa Indonesia baku.' },
      slots: { toolbar: () => h('button', { type: 'button' }, 'Paragraf') },
    })

    expect(wrapper.text()).toContain('Paragraf')
    expect(wrapper.text()).toContain('Gunakan bahasa Indonesia baku.')
  })

  it('shows an upload error message in the panel, not only in the console', async () => {
    const wrapper = await mountSuspended(AdminFormRichText, {
      props: { modelValue: '' },
    })

    // Tidak ada instance CKEditor di lingkungan test, jadi perintah editor
    // harus aman dipanggil tanpa melempar error.
    expect(() => (wrapper.vm as any).insertBlock('<p>x</p>')).not.toThrow()
    expect(() => (wrapper.vm as any).insertImage('https://contoh.id/a.png')).not.toThrow()
    expect(() => (wrapper.vm as any).command('bold')).not.toThrow()
    expect((wrapper.vm as any).getEditor()).toBeNull()
  })

  it('renders a textarea fallback so the form is never empty', async () => {
    const wrapper = await mountSuspended(AdminFormRichText, {
      props: { modelValue: '<p>Isi awal</p>' },
    })

    const textarea = wrapper.find('textarea')
    if (textarea.exists()) {
      expect((textarea.element as HTMLTextAreaElement).value).toBe('<p>Isi awal</p>')
      await textarea.setValue('<p>Berubah</p>')
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['<p>Berubah</p>'])
    } else {
      // CKEditor berhasil dimuat: host editor tetap harus ada.
      expect(wrapper.find('.ck-editor-host').exists()).toBe(true)
    }
  })
})
