<template>
  <div>
    <div
      class="overflow-hidden"
      :class="framed ? 'rounded-xl border border-[var(--border)] bg-[var(--surface)]' : ''"
    >
      <div
        v-if="showMeta"
        class="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--surface-2)] px-4 py-2.5"
      >
        <span class="text-[12px] font-medium text-[var(--text-secondary)]">{{ metaLabel }}</span>
        <span class="text-[12px] text-[var(--text-muted)]">{{ wordCount }} kata · {{ readTime }} menit baca</span>
      </div>

      <div
        class="p-4 ck-editor-host"
        :style="{ minHeight: cssMinHeight, '--ck-editor-min-h': cssMinHeight }"
      >
        <ClientOnly>
          <Ckeditor
            v-if="ClassicEditor && editorConfig"
            v-model="model"
            :editor="ClassicEditor"
            :config="editorConfig"
            @ready="onEditorReady"
          />
          <template #fallback>
            <textarea
              :value="model"
              rows="12"
              class="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[13px] text-[var(--text)] outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
              :placeholder="placeholder"
              @input="model = ($event.target as HTMLTextAreaElement).value"
            ></textarea>
          </template>
        </ClientOnly>
      </div>

      <div v-if="$slots.toolbar" class="flex flex-wrap items-center gap-2 border-t border-[var(--border)] bg-[var(--surface-2)] px-4 py-2">
        <slot name="toolbar" />
      </div>
    </div>

    <p v-if="error" class="mt-1 text-[11.5px] text-red-500" role="alert">{{ error }}</p>
    <p v-else-if="hint" class="mt-1 text-[11.5px] text-[var(--text-muted)]">{{ hint }}</p>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { Ckeditor } from '@ckeditor/ckeditor5-vue'
// CSS gabungan CKEditor 5 (dari paket resmi `ckeditor5`)
import 'ckeditor5/ckeditor5.css'

/**
 * Editor teks kaya bersama.
 *
 * Satu-satunya tempat konfigurasi CKEditor, adaptor unggah gambar, penghitung
 * kata, dan fallback textarea. Sebelumnya konfigurasi ini disalin tiga kali
 * (`BeritaForm`, `LayananForm`, `RichTextEditor`) dengan daftar plugin dan
 * penanganan error yang berbeda-beda.
 */
const props = withDefaults(defineProps<{
  placeholder?: string
  /** `full` = toolbar lengkap (berita), `basic` = toolbar ringkas (layanan). */
  preset?: 'full' | 'basic'
  /**
   * Tinggi minimum area tulis. Angka = piksel; string dipakai apa adanya
   * sebagai nilai CSS (mis. `var(--editor-body-min-h)`) agar pemanggil bisa
   * membuatnya dinamis mengikuti viewport.
   */
  minHeight?: number | string
  /** Menampilkan bilah atas berisi label dan statistik kata. */
  metaLabel?: string
  /**
   * `false` melepas kartu pembungkus agar editor menyatu dengan kanvas datar
   * (dipakai form berita bergaya WordPress). Default `true` untuk form lain.
   */
  framed?: boolean
  hint?: string
  disabled?: boolean
}>(), {
  placeholder: 'Tulis konten di sini...',
  preset: 'full',
  minHeight: 280,
  metaLabel: '',
  framed: true,
  hint: '',
  disabled: false,
})

const emit = defineEmits<{
  (e: 'uploading', active: boolean): void
}>()

const model = defineModel<string>({ default: '' })

const ClassicEditor = ref<any>(null)
const editorConfig = ref<any>(null)
// Plain (non-reactive) holder agar instance CKEditor tidak di-proxy oleh Vue.
let editorInstance: any = null

const error = ref('')
const uploadCounter = ref(0)

const showMeta = computed(() => Boolean(props.metaLabel))

/** Angka → piksel; string dianggap nilai CSS siap pakai. */
const cssMinHeight = computed(() =>
  typeof props.minHeight === 'number' ? `${props.minHeight}px` : props.minHeight,
)

