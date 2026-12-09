<template>
  <button ref="triggerBtn" type="button" class="hidden" :data-hs-overlay="`#${overlayId}`">open</button>
  <div :id="overlayId" class="hs-overlay hidden size-full fixed top-0 start-0 z-[90] overflow-x-hidden overflow-y-auto pointer-events-none hs-overlay-backdrop-open:bg-black/50">
    <div class="hs-overlay-open:mt-7 hs-overlay-open:opacity-100 hs-overlay-open:duration-500 mt-0 opacity-0 ease-out transition-all sm:max-w-[640px] sm:w-full m-3 sm:mx-auto min-h-[calc(100%-3.5rem)] flex items-center">
      <div class="w-full flex flex-col bg-[var(--surface)] border border-[var(--border)] shadow-[0_24px_60px_-20px_rgba(15,23,42,0.5)] rounded-[20px] pointer-events-auto overflow-hidden max-h-[92vh]">
        <div class="px-6 py-5 border-b border-[var(--border)] flex items-center justify-between shrink-0">
          <div>
            <h3 class="text-[16px] font-bold text-[var(--text)]">{{ editId ? 'Edit FAQ' : 'Tambah FAQ Baru' }}</h3>
            <p class="text-[12px] text-[var(--text-secondary)] mt-0.5">FAQ akan tampil di website publik setelah diaktifkan</p>
          </div>
          <button ref="closeBtn" type="button" class="w-8 h-8 rounded-full bg-[var(--surface-2)] flex items-center justify-center hover:bg-[var(--border)] text-[var(--text-muted)]" :data-hs-overlay="`#${overlayId}`" aria-label="Close">
            <svg class="shrink-0 w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
          </button>
        </div>

        <div class="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          <!-- Kategori -->
          <div class="space-y-2">
            <label class="text-[12px] font-semibold tracking-wide uppercase text-[var(--text-secondary)]">Kategori</label>
            <div class="flex gap-2">
              <select v-model="form.category" class="flex-1 h-[44px] rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)] px-3 text-[14px] outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10">
                <option v-for="c in categories" :key="c" :value="c">{{ c }}</option>
                <option value="__new">+ Tambah Kategori Baru</option>
              </select>
            </div>
            <div v-if="form.category === '__new'" class="flex gap-2">
              <input v-model="newCategory" type="text" placeholder="Nama kategori baru" class="flex-1 h-10 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)] placeholder:text-[var(--text-muted)] px-3 text-[13px] outline-none focus:border-blue-500" />
              <button type="button" class="h-10 px-4 rounded-xl bg-slate-900 text-white text-[13px] font-medium" @click="addCategory">Tambah</button>
            </div>
          </div>

          <!-- Pertanyaan -->
          <div class="space-y-2">
            <div class="flex items-center justify-between">
              <label class="text-[12px] font-semibold tracking-wide uppercase text-[var(--text-secondary)]">Pertanyaan</label>
              <span class="text-[11px]" :class="(form.question?.length || 0) > 150 ? 'text-red-500' : 'text-[var(--text-muted)]'">{{ form.question?.length || 0 }}/150</span>
            </div>
            <textarea v-model="form.question" rows="2" maxlength="150" placeholder="Contoh: Bagaimana cara legalisir ijazah di Disdikbud NTT?" class="w-full min-h-[72px] rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)] placeholder:text-[var(--text-muted)] focus:bg-[var(--surface)] focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none p-3 text-[14px] font-medium leading-snug resize-none"></textarea>
          </div>

          <!-- Jawaban -->
          <div class="space-y-2">
            <label class="text-[12px] font-semibold tracking-wide uppercase text-[var(--text-secondary)]">Jawaban</label>
            <div class="rounded-xl border border-[var(--border)] overflow-hidden focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-500/10 transition">
              <div class="flex items-center gap-1 p-2 border-b border-[var(--border)] bg-[var(--surface-2)]">
                <button type="button" class="w-7 h-7 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface)] border border-transparent hover:border-[var(--border)] flex items-center justify-center" @click="insertTag('b')"><svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 4h8a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z"/><path d="M6 12h9a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z"/></svg></button>
                <button type="button" class="w-7 h-7 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface)] border border-transparent hover:border-[var(--border)] flex items-center justify-center" @click="insertTag('ul')"><svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg></button>
                <button type="button" class="w-7 h-7 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface)] border border-transparent hover:border-[var(--border)] flex items-center justify-center" @click="insertTag('ol')"><svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="10" y1="6" x2="21" y2="6"/><line x1="10" y1="12" x2="21" y2="12"/><line x1="10" y1="18" x2="21" y2="18"/><path d="M4 6h1v4"/><path d="M4 10h2"/><path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1"/></svg></button>
                <button type="button" class="w-7 h-7 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface)] border border-transparent hover:border-[var(--border)] flex items-center justify-center" @click="insertLink"><svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg></button>
                <div class="ml-auto text-[11px] text-[var(--text-muted)]">Rich minimal</div>
              </div>
              <textarea ref="answerRef" v-model="form.answer" rows="5" placeholder="Tulis jawaban lengkap, jelas, dan ramah untuk masyarakat..." class="w-full min-h-[132px] p-3 text-[13.5px] leading-relaxed outline-none resize-none bg-[var(--surface)] text-[var(--text)] placeholder:text-[var(--text-muted)]"></textarea>
            </div>
          </div>

          <!-- Tags -->
          <div class="space-y-2">
            <label class="text-[12px] font-semibold tracking-wide uppercase text-[var(--text-secondary)]">Tags</label>
            <div class="min-h-[44px] rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-2 flex flex-wrap gap-1.5 items-center">
              <span v-for="(t, i) in form.tags" :key="i" class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-900 text-white text-[11px] font-medium">
                {{ t }}
                <button type="button" @click="removeTag(i)" class="text-white/70 hover:text-white"><svg class="w-3 h-3" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg></button>
              </span>
              <input v-model="tagInput" type="text" @keydown.enter.prevent="addTag" placeholder="Ketik tag lalu Enter (mis: bos, ijazah)" class="flex-1 min-w-[120px] h-7 outline-none text-[13px] px-1 bg-transparent text-[var(--text)] placeholder:text-[var(--text-muted)]" />
            </div>
          </div>

          <!-- Urutan + Lampiran -->
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <label class="text-[12px] font-semibold tracking-wide uppercase text-[var(--text-secondary)]">Urutan</label>
              <input v-model.number="form.order" type="number" min="1" class="w-full h-[44px] rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)] px-3 text-[14px] outline-none focus:border-blue-500" />
            </div>
            <div class="space-y-2">
              <label class="text-[12px] font-semibold tracking-wide uppercase text-[var(--text-secondary)]">Lampiran Link</label>
              <input v-model="form.link" type="url" placeholder="https://..." class="w-full h-[44px] rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)] placeholder:text-[var(--text-muted)] px-3 text-[13px] outline-none focus:border-blue-500" />
            </div>
          </div>

          <!-- Status Aktif + Tampilkan di Homepage -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label class="flex items-center justify-between p-3.5 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] cursor-pointer hover:bg-[var(--border)] transition">
              <div>
                <div class="text-[13px] font-medium">Status Aktif</div>
                <div class="text-[11px] text-[var(--text-secondary)]">Tampil di website</div>
              </div>
              <div class="relative">
                <input type="checkbox" v-model="form.active" class="sr-only peer" />
                <div class="w-10 h-6 bg-[var(--border)] rounded-full peer-checked:bg-blue-600 transition after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-5 after:w-5 after:transition peer-checked:after:translate-x-4"></div>
              </div>
            </label>
            <label class="flex items-center justify-between p-3.5 rounded-xl border border-[var(--border)] bg-amber-50/60 cursor-pointer hover:bg-amber-50 transition">
              <div>
                <div class="text-[13px] font-medium flex items-center gap-1"><svg class="w-3.5 h-3.5 text-amber-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg> Tampilkan di Homepage</div>
                <div class="text-[11px] text-[var(--text-secondary)]">FAQ unggulan</div>
              </div>
              <div class="relative">
                <input type="checkbox" v-model="form.showHomepage" class="sr-only peer" />
                <div class="w-10 h-6 bg-[var(--border)] rounded-full peer-checked:bg-amber-500 transition after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-5 after:w-5 after:transition peer-checked:after:translate-x-4"></div>
              </div>
            </label>
          </div>

          <p v-if="error" class="text-[12.5px] text-red-500">{{ error }}</p>
        </div>

        <div class="px-6 py-4 border-t border-[var(--border)] bg-[var(--surface-2)] flex items-center justify-end gap-2 shrink-0">
          <button type="button" class="h-10 px-5 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] text-[13px] font-semibold hover:bg-[var(--surface-2)]" :data-hs-overlay="`#${overlayId}`" :disabled="saving">Batal</button>
          <button type="button" class="h-10 px-6 rounded-xl bg-[#2563eb] hover:bg-blue-700 text-white text-[13px] font-semibold inline-flex items-center gap-2" :disabled="saving" @click="save">
            <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 0-2-2V5a2 2 0 0 0 2-2h11l5 5v11a2 2 0 0 0-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
            {{ saving ? 'Menyimpan...' : 'Simpan FAQ' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const emit = defineEmits<{ saved: [] }>()

const props = defineProps<{ categories?: string[] }>()

const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
const overlayId = `hs-faq-${uid}`
const triggerBtn = ref<HTMLButtonElement | null>(null)
const closeBtn = ref<HTMLButtonElement | null>(null)
const answerRef = ref<HTMLTextAreaElement | null>(null)

const defaultCategories = ['Pendaftaran Sekolah', 'Legalisir Ijazah', 'BOS & Bantuan', 'Izin Operasional', 'Kebudayaan', 'Umum']
const categories = ref<string[]>([...(props.categories?.length ? props.categories : defaultCategories)])

const editId = ref<number | null>(null)
const newCategory = ref('')
const tagInput = ref('')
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
  tagInput.value = ''
  error.value = ''
  ;(window as any).HSStaticMethods?.autoInit?.()
  triggerBtn.value?.click()
}

function addCategory() {
  if (!newCategory.value.trim()) return
  categories.value.push(newCategory.value.trim())
  form.category = newCategory.value.trim()
  newCategory.value = ''
}

function addTag() {
  const v = tagInput.value.trim()
  if (!v) return
  if (!form.tags.includes(v)) form.tags.push(v)
  tagInput.value = ''
}

function removeTag(i: number) {
  form.tags.splice(i, 1)
}

function insertTag(tag: string) {
  const el = answerRef.value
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
  const el = answerRef.value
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
    closeBtn.value?.click()
  } catch (e: any) {
    error.value = e?.data?.statusMessage || e?.message || 'Gagal menyimpan FAQ'
  } finally {
    saving.value = false
  }
}

defineExpose({ open })
</script>