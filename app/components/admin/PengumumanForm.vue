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
        <h3 class="font-semibold text-[14px] mb-1">Lampiran Dokumen</h3>
        <p class="text-[11.5px] text-slate-400 mb-1">PDF, Word, Excel, PowerPoint, ZIP, dsb. Maks. 5 file, 10MB/file.</p>
        <!-- lampiran yang sudah tersimpan (mode edit) -->
        <div v-if="persistedAttachments.length" class="mt-2 space-y-2">
          <div v-for="a in persistedAttachments.filter(a => !removedAttachmentIds.has(a.id ?? -1))" :key="a.id || a.fileId" class="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-[12.5px]">
            <a :href="`/api/media/${a.fileId}?download=1`" target="_blank" class="truncate text-emerald-700 hover:underline">{{ a.name }}</a>
            <button type="button" class="text-emerald-600 hover:text-red-500 shrink-0" @click="removeAttachmentPersisted(a)">Hapus</button>
          </div>
        </div>
        <!-- uploader baru (Preline) -->
        <div id="attachment-upload" data-hs-file-upload='{ "url": "/api/upload", "paramName": "file", "acceptedFiles": ".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.zip,.rar", "maxFiles": 5, "maxFilesize": 10, "singleton": false, "autoHideTrigger": false }' class="mt-2">
          <div data-hs-file-upload-preview class="hidden">
            <div class="p-3 bg-slate-50 border border-slate-200 rounded-xl">
              <div class="mb-1 flex justify-between items-center">
                <div class="flex items-center gap-x-3">
                  <span class="size-10 flex justify-center items-center bg-white border border-slate-200 text-slate-500 rounded-lg">
                    <svg class="shrink-0 size-5" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" x2="8" y1="13" y2="13"></line><line x1="16" x2="8" y1="17" y2="17"></line><line x1="10" x2="8" y1="9" y2="9"></line></svg>
                  </span>
                  <div>
                    <p class="text-sm font-medium text-slate-800">
                      <span class="truncate inline-block max-w-75 align-bottom" data-hs-file-upload-file-name></span>.<span data-hs-file-upload-file-ext></span>
                    </p>
                    <p class="text-xs text-slate-500" data-hs-file-upload-file-size data-hs-file-upload-file-success></p>
                  </div>
                </div>
                <button type="button" class="text-slate-400 hover:text-red-500 focus:outline-hidden" data-hs-file-upload-remove>
                  <svg class="shrink-0 size-4" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path><line x1="10" x2="10" y1="11" y2="17"></line><line x1="14" x2="14" y1="11" y2="17"></line></svg>
                </button>
              </div>
              <div class="flex items-center gap-x-3 whitespace-nowrap">
                <div class="flex w-full h-2 bg-slate-200 rounded-full overflow-hidden" role="progressbar" aria-valuenow="0" aria-valuemin="0" aria-valuemax="100" data-hs-file-upload-progress-bar>
                  <div class="flex flex-col justify-center rounded-full overflow-hidden bg-blue-600 text-xs text-white text-center whitespace-nowrap transition-all duration-500 hs-file-upload-complete:bg-emerald-500" style="width: 0" data-hs-file-upload-progress-bar-pane></div>
                </div>
                <div class="w-10 text-end">
                  <span class="text-sm text-slate-700"><span data-hs-file-upload-progress-bar-value>0</span>%</span>
                </div>
              </div>
            </div>
          </div>
          <div class="cursor-pointer h-11 flex justify-center items-center bg-slate-50 border-2 border-dashed border-slate-300 rounded-lg text-[12px] text-slate-600" data-hs-file-upload-trigger data-allow-mismatch="class">
            Upload Dokumen (max 10MB)
          </div>
          <div class="mt-2 space-y-2 empty:mt-0" data-hs-file-upload-previews></div>
          <p v-if="attachmentError" class="mt-2 text-xs text-red-500">{{ attachmentError }}</p>
          <p v-if="attachments.length" class="mt-2 text-[11.5px] text-emerald-700">{{ attachments.length }} lampiran baru akan disimpan</p>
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
          <div v-if="previewAttachments.length" class="mt-6 pt-4 border-t border-slate-200">
            <h2 class="text-[14px] font-semibold mb-2">Lampiran</h2>
            <ul class="space-y-1.5">
              <li v-for="a in previewAttachments" :key="a.fileId">
                <a :href="`/api/media/${a.fileId}?download=1`" target="_blank" rel="noopener" class="flex items-center gap-2 text-[13px] text-blue-600 hover:underline">
                  <svg class="w-4 h-4 shrink-0" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>
                  <span class="truncate">{{ a.name }}</span>
                  <span v-if="a.size" class="text-slate-400 shrink-0">{{ formatSize(a.size) }}</span>
                </a>
              </li>
            </ul>
          </div>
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
  // Satu barrel import (`ckeditor5` v49) agar Vite hanya mengoptimasi satu
  // dep graph. Impor per-paket memicu re-optimize di tengah sesi -> 504
  // "Outdated Optimize Dep" saat halaman editor dibuka.
  const ck = await import('ckeditor5')

  ClassicEditor.value = ck.ClassicEditor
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

