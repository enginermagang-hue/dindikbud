<template>
  <AdminModal
    ref="modal"
    :title="editId ? 'Edit FAQ' : 'Tambah FAQ Baru'"
    subtitle="FAQ akan tampil di website publik setelah diaktifkan"
    size="md"
    body-class="space-y-5"
    @close="resetForm"
  >
    <AdminFormField label="Kategori">
      <AdminFormSelect v-model="form.category">
        <option v-for="c in categories" :key="c" :value="c">{{ c }}</option>
        <option value="__new">+ Tambah Kategori Baru</option>
      </AdminFormSelect>

      <div v-if="form.category === '__new'" class="mt-2 flex gap-2">
        <AdminFormInput v-model="newCategory" placeholder="Nama kategori baru" />
        <AdminFormButton variant="primary" size="md" @click="addCategory">Tambah</AdminFormButton>
      </div>
    </AdminFormField>

    <AdminFormField label="Pertanyaan" required :maxlength="150" :length="form.question.length">
      <AdminFormTextarea
        v-model="form.question"
        :rows="2"
        maxlength="150"
        placeholder="Contoh: Bagaimana cara legalisir ijazah di Disdikbud NTT?"
      />
    </AdminFormField>

    <AdminFormField label="Jawaban" required>
      <div class="mb-2 flex items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-2">
        <AdminFormButton variant="ghost" size="sm" aria-label="Tebalkan" @click="insertTag('b')">
          <svg class="h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 4h8a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z" /><path d="M6 12h9a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z" /></svg>
        </AdminFormButton>
        <AdminFormButton variant="ghost" size="sm" aria-label="Daftar berpoin" @click="insertTag('ul')">
          <svg class="h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" /><line x1="3" y1="6" x2="3.01" y2="6" /><line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" /></svg>
        </AdminFormButton>
        <AdminFormButton variant="ghost" size="sm" aria-label="Daftar bernomor" @click="insertTag('ol')">
          <svg class="h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="10" y1="6" x2="21" y2="6" /><line x1="10" y1="12" x2="21" y2="12" /><line x1="10" y1="18" x2="21" y2="18" /><path d="M4 6h1v4" /><path d="M4 10h2" /><path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1" /></svg>
        </AdminFormButton>
        <AdminFormButton variant="ghost" size="sm" aria-label="Sisipkan tautan" @click="insertLink">
          <svg class="h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" /><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" /></svg>
        </AdminFormButton>
        <span class="ml-auto pr-1 text-[11px] text-[var(--text-muted)]">Rich minimal</span>
      </div>

      <AdminFormTextarea
        ref="answerRef"
        v-model="form.answer"
        :rows="5"
        placeholder="Tulis jawaban lengkap, jelas, dan ramah untuk masyarakat..."
      />
    </AdminFormField>

    <AdminFormField label="Tags" hint="Ketik tag lalu Enter (mis: bos, ijazah).">
      <AdminFormTags v-model="form.tags" placeholder="Ketik tag lalu Enter (mis: bos, ijazah)" />
    </AdminFormField>

    <AdminFormGrid :columns="2">
      <AdminFormField label="Urutan">
        <AdminFormInput v-model.number="form.order" type="number" min="1" />
      </AdminFormField>

      <AdminFormField label="Lampiran Link">
        <AdminFormInput v-model="form.link" type="url" placeholder="https://..." />
      </AdminFormField>
    </AdminFormGrid>

    <AdminFormGrid :columns="2">
      <AdminFormToggle v-model="form.active" label="Status Aktif" description="Tampil di website" />
      <AdminFormToggle v-model="form.showHomepage" tone="amber" description="FAQ unggulan">
        <template #label>
          <svg class="h-3.5 w-3.5 text-amber-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg>
          Tampilkan di Homepage
        </template>
      </AdminFormToggle>
    </AdminFormGrid>

    <template #footer>
      <AdminFormActions
        :saving="saving"
        :error="error"
        save-text="Simpan FAQ"
        @save="save"
        @cancel="modal?.close()"
      />
    </template>
  </AdminModal>
</template>

