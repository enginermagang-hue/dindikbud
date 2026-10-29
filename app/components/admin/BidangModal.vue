<template>
  <button ref="triggerBtn" type="button" class="hidden" :data-hs-overlay="`#${overlayId}`">open</button>
  <div :id="overlayId" class="hs-overlay hidden size-full fixed top-0 start-0 z-[90] overflow-x-hidden overflow-y-auto pointer-events-none hs-overlay-backdrop-open:bg-black/50">
    <div class="hs-overlay-open:mt-7 hs-overlay-open:opacity-100 hs-overlay-open:duration-500 mt-0 opacity-0 ease-out transition-all sm:max-w-lg sm:w-full m-3 sm:mx-auto min-h-[calc(100%-3.5rem)] flex items-center">
      <div class="w-full flex flex-col bg-[var(--surface)] border border-[var(--border)] shadow-[0_16px_40px_-12px_rgba(0,0,0,0.25)] rounded-2xl pointer-events-auto">
        <div class="flex justify-between items-center py-3 px-5 border-b border-[var(--border)]">
          <h3 class="text-[15px] font-semibold">{{ editIndex !== null ? 'Edit Bidang' : 'Tambah Bidang' }}</h3>
          <button ref="closeBtn" type="button" class="text-[var(--text-muted)] hover:text-[var(--text)]" :data-hs-overlay="`#${overlayId}`" aria-label="Close">
            <svg class="shrink-0 w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
          </button>
        </div>
        <div class="p-5 space-y-4">
          <input v-model="form.nama" type="text" placeholder="Nama bidang" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px]" />
          <input v-model.number="form.staf" type="number" placeholder="Jumlah staf" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px]" />
          <input v-model="form.email" type="text" placeholder="Email bidang" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px]" />
          <input v-model="form.seksiText" type="text" placeholder="Seksi (pisah koma)" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px]" />
          <textarea v-model="form.deskripsi" rows="2" placeholder="Deskripsi" class="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px]"></textarea>
          <input v-model="form.programText" type="text" placeholder="Program unggulan (pisah koma)" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px]" />
        </div>
        <div class="flex justify-end items-center gap-x-2 py-3 px-5 border-t border-[var(--border)]">
          <button type="button" class="px-4 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] hover:bg-[var(--border)] text-[13px] font-medium" :data-hs-overlay="`#${overlayId}`">Batal</button>
          <button type="button" class="px-4 py-2 rounded-xl bg-blue-600 text-white text-[13px] font-semibold hover:bg-blue-700 disabled:opacity-50" :disabled="!form.nama.trim()" @click="save">Simpan</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const emit = defineEmits<{ saved: [item: any] }>()
const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
const overlayId = `hs-bidang-${uid}`
const triggerBtn = ref<HTMLButtonElement | null>(null)
const closeBtn = ref<HTMLButtonElement | null>(null)
const editIndex = ref<number | null>(null)
const form = reactive({ nama: '', staf: 0, email: '', seksiText: '', deskripsi: '', programText: '' })

function open(item?: any, index?: number) {
  editIndex.value = (index !== undefined && index !== null) ? index : null
  form.nama = item?.nama || ''
  form.staf = item?.staf || 0
  form.email = item?.email || ''
  form.seksiText = (item?.seksi || []).join(', ')
  form.deskripsi = item?.deskripsi || ''
  form.programText = (item?.program || []).join(', ')
  ;(window as any).HSStaticMethods?.autoInit?.()
  triggerBtn.value?.click()
}

function save() {
  const item = {
    nama: form.nama.trim(),
    staf: Number(form.staf) || 0,
    email: form.email.trim(),
    deskripsi: form.deskripsi.trim(),
    seksi: String(form.seksiText).split(',').map((s: string) => s.trim()).filter(Boolean),
    program: String(form.programText).split(',').map((s: string) => s.trim()).filter(Boolean),
  }
  emit('saved', item)
  closeBtn.value?.click()
}

defineExpose({ open })
</script>