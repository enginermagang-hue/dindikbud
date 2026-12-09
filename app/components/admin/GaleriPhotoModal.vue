<template>
  <AdminModal
    ref="modal"
    title="Edit Foto"
    subtitle="Perbarui informasi foto"
    size="md"
    body-class="space-y-4"
    @close="resetForm"
  >
    <div class="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-2)]">
      <img v-if="photo" :src="`/api/media/${photo.driveFileId}`" alt="" class="max-h-64 w-full object-contain">
    </div>

    <AdminFormField label="Judul Foto">
      <AdminFormInput v-model="title" placeholder="Judul foto" />
    </AdminFormField>

    <AdminFormField label="Album">
      <AdminFormSelect v-model="albumId">
        <option :value="null">Tanpa Album</option>
        <option v-for="a in albums" :key="a.id" :value="a.id">{{ a.title }}</option>
      </AdminFormSelect>
    </AdminFormField>

    <AdminFormField label="Caption">
      <AdminFormTextarea v-model="caption" :rows="2" placeholder="Opsional" />
    </AdminFormField>

    <AdminFormField label="Alt Text (SEO & Aksesibilitas)">
      <AdminFormInput v-model="altText" placeholder="Deskripsi untuk screen reader" />
    </AdminFormField>

    <AdminFormGrid :columns="2">
      <AdminFormField label="Fotografer">
        <AdminFormInput v-model="photographer" placeholder="Nama fotografer" />
      </AdminFormField>

      <AdminFormField label="Tanggal Foto">
        <AdminFormInput v-model="photoDate" type="date" />
      </AdminFormField>
    </AdminFormGrid>

    <AdminFormField label="Tags">
      <AdminFormTags v-model="tags" placeholder="Tambah tag" />
    </AdminFormField>

    <AdminFormField v-if="!isPenulis" label="Status">
      <AdminFormSelect v-model="status">
        <option value="aktif">Aktif</option>
        <option value="pending">Menunggu review</option>
        <option value="arsip">Arsip</option>
      </AdminFormSelect>
    </AdminFormField>

    <p v-else class="text-[12px] text-[var(--text-secondary)]">Foto Anda terbit setelah disetujui admin/editor.</p>

    <AdminFormGrid v-if="!isPenulis" :columns="2">
      <AdminFormToggle v-model="showInGallery" label="Tampilkan di Galeri Publik" />
      <AdminFormToggle v-model="showInSlider" label="Tampilkan di Slider Homepage" />
      <AdminFormToggle v-model="isCover" label="Jadikan Cover Album" class="sm:col-span-2" />
    </AdminFormGrid>

    <template #footer>
      <AdminFormActions
        :saving="saving"
        :error="error"
        save-text="Simpan Perubahan"
        @save="save"
        @cancel="modal?.close()"
      />
    </template>
  </AdminModal>
</template>

<script setup lang="ts">
withDefaults(defineProps<{
  albums: Array<{ id: number, title: string }>
  isPenulis?: boolean
}>(), {
  isPenulis: false,
})

const emit = defineEmits<{ saved: [] }>()

const modal = ref<{ open: (data?: unknown) => void, close: () => void } | null>(null)

const photo = ref<any>(null)
const albumId = ref<number | null>(null)
const title = ref('')
const caption = ref('')
const description = ref('')
const altText = ref('')
const photographer = ref('')
const photoDate = ref('')
const tags = ref<string[]>([])
const status = ref('aktif')
const showInGallery = ref(true)
const showInSlider = ref(false)
const isCover = ref(false)
const error = ref('')
const saving = ref(false)

function resetForm() {
  error.value = ''
}

function open(p: any) {
  photo.value = p
  albumId.value = p?.albumId ?? null
  title.value = p?.title || ''
  caption.value = p?.caption || ''
  description.value = p?.description || ''
  altText.value = p?.altText || ''
  photographer.value = p?.photographer || ''
  photoDate.value = p?.photoDate || ''
  tags.value = p?.tags ? String(p.tags).split(',').map((s: string) => s.trim()).filter(Boolean) : []
  status.value = p?.status || 'aktif'
  showInGallery.value = p?.showInGallery != null ? !!p.showInGallery : true
  showInSlider.value = !!p?.showInSlider
  isCover.value = !!p?.isCover
  error.value = ''
  modal.value?.open()
}

async function save() {
  if (!photo.value?.id) return
  saving.value = true
  error.value = ''
  try {
    await $fetch(`/api/galeri/${photo.value.id}`, {
      method: 'PUT',
      body: {
        albumId: albumId.value,
        title: title.value.trim() || null,
        caption: caption.value.trim() || null,
        description: description.value.trim() || null,
        altText: altText.value.trim() || null,
        photographer: photographer.value.trim() || null,
        photoDate: photoDate.value || null,
        tags: tags.value,
        status: status.value,
        showInGallery: showInGallery.value,
        showInSlider: showInSlider.value,
        isCover: isCover.value,
      },
    })
    emit('saved')
    modal.value?.close()
  } catch (e: any) {
    error.value = e?.data?.statusMessage || e?.message || 'Gagal menyimpan foto'
  } finally {
    saving.value = false
  }
}

defineExpose({ open })
</script>