type Attachment = { id?: number; fileId: string; name: string; size?: number; mimeType?: string }
const attachments = ref<Attachment[]>([])
const persistedAttachments = ref<Attachment[]>([])
const removedAttachmentIds = ref<Set<number>>(new Set())
const attachmentError = ref('')
let attachmentPoll: ReturnType<typeof setInterval> | null = null

const previewAttachments = computed(() => [
  ...persistedAttachments.value.filter((a) => !removedAttachmentIds.value.has(a.id ?? -1)),
  ...attachments.value,
])

function getAttachmentInstance() {
  const col = (window as any).$hsFileUploadCollection || []
  const el = document.querySelector('#attachment-upload')
  return col.find((c: any) => c?.element?.el === el)?.element
}

function formatSize(bytes: number) {
  if (!bytes) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function removeAttachmentPersisted(a: Attachment) {
  if (a.id) removedAttachmentIds.value.add(a.id)
  persistedAttachments.value = persistedAttachments.value.filter((x) => x.fileId !== a.fileId)
}

function syncAttachments() {
  const dz = getAttachmentInstance()?.dropzone
  if (!dz || !dz.files.length) {
    if (attachments.value.length) attachments.value = []
    return
  }
  const add: Attachment[] = []
  for (const f of dz.files) {
    if (f.status === 'success' && f.xhr && f.xhr.status === 200) {
      let r: any = null
      try {
        r = typeof f.xhr.response === 'string' ? JSON.parse(f.xhr.response) : f.xhr.response
      } catch (e) { continue }
      if (!r?.id) continue
      if (!attachments.value.some((a) => a.fileId === r.id)) {
        add.push({ fileId: r.id, name: r.name || f.name, size: f.size, mimeType: r.mimeType || f.type })
      }
    } else if (f.status === 'error') {
      attachmentError.value = f.error || 'Upload gagal'
    }
  }
  const stillThere = attachments.value.filter((a) => dz.files.some((f: any) => f.name === a.name))
  attachments.value = [...stillThere, ...add]
}

watch(() => props.initial, (v) => {
  if (v && Object.keys(v).length) {
    form.title = v.title || ''
    form.content = v.content || ''
    form.status = v.status || 'draft'
    persistedAttachments.value = Array.isArray(v.attachments)
      ? v.attachments.map((a: any) => ({
          id: a.id,
          fileId: a.fileId,
          name: a.name || a.fileId,
          size: a.size,
          mimeType: a.mimeType,
        }))
      : []
    removedAttachmentIds.value = new Set()
  }
}, { immediate: true })

onMounted(() => {
  // Polling karena Preline tidak menyediakan event per-file saat upload selesai.
  attachmentPoll = setInterval(syncAttachments, 800)
})

onUnmounted(() => {
  if (attachmentPoll) clearInterval(attachmentPoll)
  attachmentPoll = null
})

function submitWith(status: string) {
  form.status = status
  if (!form.title.trim()) {
    // surface via parent error? emit still; parent validates content
  }
  syncAttachments()
  emit('submit', {
    ...form,
    attachments: [
      ...persistedAttachments.value
        .filter((a) => !removedAttachmentIds.value.has(a.id ?? -1))
        .map((a) => ({ fileId: a.fileId, name: a.name, size: a.size, mimeType: a.mimeType })),
      ...attachments.value,
    ],
  })
}
function openPreview() { previewOpen.value = true }

defineExpose({ submitWith, openPreview })
</script>

<style scoped>
/* Frame editor: border + pembatas toolbar */
.ck-editor-host :deep(.ck.ck-editor) {
  border: 1px solid #e2e8f0 !important;
  border-radius: 10px !important;
  box-shadow: none !important;
  overflow: hidden;
  background: transparent;
}
.ck-editor-host :deep(.ck.ck-sticky-panel__content) {
  border: 0 !important;
  border-bottom: 1px solid #e2e8f0 !important;
  border-radius: 0 !important;
  background: #f8fafc;
}
.ck-editor-host :deep(.ck.ck-toolbar) {
  border-radius: 0 !important;
  background: #f8fafc;
}
.ck-editor-host :deep(.ck.ck-editor__main) {
  padding: 10px;
}
.ck-editor-host :deep(.ck.ck-editor__editable) {
  border: 0 !important;
  box-shadow: none !important;
  min-height: 280px;
  padding: 0;
  background: transparent;
}
.ck-editor-host :deep(.ck.ck-editor__editable_inline) {
  border: 0 !important;
  box-shadow: none !important;
}
.ck-editor-host :deep(.ck-content) {
  color: #1e293b;
  font-size: 14.5px;
  line-height: 1.75;
}
.ck-editor-host :deep(.ck-content h2) { font-size: 1.35rem; font-weight: 700; margin: 1.25rem 0 0.5rem; }
.ck-editor-host :deep(.ck-content h3) { font-size: 1.15rem; font-weight: 600; margin: 1rem 0 0.5rem; }
.ck-editor-host :deep(.ck-content p) { margin: 0.75rem 0; }
.ck-editor-host :deep(.ck-content img) { max-width: 100%; height: auto; border-radius: 0.75rem; }
.ck-editor-host :deep(.ck-content ul), .ck-editor-host :deep(.ck-content ol) { padding-left: 1.5rem; margin: 0.75rem 0; }
.ck-editor-host :deep(.ck-content blockquote) { border-left: 3px solid #e2e8f0; padding-left: 1rem; color: #64748b; margin: 0.75rem 0; }
</style>
