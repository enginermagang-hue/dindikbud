<template>
  <AdminModal
    ref="modal"
    :title="editIndex !== null ? 'Edit Cabang Dinas' : 'Tambah Cabang Dinas'"
    size="md"
    @close="resetForm"
  >
    <AdminFormField label="Wilayah" required>
      <AdminFormInput v-model="form.wilayah" placeholder="Wilayah (mis. WILAYAH I)" />
    </AdminFormField>

    <AdminFormField label="Nama Cabang" required>
      <AdminFormInput v-model="form.nama" placeholder="Nama cabang" />
    </AdminFormField>

    <AdminFormField label="Kabupaten">
      <AdminFormInput v-model="form.kabupaten" placeholder="Kabupaten" />
    </AdminFormField>

    <AdminFormField label="Koordinator">
      <AdminFormInput v-model="form.koordinator" placeholder="Koordinator" />
    </AdminFormField>

    <AdminFormField label="Alamat">
      <AdminFormInput v-model="form.alamat" placeholder="Alamat" />
    </AdminFormField>

    <AdminFormField label="Jumlah Sekolah">
      <AdminFormInput v-model.number="form.sekolah" type="number" placeholder="Jumlah sekolah" />
    </AdminFormField>

    <template #footer>
      <AdminFormActions :disabled="!form.nama.trim()" @save="save" @cancel="modal?.close()" />
    </template>
  </AdminModal>
</template>

<script setup lang="ts">
const emit = defineEmits<{ saved: [item: any] }>()

const modal = ref<{ open: (data?: unknown) => void, close: () => void } | null>(null)
const editIndex = ref<number | null>(null)
const form = reactive({ wilayah: '', nama: '', kabupaten: '', koordinator: '', alamat: '', sekolah: 0 })

function resetForm() {
  editIndex.value = null
  form.wilayah = ''
  form.nama = ''
  form.kabupaten = ''
  form.koordinator = ''
  form.alamat = ''
  form.sekolah = 0
}

function open(item?: any, index?: number) {
  editIndex.value = (index !== undefined && index !== null) ? index : null
  form.wilayah = item?.wilayah || ''
  form.nama = item?.nama || ''
  form.kabupaten = item?.kabupaten || ''
  form.koordinator = item?.koordinator || ''
  form.alamat = item?.alamat || ''
  form.sekolah = item?.sekolah || 0
  modal.value?.open()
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
  modal.value?.close()
}

defineExpose({ open })
</script>
