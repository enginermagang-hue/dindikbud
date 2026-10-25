<template>
  <button ref="triggerBtn" type="button" class="hidden" :data-hs-overlay="`#${overlayId}`">open</button>
  <div :id="overlayId" class="hs-overlay hidden size-full fixed top-0 start-0 z-[90] overflow-x-hidden overflow-y-auto pointer-events-none hs-overlay-backdrop-open:bg-black/50">
    <div class="hs-overlay-open:mt-7 hs-overlay-open:opacity-100 hs-overlay-open:duration-500 mt-0 opacity-0 ease-out transition-all sm:max-w-lg sm:w-full m-3 sm:mx-auto min-h-[calc(100%-3.5rem)] flex items-center">
      <div class="w-full flex flex-col bg-[var(--surface)] border border-[var(--border)] shadow-[0_16px_40px_-12px_rgba(0,0,0,0.25)] rounded-2xl pointer-events-auto">
        <div class="flex justify-between items-center py-3 px-5 border-b border-[var(--border)]">
          <h3 class="text-[15px] font-semibold">{{ editId ? 'Edit FAQ' : 'FAQ Baru' }}</h3>
          <button ref="closeBtn" type="button" class="text-[var(--text-muted)] hover:text-[var(--text)]" :data-hs-overlay="`#${overlayId}`" aria-label="Close">
            <svg class="shrink-0 w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
          </button>
        </div>

        <div class="p-5 space-y-3">
          <div>
            <label class="block text-[12.5px] font-medium mb-1.5">Pertanyaan <span class="text-red-500">*</span></label>
            <textarea v-model="form.question" rows="2" placeholder="Tulis pertanyaan..." class="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"></textarea>
          </div>
          <div>
            <label class="block text-[12.5px] font-medium mb-1.5">Jawaban <span class="text-red-500">*</span></label>
            <textarea v-model="form.answer" rows="4" placeholder="Tulis jawaban..." class="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"></textarea>
          </div>
          <div>
            <label class="block text-[12.5px] font-medium mb-1.5">Urutan</label>
            <input v-model.number="form.order" type="number" min="0" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" />
          </div>

          <p v-if="error" class="text-[12.5px] text-red-500">{{ error }}</p>
        </div>

        <div class="flex justify-end items-center gap-x-2 py-3 px-5 border-t border-[var(--border)]">
          <button type="button" class="px-4 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] hover:bg-[var(--border)] text-[13px] font-medium transition-colors" :data-hs-overlay="`#${overlayId}`" :disabled="saving">Batal</button>
          <button type="button" class="px-4 py-2 rounded-xl bg-blue-600 text-white text-[13px] font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors" :disabled="saving" @click="save">
            {{ saving ? 'Menyimpan...' : 'Simpan' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const emit = defineEmits<{ saved: [] }>()

const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
const overlayId = `hs-faq-${uid}`
const triggerBtn = ref<HTMLButtonElement | null>(null)
const closeBtn = ref<HTMLButtonElement | null>(null)

const editId = ref<number | null>(null)
const form = reactive({ question: '', answer: '', order: 0 })
const error = ref('')
const saving = ref(false)

function open(row?: any) {
  editId.value = row?.id || null
  form.question = row?.question || ''
  form.answer = row?.answer || ''
  form.order = row?.order ?? 0
  error.value = ''
  ;(window as any).HSStaticMethods?.autoInit?.()
  triggerBtn.value?.click()
}

async function save() {
  if (!form.question.trim() || !form.answer.trim()) {
    error.value = 'Pertanyaan dan jawaban wajib diisi'
    return
  }
  saving.value = true
  error.value = ''
  try {
    const payload = { question: form.question.trim(), answer: form.answer.trim(), order: form.order || 0 }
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
