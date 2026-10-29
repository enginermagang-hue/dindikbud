<template>
  <button ref="triggerBtn" type="button" class="hidden" :data-hs-overlay="`#${overlayId}`">open</button>
  <div :id="overlayId" class="hs-overlay hidden size-full fixed top-0 start-0 z-[90] overflow-x-hidden overflow-y-auto pointer-events-none hs-overlay-backdrop-open:bg-black/50">
    <div class="hs-overlay-open:mt-7 hs-overlay-open:opacity-100 hs-overlay-open:duration-500 mt-0 opacity-0 ease-out transition-all sm:max-w-lg sm:w-full m-3 sm:mx-auto min-h-[calc(100%-3.5rem)] flex items-center">
      <div class="w-full flex flex-col bg-[var(--surface)] border border-[var(--border)] shadow-[0_16px_40px_-12px_rgba(0,0,0,0.25)] rounded-2xl pointer-events-auto">
        <div class="flex justify-between items-center py-3 px-5 border-b border-[var(--border)]">
          <h3 class="text-[15px] font-semibold">{{ editIndex !== null ? 'Edit Cabang Dinas' : 'Tambah Cabang Dinas' }}</h3>
          <button ref="closeBtn" type="button" class="text-[var(--text-muted)] hover:text-[var(--text)]" :data-hs-overlay="`#${overlayId}`" aria-label="Close">
            <svg class="shrink-0 w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
          </button>
        </div>
        <div class="p-5 space-y-4">
          <input v-model="form.wilayah" type="text" placeholder="Wilayah (mis. WILAYAH I)" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px]" />
          <input v-model="form.nama" type="text" placeholder="Nama cabang" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px]" />
          <input v-model="form.kabupaten" type="text" placeholder="Kabupaten" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px]" />
          <input v-model="form.koordinator" type="text" placeholder="Koordinator" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px]" />
          <input v-model="form.alamat" type="text" placeholder="Alamat" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px]" />
          <input v-model.number="form.sekolah" type="number" placeholder="Jumlah sekolah" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px]" />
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
const overlayId = `hs-cabang-${uid}`
const triggerBtn = ref<HTMLButtonElement | null>(null)
const closeBtn = ref<HTMLButtonElement | null>(null)
const editIndex = ref<number | null>(null)
const form = reactive({ wilayah: '', nama: '', kabupaten: '', koordinator: '', alamat: '', sekolah: 0 })

function open(item?: any, index?: number) {
  editIndex.value = (index !== undefined && index !== null) ? index : null
  form.wilayah = item?.wilayah || ''
  form.nama = item?.nama || ''
  form.kabupaten = item?.kabupaten || ''
  form.koordinator = item?.koordinator || ''
  form.alamat = item?.alamat || ''
  form.sekolah = item?.sekolah || 0
  ;(window as any).HSStaticMethods?.autoInit?.()
  triggerBtn.value?.click()
}

function save() {
  const item = {
    wilayah: form.wilayah.trim(),
    nama: form.nama.trim(),
    kabupaten: form.kabupaten.trim(),
    koordinator: form.koordinator.trim(),
    alamat: form.alamat.trim(),
    sekolah: Number(form.sekolah) || 0,
  }
  emit('saved', item)
  closeBtn.value?.click()
}

defineExpose({ open })
</script>