const wordCount = computed(() => {
  const text = (model.value || '').replace(/<[^>]*>/g, ' ').trim()
  if (!text) return 0
  return text.split(/\s+/).filter(Boolean).length
})

const readTime = computed(() => Math.max(1, Math.ceil(wordCount.value / 200)))

const uploading = computed(() => uploadCounter.value > 0)

function startUpload() {
  uploadCounter.value++
  emit('uploading', true)
}

function finishUpload() {
  uploadCounter.value = Math.max(0, uploadCounter.value - 1)
  if (uploadCounter.value === 0) emit('uploading', false)
}

/**
 * Adaptor unggah CKEditor. Memakai endpoint yang sama dengan unggah Preline
 * (`POST /api/upload`, field `file`) dan mengembalikan URL internal `/api/media/:id`.
 */
class UploadAdapter {
  loader: any

  constructor(loader: any) {
    this.loader = loader
  }

  async upload() {
    startUpload()
    error.value = ''
    try {
      const file = await this.loader.file
      const body = new FormData()
      body.append('file', file)

      const response = await fetch('/api/upload', { method: 'POST', body, credentials: 'include' })
      if (!response.ok) {
        let message = `Upload gambar gagal (${response.status})`
        try {
          const parsed = await response.json()
          message = parsed?.statusMessage || parsed?.message || message
        } catch {}
        throw new Error(message)
      }

      const data = await response.json()
      const url = data.imageLink || data.thumbnail || data.driveImageLink
      if (!url) throw new Error('Respons unggah tidak berisi URL gambar')
      return { default: url }
    } catch (e: any) {
      // CKEditor menampilkan pesan ini di dekat gambar yang gagal, dan kita juga
      // menampilkannya di bawah editor agar tidak hanya muncul di konsol.
      error.value = e?.message || 'Upload gambar gagal'
      throw e
    } finally {
      finishUpload()
    }
  }

  abort() {
    finishUpload()
  }
}

function onEditorReady(editor: any) {
  editorInstance = editor
  try {
    editor?.plugins?.get('FileRepository')
    if (editor?.plugins?.get) {
      editor.plugins.get('FileRepository').createUploadAdapter = (loader: any) => new UploadAdapter(loader)
    }
  } catch {
    // Plugin FileRepository tidak tersedia pada build tanpa ImageUpload.
  }
}

function chain() {
  if (props.disabled || !editorInstance?.chain) return null
  return editorInstance.chain().focus()
}

/** Menyisipkan HTML mentah pada posisi kursor. */
function insertBlock(html: string) {
  const editor = chain()
  if (editor) editor.insertContent(html).run()
}

/** Menyisipkan gambar dari URL (bukan unggah). */
function insertImage(url?: string) {
  const src = url ?? window.prompt('URL gambar:')
  if (!src) return
  const editor = chain()
  if (editor) editor.setImage({ src }).run()
}

/** Membungkus seleksi dengan tautan. */
function setLink(url?: string) {
  const href = url ?? window.prompt('URL link:')
  if (!href) return
  const editor = chain()
  if (editor) editor.setLink({ href }).run()
}

/** Menjalankan perintah CKEditor berdasarkan nama, mis. `bold`, `undo`. */
function command(name: string, args?: unknown) {
  const editor = chain()
  if (!editor) return
  if (args) editor[name](args).run()
  else editor[name]().run()
}

function focus() {
  editorInstance?.editing?.view?.focus()
}

