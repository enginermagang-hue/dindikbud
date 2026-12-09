<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition-opacity duration-200"
      leave-active-class="transition-opacity duration-150"
      enter-from-class="opacity-0"
      leave-to-class="opacity-0"
    >
      <div v-if="open" class="fixed inset-0 z-[80] bg-slate-900/50 backdrop-blur-sm" @click="close" />
    </Transition>

    <Transition
      enter-active-class="transition-transform duration-300 ease-out"
      leave-active-class="transition-transform duration-200 ease-in"
      enter-from-class="translate-x-full"
      leave-to-class="translate-x-full"
    >
      <aside
        v-if="open"
        class="fixed top-0 right-0 z-[81] h-screen w-full max-w-[560px] bg-[var(--surface)] border-l border-[var(--border)] flex flex-col"
        role="dialog"
        aria-modal="true"
        :aria-label="`Terjemahan Inggris ${label}`"
      >
        <header class="h-[64px] px-5 flex items-center gap-3 border-b border-[var(--border)] shrink-0">
          <div class="w-9 h-9 rounded-xl bg-blue-600/10 text-blue-600 flex items-center justify-center shrink-0">
            <svg class="w-[18px] h-[18px]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="m5 8 6 6" /><path d="m4 14 6-6 2-3" /><path d="M2 5h12" /><path d="M7 2h1" /><path d="m22 22-5-10-5 10" /><path d="M14 18h6" />
            </svg>
          </div>
          <div class="min-w-0 flex-1">
            <div class="text-[14px] font-semibold leading-tight truncate">Terjemahan Inggris</div>
            <div class="text-[12px] text-[var(--text-muted)] truncate">{{ label }}</div>
          </div>
          <button type="button" class="w-9 h-9 rounded-xl border border-[var(--border)] flex items-center justify-center hover:bg-[var(--surface-2)]" aria-label="Tutup" @click="close">
            <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
          </button>
        </header>

        <div class="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          <p class="text-[12.5px] text-[var(--text-muted)] leading-relaxed">
            Isi kolom di bawah dengan versi bahasa Inggris. Kosongkan sebuah kolom untuk memakai teks Indonesia aslinya.
            Konten yang belum diterjemahkan otomatis tampil dalam bahasa Indonesia di halaman /en.
          </p>

          <div v-if="pending" class="flex items-center gap-2 text-[13px] text-[var(--text-muted)] py-6">
            <span class="w-4 h-4 rounded-full border-2 border-blue-600 border-t-transparent animate-spin" />
            Memuat terjemahan…
          </div>

          <div v-else-if="error" class="rounded-xl border border-red-200 bg-red-50 text-red-700 px-4 py-3 text-[13px]">
            {{ error }}
          </div>

          <div v-for="field in visibleFields" :key="field" class="space-y-2">
            <div class="flex items-center justify-between gap-3">
              <label :for="`tr-${field}`" class="text-[12px] font-semibold tracking-wide uppercase text-[var(--text-muted)]">
                {{ fieldLabel(field) }}
              </label>
              <button
                v-if="draft[field]"
                type="button"
                class="text-[11.5px] font-semibold text-red-600 hover:underline"
                @click="draft[field] = ''"
              >
                Kosongkan
              </button>
            </div>
            <details v-if="sourceText(field)" class="group rounded-lg bg-[var(--surface-2)] border border-[var(--border)]">
              <summary class="cursor-pointer px-3 py-2 text-[12px] font-medium text-[var(--text-secondary)] select-none">
                Lihat teks Indonesia
              </summary>
              <div class="px-3 pb-3 text-[12.5px] leading-relaxed text-[var(--text-secondary)] whitespace-pre-wrap max-h-52 overflow-y-auto">
                {{ sourceText(field) }}
              </div>
            </details>
            <textarea
              :id="`tr-${field}`"
              v-model="draft[field]"
              rows="4"
              spellcheck="false"
              :placeholder="sourceText(field)?.slice(0, 160) || 'Belum ada terjemahan'"
              class="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-[13.5px] leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>
        </div>

        <footer class="border-t border-[var(--border)] px-5 py-3.5 flex items-center gap-3 shrink-0">
          <span v-if="savedAt" class="text-[12px] text-emerald-600 font-medium">Tersimpan</span>
          <span v-else class="text-[12px] text-[var(--text-muted)]">{{ dirtyCount }} kolom diubah</span>
          <button
            type="button"
            class="ml-auto h-9 px-4 rounded-xl border border-[var(--border)] text-[13px] font-semibold hover:bg-[var(--surface-2)]"
            @click="close"
          >
            Tutup
          </button>
          <button
            type="button"
            class="h-9 px-4 rounded-xl bg-blue-600 text-white text-[13px] font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center gap-2"
            :disabled="!dirtyCount || saving"
            @click="save"
          >
            <span v-if="saving" class="w-3.5 h-3.5 rounded-full border-2 border-white border-t-transparent animate-spin" />
            Simpan terjemahan
          </button>
        </footer>
      </aside>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
