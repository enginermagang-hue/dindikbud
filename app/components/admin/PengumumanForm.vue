<template>
  <div>
    <div class="max-w-4xl mx-auto space-y-5">
      <div class="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <textarea v-model="form.title" required rows="2" placeholder="Masukkan judul pengumuman..." class="w-full resize-none bg-transparent text-[24px] lg:text-[28px] font-bold leading-tight tracking-tight placeholder:text-slate-300 outline-none border-b border-slate-200 focus:border-blue-500 transition-colors"></textarea>
        <div class="mt-2 text-[11.5px] text-slate-400">Judul pengumuman harus jelas dan singkat.</div>
      </div>

      <div class="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <h3 class="font-semibold text-[14px] mb-3">Konten</h3>
        <div class="min-h-[280px] ck-editor-host">
          <ClientOnly>
            <Ckeditor v-if="ClassicEditor && editorConfig" v-model="form.content" :editor="ClassicEditor" :config="editorConfig" @ready="onEditorReady" />
            <template #fallback>
              <textarea v-model="form.content" rows="12" class="w-full px-3 py-2 rounded-lg border border-slate-200 text-[13px]"></textarea>
            </template>
          </ClientOnly>
        </div>
      </div>

      <div class="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <div>
          <label class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Status</label>
          <select v-model="form.status" class="mt-1 w-full h-10 px-3 rounded-lg border border-slate-200 bg-white text-[13px] outline-none focus:border-blue-400">
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
        </div>
      </div>

      <div class="bg-white rounded-xl border border-slate-200 shadow-sm p-4 flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2 text-[12px] text-slate-500">
          <div class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
          {{ autosaveText }}
        </div>
        <div class="flex items-center gap-2">
          <button v-if="canDelete" type="button" @click="emit('delete')" class="h-9 px-4 rounded-lg text-red-600 hover:bg-red-50 text-[13px] font-medium">Hapus</button>
          <button type="button" @click="submitWith('draft')" :disabled="loading" class="h-9 px-4 rounded-lg border border-slate-200 text-[13px] font-medium hover:bg-slate-50 disabled:opacity-50">Simpan Draft</button>
          <button type="button" @click="openPreview" class="h-9 px-4 rounded-lg border border-slate-200 text-[13px] font-medium hover:bg-slate-50 inline-flex items-center gap-1.5">
            Pratinjau
          </button>
          <button type="button" @click="submitWith('published')" :disabled="loading" class="h-9 px-5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[13px] font-semibold inline-flex items-center gap-1.5 disabled:opacity-50">
            Terbitkan
          </button>
        </div>
      </div>

      <p v-if="error" class="text-sm text-red-600">{{ error }}</p>
    </div>

    <div v-if="previewOpen" class="fixed inset-0 z-[95] flex items-center justify-center p-4">
      <div class="absolute inset-0 bg-black/60" @click="previewOpen = false"></div>
      <div class="relative w-full max-w-3xl max-h-[85vh] overflow-y-auto bg-white rounded-2xl shadow-2xl">
        <div class="sticky top-0 bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between">
          <h3 class="font-semibold text-[15px]">Pratinjau Pengumuman</h3>
          <button type="button" class="text-slate-400 hover:text-slate-700" @click="previewOpen = false" aria-label="Close">✕</button>
        </div>
        <div class="p-6">
          <h1 class="text-[26px] font-bold leading-tight tracking-tight">{{ form.title || 'Judul belum diisi' }}</h1>
          <div class="mt-4 prose-content" v-html="form.content || '<p class=\'text-slate-400\'>Konten belum diisi.</p>'"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Ckeditor } from '@ckeditor/ckeditor5-vue'
import 'ckeditor5/ckeditor5.css'

const props = withDefaults(defineProps<{
  initial?: any
  loading?: boolean
  error?: string
  canDelete?: boolean
}>(), { initial: () => ({}), loading: false, error: '', canDelete: false })

const emit = defineEmits<{ (e: 'submit', payload: any): void; (e: 'delete'): void }>()

const ClassicEditor = ref<any>(null)
let editorInstance: any = null
const editorConfig = ref<any>(null)

class CustomUploadAdapter {
  loader: any
  constructor(loader: any) { this.loader = loader }
  async upload() {
    const file = await this.loader.file
    const fd = new FormData()
    fd.append('file', file)
    const res: any = await $fetch('/api/upload', { method: 'POST', body: fd })
    return { default: res.imageLink || res.thumbnail || res.viewLink }
  }
  abort() {}
}
function onEditorReady(editor: any) {
  editorInstance = editor
  try {
    if (editor?.plugins?.get) {
      editor.plugins.get('FileRepository').createUploadAdapter = (loader: any) => new CustomUploadAdapter(loader)
    }
  } catch (e) { /* ignore */ }
}

onMounted(async () => {
  const [classic, essentials, paragraph, heading, basicStyles, link, list, blockQuote, image, undo, autoformat, htmlSupport] = await Promise.all([
    import('@ckeditor/ckeditor5-editor-classic'),
    import('@ckeditor/ckeditor5-essentials'),
    import('@ckeditor/ckeditor5-paragraph'),
    import('@ckeditor/ckeditor5-heading'),
    import('@ckeditor/ckeditor5-basic-styles'),
    import('@ckeditor/ckeditor5-link'),
    import('@ckeditor/ckeditor5-list'),
    import('@ckeditor/ckeditor5-block-quote'),
    import('@ckeditor/ckeditor5-image'),
    import('@ckeditor/ckeditor5-undo'),
    import('@ckeditor/ckeditor5-autoformat'),
    import('@ckeditor/ckeditor5-html-support'),
  ])
  ClassicEditor.value = (classic as any).ClassicEditor
  editorConfig.value = {
    licenseKey: 'GPL',
    plugins: [
      (essentials as any).Essentials, (paragraph as any).Paragraph, (heading as any).Heading,
      (basicStyles as any).Bold, (basicStyles as any).Italic, (basicStyles as any).Underline,
      (link as any).Link, (list as any).List, (blockQuote as any).BlockQuote,
      (image as any).Image, (image as any).ImageCaption, (image as any).ImageUpload,
      (undo as any).Undo, (autoformat as any).Autoformat, (htmlSupport as any).GeneralHtmlSupport,
    ],
    toolbar: {
      items: ['undo', 'redo', '|', 'heading', '|', 'bold', 'italic', 'underline', '|', 'link', 'uploadImage', 'blockQuote', '|', 'bulletedList', 'numberedList'],
    },
    extraPlugins: [function (editor: any) {
      try { editor.plugins.get('FileRepository').createUploadAdapter = (loader: any) => new CustomUploadAdapter(loader) } catch (e) { /* ignore */ }
    }],
  }
})

const form = reactive({
  title: '', content: '', status: 'draft',
})

const autosaveText = ref('Siap disimpan')
const previewOpen = ref(false)

watch(() => props.initial, (v) => {
  if (v && Object.keys(v).length) {
    form.title = v.title || ''
    form.content = v.content || ''
    form.status = v.status || 'draft'
  }
}, { immediate: true })

function submitWith(status: string) {
  form.status = status
  if (!form.title.trim()) {
    // surface via parent error? emit still; parent validates content
  }
  emit('submit', { ...form })
}
function openPreview() { previewOpen.value = true }
</script>