onMounted(async () => {
  // Satu barrel import (`ckeditor5` v49) agar Vite hanya mengoptimasi satu dep
  // graph. Impor per-paket memicu re-optimize di tengah sesi -> 504
  // "Outdated Optimize Dep" saat halaman editor dibuka.
  const ck = await import('ckeditor5')

  ClassicEditor.value = ck.ClassicEditor

  if (props.preset === 'basic') {
    editorConfig.value = {
      licenseKey: 'GPL',
      plugins: [
        ck.Essentials, ck.Paragraph, ck.Heading,
        ck.Bold, ck.Italic, ck.Underline,
        ck.Link, ck.List, ck.BlockQuote,
        ck.Image, ck.ImageCaption, ck.ImageUpload,
        ck.Undo, ck.Autoformat, ck.GeneralHtmlSupport,
      ],
      toolbar: {
        items: ['undo', 'redo', '|', 'heading', '|', 'bold', 'italic', 'underline', '|', 'link', 'uploadImage', 'blockQuote', '|', 'bulletedList', 'numberedList'],
      },
      extraPlugins: [attachUploadAdapter],
    }
    return
  }

  editorConfig.value = {
    licenseKey: 'GPL',
    plugins: [
      ck.Essentials, ck.Paragraph, ck.Heading,
      ck.Bold, ck.Italic, ck.Underline, ck.Strikethrough, ck.Code,
      ck.Link, ck.List, ck.BlockQuote,
      ck.Image, ck.ImageCaption, ck.ImageUpload,
      ck.Table, ck.TableToolbar, ck.Indent,
      ck.Alignment, ck.CodeBlock, ck.RemoveFormat,
      ck.SpecialCharacters, ck.Undo,
      ck.Font, ck.FontFamily, ck.FontSize,
      ck.MediaEmbed, ck.HorizontalLine,
      ck.FindAndReplace, ck.Highlight,
      ck.Autoformat, ck.WordCount,
      ck.GeneralHtmlSupport, ck.SourceEditing,
      ck.ShowBlocks,
    ],
    toolbar: {
      items: [
        'undo', 'redo', '|',
        'heading', '|',
        'bold', 'italic', 'underline', 'strikethrough', 'code', '|',
        'link', 'uploadImage', 'insertTable', 'blockQuote', 'mediaEmbed', 'horizontalLine', '|',
        'bulletedList', 'numberedList', 'outdent', 'indent', '|',
        'alignment', '|',
        'removeFormat', 'codeBlock', 'sourceEditing', '|',
        'findAndReplace', 'specialCharacters', '|',
        'fontFamily', 'fontSize', '|',
        'showBlocks',
      ],
    },
    fontSize: { options: [10, 12, 'default', 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36, 40], supportAllValues: true },
    fontFamily: { supportAllValues: true },
    extraPlugins: [attachUploadAdapter],
  }
})

function attachUploadAdapter(editor: any) {
  try {
    if (editor?.plugins?.get) {
      editor.plugins.get('FileRepository').createUploadAdapter = (loader: any) => new UploadAdapter(loader)
    }
  } catch {
    // ignore
  }
}

defineExpose({
  insertBlock,
  insertImage,
  setLink,
  command,
  focus,
  wordCount,
  readTime,
  uploading,
  /** Instance CKEditor mentah, untuk kebutuhan khusus pemanggil. */
  getEditor: () => editorInstance,
})
</script>

<style scoped>
.ck-editor-host :deep(.ck-editor__editable) {
  /* Tinggi dari pemanggil (angka px atau token CSS), bukan angka mati. */
  min-height: var(--ck-editor-min-h, inherit);
}

.ck-editor-host :deep(.ck.ck-editor__main > .ck-editor__editable) {
  background: var(--surface);
  color: var(--text);
  border-color: var(--border);
}

.ck-editor-host :deep(.ck.ck-toolbar) {
  background: var(--surface-2);
  border-color: var(--border);
}
</style>

<!--
  Mode gelap CKEditor.

  Blok ini sengaja TIDAK `scoped`. CKEditor merender panel melayang (dropdown
  toolbar, balloon tautan/gambar, panel tabel) ke `document.body` di dalam
  `.ck-body-wrapper`, jadi selektor ber-scope `.dark .ck-editor-host ...` tidak
  akan pernah mencapainya dan panel itu tetap putih menyala di mode gelap.

  CKEditor mendefinisikan warnanya sebagai custom property di `:root` dengan
  nilai mode terang; menimpanya di `.dark` membuat seluruh turunan (termasuk
  panel di body) ikut gelap. Aman secara global karena `AdminFormRichText`
  adalah satu-satunya pemakai CKEditor di repo ini (dikunci oleh test).
