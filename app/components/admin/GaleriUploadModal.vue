<template>
  <AdminModal
    ref="modal"
    title="Upload Foto"
    size="lg"
    body-class="space-y-4"
    @close="reset"
  >
    <AdminFormGrid :columns="2">
      <AdminFormField label="Album">
        <AdminFormSelect v-model="albumId">
          <option :value="null">Tanpa Album</option>
          <option v-for="a in albums" :key="a.id" :value="a.id">{{ a.title }}</option>
        </AdminFormSelect>
      </AdminFormField>

      <AdminFormField label="Judul (untuk semua foto)">
        <AdminFormInput v-model="title" placeholder="Opsional" />
      </AdminFormField>

      <AdminFormField label="Caption (untuk semua foto)">
        <AdminFormInput v-model="caption" placeholder="Opsional" />
      </AdminFormField>

      <AdminFormField label="Alt Text (SEO)">
        <AdminFormInput v-model="altText" placeholder="Opsional" />
      </AdminFormField>

      <AdminFormField label="Fotografer">
        <AdminFormInput v-model="photographer" placeholder="Opsional" />
      </AdminFormField>

      <AdminFormField label="Tanggal Foto">
        <AdminFormInput v-model="photoDate" type="date" />
      </AdminFormField>

      <AdminFormField label="Tags">
        <AdminFormTags v-model="tags" placeholder="tag" />
      </AdminFormField>

      <AdminFormField label="Status">
        <AdminFormSelect v-model="status">
          <option value="aktif">Aktif</option>
          <option value="arsip">Arsip</option>
        </AdminFormSelect>
      </AdminFormField>
    </AdminFormGrid>

    <AdminFormGrid :columns="2">
      <AdminFormToggle v-model="showInGallery" label="Galeri Publik" />
      <AdminFormToggle v-model="showInSlider" label="Slider Homepage" />
    </AdminFormGrid>

    <AdminFormField label="Foto" hint="JPG/PNG max 5MB, maksimal 20 foto.">
      <AdminFormUpload
        ref="uploader"
        v-model="uploaded"
        accept="image/*"
        :multiple="true"
        :max-files="20"
        :max-size-mb="5"
        preview-layout="grid"
        drop-label="Seret foto ke sini"
        @error="error = $event"
      />
    </AdminFormField>

    <p v-if="uploaded.length" class="text-[12px] text-emerald-700 dark:text-emerald-400">{{ uploaded.length }} foto siap disimpan</p>

    <template #footer>
      <AdminFormActions
        :saving="saving"
        :disabled="!uploaded.length"
        :error="error"
        :save-text="`Simpan ${uploaded.length || ''} Foto`"
        @save="save"
        @cancel="modal?.close()"
      />
    </template>
  </AdminModal>
</template>

<script setup lang="ts">
import type { UploadedFile } from '~/utils/form-styles'

defineProps<{
  albums: Array<{ id: number, title: string }>
}>()

const emit = defineEmits<{ saved: []; 'update:open': [boolean] }>()

const modal = ref<{ open: (data?: unknown) => void, close: () => void } | null>(null)
const uploader = ref<{ reset: () => void } | null>(null)

const albumId = ref<number | null>(null)
const title = ref('')
const caption = ref('')
const altText = ref('')
const photographer = ref('')
const photoDate = ref('')
const tags = ref<string[]>([])
const status = ref('aktif')
const showInGallery = ref(true)
const showInSlider = ref(false)
const uploaded = ref<UploadedFile[]>([])
const error = ref('')
const saving = ref(false)

function reset() {
  albumId.value = null
  title.value = ''
  caption.value = ''
  altText.value = ''
  photographer.value = ''
  photoDate.value = ''
  tags.value = []
  status.value = 'aktif'
  showInGallery.value = true
  showInSlider.value = false
  uploaded.value = []
  error.value = ''
  uploader.value?.reset()
}

async function save() {
  if (!uploaded.value.length) return
  saving.value = true
  error.value = ''
  try {
    await $fetch('/api/galeri', {
      method: 'POST',
      body: {
        photos: uploaded.value.map(file => ({
          driveFileId: file.id,
          albumId: albumId.value,
          title: title.value.trim() || null,
          caption: caption.value.trim() || null,
          altText: altText.value.trim() || null,
          photographer: photographer.value.trim() || null,
          photoDate: photoDate.value || null,
          tags: tags.value,
          status: status.value,
          showInGallery: showInGallery.value,
          showInSlider: showInSlider.value,
          size: file.size || null,
          mimeType: file.mimeType || null,
        })),
      },
    })
    reset()
    emit('saved')
    modal.value?.close()
  } catch (e: any) {
    error.value = e?.data?.statusMessage || e?.message || 'Gagal menyimpan foto'
  } finally {
    saving.value = false
  }
}

function open() {
  reset()
  modal.value?.open()
}

function close() {
  modal.value?.close()
}

defineExpose({ open, close, reset })
</script>