<script setup lang="ts">
const emit = defineEmits<{ saved: [] }>()

const props = defineProps<{ categories?: string[] }>()

const modal = ref<{ open: (data?: unknown) => void, close: () => void } | null>(null)
const answerRef = ref<any>(null)

const defaultCategories = ['Pendaftaran Sekolah', 'Legalisir Ijazah', 'BOS & Bantuan', 'Izin Operasional', 'Kebudayaan', 'Umum']
const categories = ref<string[]>([...(props.categories?.length ? props.categories : defaultCategories)])

const editId = ref<number | null>(null)
const newCategory = ref('')
const error = ref('')
const saving = ref(false)

const form = reactive({
  question: '',
  answer: '',
  category: 'Umum',
  tags: [] as string[],
  active: true,
  views: 0,
  showHomepage: false,
  link: '',
  order: 1,
})

function resetForm() {
  editId.value = null
  newCategory.value = ''
  error.value = ''
}

function open(row?: any) {
  editId.value = row?.id || null
  form.question = row?.question || ''
  form.answer = row?.answer || ''
  form.category = row?.category || 'Umum'
  form.tags = row?.tags ? String(row.tags).split(',').map((s: string) => s.trim()).filter(Boolean) : []
  form.active = row?.active != null ? !!row.active : true
  form.views = row?.views ?? 0
  form.showHomepage = !!row?.showHomepage
  form.link = row?.link || ''
  form.order = row?.order ?? 1
  newCategory.value = ''
  error.value = ''
  modal.value?.open()
}

function addCategory() {
  if (!newCategory.value.trim()) return
  categories.value.push(newCategory.value.trim())
  form.category = newCategory.value.trim()
  newCategory.value = ''
}

function textareaEl(): HTMLTextAreaElement | null {
  return (answerRef.value?.$el as HTMLTextAreaElement | undefined) ?? null
}

function insertTag(tag: string) {
  const el = textareaEl()
  if (!el) return
  const start = el.selectionStart
  const end = el.selectionEnd
  const val = form.answer || ''
  const before = val.substring(0, start)
  const sel = val.substring(start, end)
  const after = val.substring(end)
  let inserted = ''
  if (tag === 'b') inserted = `<b>${sel || 'teks'}</b>`
  else if (tag === 'ul') inserted = `<ul>\n  <li>${sel || 'item'}</li>\n</ul>`
  else if (tag === 'ol') inserted = `<ol>\n  <li>${sel || 'item'}</li>\n</ol>`
  form.answer = before + inserted + after
  setTimeout(() => {
    el.focus()
    el.setSelectionRange(start + inserted.length, start + inserted.length)
  }, 0)
}

function insertLink() {
  const url = prompt('Masukkan URL:')
  if (!url) return
  const el = textareaEl()
  if (!el) return
  const start = el.selectionStart
  const end = el.selectionEnd
  const val = form.answer || ''
  const before = val.substring(0, start)
  const sel = val.substring(start, end) || 'tautan'
  const after = val.substring(end)
  const inserted = `<a href="${url}">${sel}</a>`
  form.answer = before + inserted + after
}

async function save() {
  if (!form.question.trim() || !form.answer.trim()) {
    error.value = 'Pertanyaan dan jawaban wajib diisi'
    return
  }
  saving.value = true
  error.value = ''
  try {
    const payload = {
      question: form.question.trim(),
      answer: form.answer.trim(),
      category: form.category === '__new' ? (newCategory.value.trim() || 'Umum') : form.category,
      tags: form.tags,
      active: form.active,
      views: form.views,
      showHomepage: form.showHomepage,
      link: form.link.trim() || null,
      order: form.order || 0,
    }
    if (editId.value) {
      await $fetch(`/api/faq/${editId.value}`, { method: 'PUT', body: payload })
    } else {
      await $fetch('/api/faq', { method: 'POST', body: payload })
    }
    emit('saved')
    modal.value?.close()
  } catch (e: any) {
    error.value = e?.data?.statusMessage || e?.message || 'Gagal menyimpan FAQ'
  } finally {
    saving.value = false
  }
}

defineExpose({ open })
</script>
