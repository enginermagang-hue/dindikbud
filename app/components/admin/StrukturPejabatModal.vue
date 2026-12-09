<template>
  <AdminModal
    ref="modal"
    :title="editIndex !== null ? 'Edit Pejabat' : 'Tambah Pejabat'"
    size="md"
    body-class="space-y-4"
    @close="resetForm"
  >
    <div class="flex flex-col items-center gap-3">
      <div class="relative">
        <div class="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border-2 border-[var(--border)] bg-[var(--surface-2)]">
          <img v-if="fotoPreview" :src="fotoPreview" alt="Foto" class="h-full w-full object-cover">
          <span v-else class="text-[20px] font-bold text-[var(--text-muted)]">{{ getInitials(form.nama) }}</span>
        </div>

        <AdminFormUpload
          ref="uploader"
          v-model="photos"
          class="absolute right-0 bottom-0"
          accept="image/*"
          variant="button"
          :max-size-mb="2"
          drop-label="Upload foto"
          @error="error = $event"
        />
      </div>

      <button v-if="fotoPreview" type="button" class="text-[11.5px] font-medium text-red-600 hover:text-red-700" @click="removeFoto">Hapus Foto</button>
    </div>

    <AdminFormGrid :columns="2">
      <AdminFormField label="Nama Lengkap" required class="sm:col-span-2">
        <AdminFormInput v-model="form.nama" placeholder="e.g., Drs. Ambrosius Kodo, M.Si" />
      </AdminFormField>

      <AdminFormField label="Jabatan" required class="sm:col-span-2">
        <AdminFormInput v-model="form.jabatan" placeholder="e.g., Kepala Dinas" />
      </AdminFormField>

      <AdminFormField label="Eselon">
        <AdminFormSelect v-model="form.eselon">
          <option value="">Pilih eselon</option>
          <option value="II.a">II.a</option>
          <option value="II.b">II.b</option>
          <option value="III.a">III.a</option>
          <option value="III.b">III.b</option>
          <option value="IV.a">IV.a</option>
          <option value="IV.b">IV.b</option>
        </AdminFormSelect>
      </AdminFormField>

      <AdminFormField label="Bidang / Unit">
        <AdminFormInput v-model="form.unit" placeholder="e.g., Sekretariat / PAUD & PNF" />
      </AdminFormField>

      <AdminFormField label="NIP">
        <AdminFormInput v-model="form.nip" placeholder="e.g., 19680512 199203 1 012" />
      </AdminFormField>

      <AdminFormField label="Periode">
        <AdminFormInput v-model="form.periode" placeholder="e.g., 2023 - Sekarang" />
      </AdminFormField>

      <AdminFormField label="Email">
        <AdminFormInput v-model="form.email" type="email" placeholder="e.g., nama@nttprov.go.id" />
      </AdminFormField>

      <AdminFormField label="Telepon">
        <AdminFormInput v-model="form.telepon" type="tel" placeholder="e.g., (0380) 821234 ext 101" />
      </AdminFormField>

      <AdminFormField label="Status">
        <AdminFormSelect v-model="form.status">
          <option value="Aktif">Aktif</option>
          <option value="Nonaktif">Nonaktif</option>
        </AdminFormSelect>
      </AdminFormField>

      <div class="flex items-end pb-2">
        <AdminFormCheckbox v-model="form.tampil" label="Tampil di web" />
      </div>
    </AdminFormGrid>

    <template #footer>
      <AdminFormActions
        :saving="saving"
        :error="error"
        :disabled="!form.nama.trim() || !form.jabatan.trim()"
        :save-text="editIndex !== null ? 'Simpan Perubahan' : 'Tambah Pejabat'"
        @save="save"
        @cancel="modal?.close()"
      />
    </template>
  </AdminModal>
</template>

<script setup lang="ts">
import { watch } from 'vue'
import type { UploadedFile } from '~/utils/form-styles'

const emit = defineEmits<{ saved: [pejabat: any] }>()

const modal = ref<{ open: (data?: unknown) => void, close: () => void } | null>(null)
const uploader = ref<{ reset: () => void } | null>(null)

const editIndex = ref<number | null>(null)
const form = reactive({
  nama: '',
  jabatan: '',
  nip: '',
  eselon: '',
  unit: '',
  email: '',
  telepon: '',
  periode: '',
  status: 'Aktif',
  foto_url: '',
  tampil: true,
})
const photos = ref<UploadedFile[]>([])
const fotoPreview = ref('')
const error = ref('')
const saving = ref(false)

// Satu foto: hasil unggah langsung mengisi `foto_url`.
watch(photos, (list) => {
  const photo = list[0]
  if (!photo) return
  form.foto_url = photo.previewUrl || `/api/media/${photo.id}`
  fotoPreview.value = form.foto_url
})

function getInitials(name: string): string {
  if (!name) return '?'
  const parts = name.trim().split(/\s+/)
  if (parts.length === 1) return parts[0]?.charAt(0).toUpperCase() || '?'
  return ((parts[0]?.charAt(0) || '') + (parts[parts.length - 1]?.charAt(0) || '')).toUpperCase()
}

function resetForm() {
  editIndex.value = null
  error.value = ''
  photos.value = []
  uploader.value?.reset()
}

function open(pejabat?: any, index?: number) {
  editIndex.value = (index !== undefined && index !== null) ? index : null
  form.nama = pejabat?.nama || ''
  form.jabatan = pejabat?.jabatan || ''
  form.nip = pejabat?.nip || ''
  form.eselon = pejabat?.eselon || ''
  form.unit = pejabat?.unit || pejabat?.bidang || ''
  form.email = pejabat?.email || ''
  form.telepon = pejabat?.telepon || ''
  form.periode = pejabat?.periode || ''
  form.status = pejabat?.status || 'Aktif'
  form.foto_url = pejabat?.foto_url || ''
  form.tampil = pejabat?.tampil ?? true
  fotoPreview.value = pejabat?.foto_url || ''
  photos.value = []
  uploader.value?.reset()
  error.value = ''
  modal.value?.open()
}

function removeFoto() {
  form.foto_url = ''
  fotoPreview.value = ''
  photos.value = []
  uploader.value?.reset()
}

async function save() {
  if (!form.nama.trim() || !form.jabatan.trim()) {
    error.value = 'Nama dan Jabatan wajib diisi'
    return
  }
  saving.value = true
  error.value = ''
  try {
    const pejabat = {
      nama: form.nama.trim(),
      jabatan: form.jabatan.trim(),
      nip: form.nip.trim(),
      eselon: form.eselon,
      unit: form.unit.trim(),
      email: form.email.trim(),
      telepon: form.telepon.trim(),
      periode: form.periode.trim(),
      status: form.status,
      foto_url: form.foto_url,
      tampil: form.tampil,
    }
    emit('saved', pejabat)
    modal.value?.close()
  } catch (e: any) {
    error.value = e?.data?.statusMessage || e?.message || 'Gagal menyimpan'
  } finally {
    saving.value = false
  }
}

defineExpose({ open })
</script>