-->
<style>
.dark {
  --ck-color-base-foreground: var(--surface);
  --ck-color-base-background: var(--surface);
  --ck-color-base-border: var(--border);
  --ck-color-base-border-light: var(--border);
  --ck-color-base-text: var(--text);
  --ck-color-base-text-light: var(--text-secondary);
  --ck-color-base-hover: var(--surface-2);
  --ck-color-base-hover-strong: var(--border);
  --ck-color-base-selected: rgb(37 99 235 / 0.18);
  --ck-color-base-selected-hover: rgb(37 99 235 / 0.26);
  --ck-color-toolbar-background: var(--surface-2);
  --ck-color-toolbar-border: var(--border);
  --ck-color-panel-background: var(--surface);
  --ck-color-panel-border: var(--border);
  --ck-color-dropdown-panel-background: var(--surface);
  --ck-color-dropdown-panel-border: var(--border);
  --ck-color-list-background: var(--surface);
  --ck-color-list-button-hover-background: var(--surface-2);
  --ck-color-list-button-on-background: rgb(37 99 235 / 0.18);
  --ck-color-list-button-on-background-focus: rgb(37 99 235 / 0.26);
  --ck-color-list-button-on-text: #93c5fd;
  --ck-color-button-default-background: transparent;
  --ck-color-button-default-hover-background: var(--surface-2);
  --ck-color-button-default-active-background: var(--border);
  --ck-color-button-on-background: rgb(37 99 235 / 0.18);
  --ck-color-button-on-hover-background: rgb(37 99 235 / 0.26);
  --ck-color-button-on-active-background: rgb(37 99 235 / 0.32);
  --ck-color-button-on-color: #93c5fd;
  --ck-color-input-background: var(--surface);
  --ck-color-input-border: var(--border);
  --ck-color-input-text: var(--text);
  --ck-color-input-disabled-background: var(--surface-2);
  --ck-color-input-disabled-border: var(--border);
  --ck-color-input-disabled-text: var(--text-muted);
  --ck-color-engine-placeholder-text: var(--text-muted);
  --ck-color-link-default: #60a5fa;
  --ck-color-link-selected-background: rgb(96 165 250 / 0.2);
  --ck-color-switch-button-off-background: var(--border);
  --ck-color-switch-button-inner-background: var(--text);
  --ck-color-shadow-drop: rgb(0 0 0 / 0.4);
  --ck-color-shadow-drop-active: rgb(0 0 0 / 0.5);
  --ck-color-shadow-inner: rgb(0 0 0 / 0.4);
}

/* Sebagian elemen CKEditor memakai warna literal, bukan token di atas. */
.dark .ck.ck-toolbar .ck-toolbar__separator {
  background: var(--border);
}

.dark .ck.ck-dropdown__panel,
.dark .ck.ck-balloon-panel,
.dark .ck.ck-list {
  background: var(--surface);
  border-color: var(--border);
}

.dark .ck.ck-button {
  color: var(--text-secondary);
}

.dark .ck.ck-button:hover {
  color: var(--text);
}

.dark .ck.ck-button.ck-on {
  color: #93c5fd;
}

.dark .ck.ck-input {
  background: var(--surface-2);
  border-color: var(--border);
  color: var(--text);
}

.dark .ck.ck-label {
  color: var(--text-secondary);
  background: var(--surface-2);
}

.dark .ck.ck-content {
  color: var(--text);
}

.dark .ck.ck-content blockquote {
  border-left-color: var(--border);
  color: var(--text-secondary);
}

.dark .ck.ck-content a {
  color: #60a5fa;
}

.dark .ck.ck-content code {
  background: var(--surface-2);
  color: var(--text);
}

.dark .ck.ck-content table th,
.dark .ck.ck-content table td {
  border-color: var(--border);
}

.dark .ck.ck-content table th {
  background: var(--surface-2);
}

.dark .ck.ck-placeholder::before {
  color: var(--text-muted);
}

.dark .ck-source-editing-area textarea {
  background: var(--surface);
  color: var(--text);
  border-color: var(--border);
}
</style>