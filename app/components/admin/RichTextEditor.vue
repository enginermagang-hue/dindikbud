<template>
  <div>
    <div class="min-h-[260px] ck-editor-host">
      <ClientOnly>
        <Ckeditor v-if="ClassicEditor && editorConfig" v-model="model" :editor="ClassicEditor" :config="editorConfig" @ready="onEditorReady" />
        <template #fallback>
          <textarea :value="model" rows="12" class="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] text-[13px]" @input="$emit('update:modelValue', ($event.target as HTMLTextAreaElement).value)"></textarea>
        </template>
      </ClientOnly>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Ckeditor } from '@ckeditor/ckeditor5-vue'
import 'ckeditor5/ckeditor5.css'

const props = defineProps<{ modelValue?: string }>()
const emit = defineEmits<{ (e: 'update:modelValue', v: string): void }>()
const model = computed({
  get: () => (props.modelValue || '') as any,
  set: (v: any) => emit('update:modelValue', (v as string) ?? ''),
})

const ClassicEditor = ref<any>(null)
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
  try {
    if (editor?.plugins?.get) {
      editor.plugins.get('FileRepository').createUploadAdapter = (loader: any) => new CustomUploadAdapter(loader)
    }
  } catch (e) { /* ignore */ }
}

onMounted(async () => {
  const ck = await import('ckeditor5')
  ClassicEditor.value = ck.ClassicEditor
  editorConfig.value = {
    licenseKey: 'GPL',
    plugins: [
      ck.Essentials, ck.Paragraph, ck.Heading,
      ck.Bold, ck.Italic, ck.Underline,
      ck.Link, ck.List, ck.BlockQuote,
      ck.Image, ck.ImageCaption, ck.ImageUpload,
      ck.Undo, ck.Autoformat, ck.Table,
    ],
    toolbar: [
      'undo', 'redo', '|',
      'heading', '|',
      'bold', 'italic', 'underline', '|',
      'bulletedList', 'numberedList', '|',
      'link', 'blockQuote', '|',
      'insertTable', '|',
      'imageUpload',
    ],
  }
})
</script>

<style scoped>
.ck-editor-host :deep(.ck-editor__editable) {
  min-height: 260px;
}
</style>
