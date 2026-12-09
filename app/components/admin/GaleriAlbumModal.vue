<template>
  <AdminModal
    ref="modal"
    :title="editId ? 'Edit Album' : 'Album Baru'"
    size="md"
    body-class="space-y-4"
    @close="resetForm"
  >
    <AdminFormField label="Judul Album" required>
      <AdminFormInput v-model="form.title" placeholder="Contoh: Kegiatan Peringatan Hardiknas" />
    </AdminFormField>

    <AdminFormField label="Deskripsi">
      <AdminFormTextarea v-model="form.description" :rows="3" placeholder="Opsional" />
    </AdminFormField>

    <AdminFormField label="Status">
      <AdminFormSelect v-model="form.status">
        <option value="aktif">Aktif</option>
        <option value="arsip">Arsip</option>
      </AdminFormSelect>
    </AdminFormField>

    <AdminFormField label="Cover Album" hint="Gambar JPG/PNG, maks 5MB. Opsional.">
      <AdminFormUpload
        ref="uploader"
        v-model="covers"
        accept="image/*"
        :max-size-mb="5"
        drop-label="Pilih cover"
        @error="error = $event"
      />
    </AdminFormField>

    <template #footer>
      <AdminFormActions
        :saving="saving"
        :error="error"
        :disabled="!form.title.trim()"
        @save="save"
        @cancel="modal?.close()"
      />
    </template>
  </AdminModal>
</template>

<script setup lang="ts">
import type { UploadedFile } from '~/utils/form-styles'

const emit = defineEmits<{ saved: []; 'update:open': [boolean] }>()

const modal = ref<{ open: (data?: unknown) => void, close: () => void } | null>(null)
const uploader = ref<{ reset: () => void } | null>(null)

const editId = ref<number | null>(null)
const form = reactive({ title: '', description: '', status: 'aktif' })
const covers = ref<UploadedFile[]>([])
const error = ref('')
const saving = ref(false)

function resetForm() {
  editId.value = null
  error.value = ''
  covers.value = []
  uploader.value?.reset()
}

function open(album?: any) {
  editId.value = album?.id || null
  form.title = album?.title || ''
  form.description = album?.description || ''
  form.status = album?.status || 'aktif'
  covers.value = album?.coverImageId
    ? [{ id: album.coverImageId, name: 'Cover album' }]
    : []
  uploader.value?.reset()
  error.value = ''
  modal.value?.open()
}

async function save() {
  if (!form.title.trim()) {
    error.value = 'Judul album wajib diisi'
    return
  }
  saving.value = true
  error.value = ''
  try {
    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      coverImageId: covers.value[0]?.id ?? null,
      status: form.status,
    }
    if (editId.value) {
      await $fetch(`/api/galeri/albums/${editId.value}`, { method: 'PUT', body: payload })
    } else {
      await $fetch('/api/galeri/albums', { method: 'POST', body: payload })
    }
    emit('saved')
    modal.value?.close()
  } catch (e: any) {
    error.value = e?.data?.statusMessage || e?.message || 'Gagal menyimpan album'
  } finally {
    saving.value = false
  }
}

defineExpose({ open })
</script>