const props = defineProps<{
  open: boolean
  entity: string
  entityId: string | number | null
  label?: string
  source?: Record<string, any> | null
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'saved'): void
}>()

const FIELD_LABELS: Record<string, string> = {
  title: 'Judul',
  excerpt: 'Ringkasan',
  content: 'Isi',
  description: 'Deskripsi',
  question: 'Pertanyaan',
  answer: 'Jawaban',
  category: 'Kategori',
  name: 'Nama',
  source: 'Sumber',
  seoTitle: 'SEO Title',
  seoDescription: 'SEO Description',
  location: 'Lokasi',
  organizer: 'Penyelenggara',
  checklist: 'Checklist',
  requirements: 'Persyaratan',
  procedure: 'Prosedur (JSON)',
  serviceTime: 'Waktu Layanan',
  cost: 'Biaya',
  contact: 'Kontak',
  nomor: 'Nomor',
  penandatangan: 'Penandatangan',
  jabatan: 'Jabatan',
  caption: 'Keterangan Foto',
  altText: 'Alt Text',
  photographer: 'Fotografer',
  grup: 'Grup',
  subGrup: 'Sub-grup',
  buttonText: 'Teks Tombol',
  badge: 'Badge',
  metaDate: 'Meta Tanggal',
  metaLocation: 'Meta Lokasi',
  secondaryText: 'Teks Sekunder',
  value: 'Isi',
}

const pending = ref(false)
const saving = ref(false)
const error = ref('')
const savedAt = ref(false)
const fields = ref<string[]>([])
const draft = reactive<Record<string, string>>({})
const original = ref<Record<string, string>>({})

const labelText = computed(() => props.label || `${props.entity} #${props.entityId ?? ''}`)

const visibleFields = computed(() => fields.value.filter((field) => FIELD_LABELS[field] || field === 'value'))

const dirtyCount = computed(() =>
  visibleFields.value.filter((field) => (draft[field] || '') !== (original.value[field] || '')).length,
)

function fieldLabel(field: string) {
  return FIELD_LABELS[field] || field
}

function sourceText(field: string) {
  const raw = props.source?.[field]
  if (raw === null || raw === undefined) return ''
  const text = typeof raw === 'string' ? raw : JSON.stringify(raw, null, 2)
  // HTML konten: buang tag supaya enak dibaca sebagai referensi.
  return /<[a-z][\s\S]*>/i.test(text) ? text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() : text
}

async function load() {
  if (!props.open || !props.entityId) return
  pending.value = true
  error.value = ''
  savedAt.value = false
  try {
    const res = await $fetch<{ fields: string[]; values: Record<string, string> }>('/api/admin/translations', {
      query: { entity: props.entity, id: String(props.entityId) },
    })
    fields.value = res.fields || []
    original.value = { ...(res.values || {}) }
    for (const key of Object.keys(draft)) delete draft[key]
    for (const field of fields.value) draft[field] = res.values?.[field] || ''
  } catch (err: any) {
    error.value = err?.data?.statusMessage || err?.message || 'Gagal memuat terjemahan'
  } finally {
    pending.value = false
  }
}

async function save() {
  if (!props.entityId) return
  saving.value = true
  error.value = ''
  try {
    const changed = visibleFields.value.filter((field) => (draft[field] || '') !== (original.value[field] || ''))
    for (const field of changed) {
      await $fetch('/api/admin/translations', {
        method: 'PUT',
        body: { entity: props.entity, entityId: String(props.entityId), field, value: draft[field] || null },
      })
      original.value[field] = draft[field] || ''
    }
    savedAt.value = true
    emit('saved')
    setTimeout(() => { savedAt.value = false }, 2500)
  } catch (err: any) {
    error.value = err?.data?.statusMessage || err?.message || 'Gagal menyimpan terjemahan'
  } finally {
    saving.value = false
  }
}

function close() {
  emit('close')
}

watch(() => [props.open, props.entity, props.entityId], () => { load() }, { immediate: true })
</script>