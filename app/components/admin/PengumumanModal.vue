<template>
  <AdminModal
    ref="modal"
    :title="editId ? 'Edit Pengumuman' : 'Buat Pengumuman Baru'"
    subtitle="Form resmi Disdikbud NTT • akan tampil di disdikbud.nttprov.go.id"
    size="xl"
    body-class=""
    @close="resetForm"
  >
    <div class="grid gap-6 lg:grid-cols-[1.35fr_0.75fr]">
      <div class="space-y-5">
        <AdminFormField label="Judul Pengumuman" required :maxlength="120" :length="form.title.length">
          <AdminFormInput
            v-model="form.title"
            maxlength="120"
            placeholder="Contoh: Libur Nasional Hari Sumpah Pemuda 28 Oktober 2026"
          />
        </AdminFormField>

        <AdminFormGrid :columns="2">
          <div class="space-y-2">
            <AdminFormField label="Nomor Surat">
              <AdminFormInput
                v-model="form.nomor"
                :disabled="form.tanpaNomor"
                placeholder="421.1/xxx/Disdikbud"
                class="font-mono"
              />
            </AdminFormField>
            <AdminFormCheckbox v-model="form.tanpaNomor" label="Tanpa Nomor / Draft" />
          </div>

          <AdminFormField label="Jenis Pengumuman">
            <AdminFormSelect v-model="form.jenis">
              <option v-for="j in jenisOptions" :key="j" :value="j">{{ j }}</option>
            </AdminFormSelect>
          </AdminFormField>
        </AdminFormGrid>

        <AdminFormField label="Isi Pengumuman (format resmi)">
          <AdminFormRichText
            v-model="form.content"
            preset="basic"
            :min-height="220"
            placeholder="Diberitahukan kepada seluruh satuan pendidikan..."
          />
        </AdminFormField>

        <AdminFormGrid :columns="2">
          <AdminFormField label="Masa Berlaku Dari">
            <AdminFormInput v-model="form.masaDari" type="date" />
          </AdminFormField>

          <AdminFormField label="Sampai">
            <AdminFormInput v-model="form.masaSampai" type="date" :disabled="form.permanen" />
          </AdminFormField>
        </AdminFormGrid>

        <div class="flex flex-wrap gap-4">
          <AdminFormCheckbox v-model="form.permanen" label="Berlaku Permanen" />
          <AdminFormCheckbox v-model="form.countdown" label="Tampilkan Countdown di Website" />
        </div>

        <AdminFormField label="Prioritas">
          <AdminFormOptionCards :options="prioritasCards" :columns="3" :model-value="form.prioritas" @update:model-value="form.prioritas = String($event)" />
        </AdminFormField>

        <AdminFormToggle v-model="form.pinned" label="Pin ke Homepage">
          <template #label>
            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 2l3 7h7l-5.5 4 2 7L12 16l-6.5 4 2-7L2 9h7z" /></svg>
            Pin ke Homepage
          </template>
        </AdminFormToggle>
      </div>

      <div class="space-y-5 rounded-xl bg-[var(--surface-2)] p-4">
        <AdminFormField label="Lampiran" hint="PDF/DOC/XLS max 5MB">
          <AdminFormUpload
            ref="uploader"
            v-model="attachments"
            accept=".pdf,.doc,.docx,.xls,.xlsx"
            :multiple="true"
            :max-files="5"
            :max-size-mb="5"
            drop-label="Drag & drop file di sini"
            @error="attachmentError = $event"
          />
        </AdminFormField>

        <AdminFormField label="Penandatangan">
          <AdminFormSelect v-model="penandatanganChoice">
            <option value="">-- Pilih --</option>
            <option v-for="p in penandatanganPresets" :key="p" :value="p">{{ p }}</option>
            <option value="__other__">Lainnya (input manual)</option>
          </AdminFormSelect>

          <AdminFormInput
            v-if="penandatanganChoice === '__other__'"
            v-model="form.penandatangan"
            placeholder="Nama penandatangan"
            class="mt-2"
          />
        </AdminFormField>

        <AdminFormField label="Jabatan">
          <AdminFormInput v-model="form.jabatan" placeholder="Jabatan" />
        </AdminFormField>

        <AdminFormSection title="Tampilkan di" body-class="space-y-2.5">
          <AdminFormCheckbox v-model="form.tampilHomepage" label="Homepage (banner penting)" />
          <AdminFormCheckbox v-model="form.tampilHalaman" label="Halaman Pengumuman" />
          <AdminFormCheckbox v-model="form.kirimEmail" label="Kirim Notifikasi Email ke Sekolah" />
        </AdminFormSection>

        <AdminFormField label="Status Publikasi">
          <AdminFormOptionCards :options="statusCards" :columns="3" :model-value="form.status" @update:model-value="form.status = String($event)" />

          <AdminFormInput
            v-if="form.status === 'Scheduled'"
            v-model="form.publishedAt"
            type="datetime-local"
            class="mt-2"
          />
        </AdminFormField>

        <AdminFormActions :saving="saving" :error="error" :save-text="editId ? 'Simpan Perubahan' : 'Terbitkan Pengumuman'" @save="save()" @cancel="modal?.close()" />
      </div>
    </div>
  </AdminModal>

  <div v-if="toastMessage" class="fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 rounded-full bg-[var(--text)] px-4 py-2.5 text-[13px] text-[var(--surface)] shadow-lg">
    {{ toastMessage }}
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { OptionCard, UploadedFile } from '~/utils/form-styles'

const emit = defineEmits<{ saved: []; delete: [] }>()

const modal = ref<{ open: (data?: unknown) => void, close: () => void } | null>(null)
const uploader = ref<{ reset: () => void } | null>(null)

const editId = ref<number | null>(null)
const jenisOptions = ['Edaran Resmi', 'Jadwal Kegiatan', 'Libur & Cuti', 'Lomba & Seleksi', 'Bantuan Dana', 'Informasi PPID', 'Siaran Pers', 'Informasi Publik']
const penandatanganPresets = ['Drs. Ambrosius Kodo, M.Si', 'Dra. Maria G. S. D. - Sekdis', 'Kepala Bidang Kurikulum']

const prioritasCards: OptionCard[] = [
  { value: 'BIASA', title: 'BIASA', description: 'Tampil biru standar', icon: '🔵' },
  { value: 'PENTING', title: 'PENTING', description: 'Banner homepage merah', icon: '🔴' },
  { value: 'MENDESAK', title: 'MENDESAK', description: 'Pulse + notifikasi', icon: '🚨' },
]

const statusCards: OptionCard[] = [
  { value: 'Draft', title: 'Draft' },
  { value: 'Aktif', title: 'Aktif' },
  { value: 'Scheduled', title: 'Scheduled' },
]

const form = reactive<any>({
  title: '',
  content: '',
  status: 'Draft',
  jenis: 'Informasi Publik',
  prioritas: 'BIASA',
  nomor: '',
  tanpaNomor: false,
  masaDari: '',
  masaSampai: '',
  permanen: false,
  countdown: false,
  pinned: false,
  penandatangan: '',
  jabatan: '',
  tampilHomepage: true,
  tampilHalaman: true,
  kirimEmail: false,
  publishedAt: '',
})

const error = ref('')
const saving = ref(false)
const toastMessage = ref('')
const attachmentError = ref('')
const attachments = ref<UploadedFile[]>([])
const penandatanganChoice = ref('')

const combinedError = computed(() => error.value || attachmentError.value)

watch(penandatanganChoice, (value) => {
  if (value && value !== '__other__') form.penandatangan = value
})

const toLocalInput = (iso?: string | null) => {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const toLocalDateTime = (iso?: string | null) => {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function resetForm() {
  editId.value = null
  error.value = ''
  attachmentError.value = ''
  attachments.value = []
  uploader.value?.reset()
}

function open(row?: any) {
  editId.value = row?.id || null
  form.title = row?.title || ''
  form.content = row?.content || ''
  form.status = row?.status || 'Draft'
  form.jenis = row?.jenis || 'Informasi Publik'
  form.prioritas = row?.prioritas || 'BIASA'
  form.nomor = row?.nomor || ''
  form.tanpaNomor = !row?.nomor
  form.masaDari = toLocalInput(row?.masaDari)
  form.masaSampai = toLocalInput(row?.masaSampai)
  form.permanen = !!row?.permanen
  form.countdown = !!row?.countdown
  form.pinned = !!row?.pinned
  form.penandatangan = row?.penandatangan || ''
  form.jabatan = row?.jabatan || ''
  form.tampilHomepage = row?.tampilHomepage ?? true
  form.tampilHalaman = row?.tampilHalaman ?? true
  form.kirimEmail = !!row?.kirimEmail
  form.publishedAt = toLocalDateTime(row?.publishedAt)
  attachments.value = Array.isArray(row?.attachments)
    ? row.attachments.map((a: any) => ({ id: a.fileId, name: a.name || a.fileId, size: a.size, mimeType: a.mimeType }))
    : []
  attachmentError.value = ''
  error.value = ''

  if (penandatanganPresets.includes(form.penandatangan)) penandatanganChoice.value = form.penandatangan
  else if (form.penandatangan) penandatanganChoice.value = '__other__'
  else penandatanganChoice.value = ''

  modal.value?.open()
}

async function save(statusOverride?: string) {
  if (!form.title?.trim()) {
    error.value = 'Judul wajib diisi'
    return
  }
  if (!form.content || form.content === '<p></p>') {
    error.value = 'Konten tidak boleh kosong'
    return
  }
  saving.value = true
  error.value = ''
  const status = statusOverride || form.status
  const payload = {
    title: form.title.trim(),
    content: form.content,
    status,
    jenis: form.jenis,
    prioritas: form.prioritas,
    nomor: form.tanpaNomor ? null : (form.nomor?.trim() || null),
    masaDari: form.permanen ? null : (form.masaDari ? new Date(form.masaDari).toISOString() : null),
    masaSampai: form.permanen ? null : (form.masaSampai ? new Date(form.masaSampai).toISOString() : null),
    permanen: form.permanen,
    countdown: form.countdown,
    pinned: form.pinned,
    penandatangan: form.penandatangan?.trim() || null,
    jabatan: form.jabatan?.trim() || null,
    tampilHomepage: form.tampilHomepage,
    tampilHalaman: form.tampilHalaman,
    kirimEmail: form.kirimEmail,
    publishedAt: form.status === 'Scheduled' && form.publishedAt ? new Date(form.publishedAt).toISOString() : null,
    attachments: attachments.value.map(file => ({
      fileId: file.id,
      name: file.name,
      size: file.size,
      mimeType: file.mimeType,
    })),
    removedAttachmentIds: [],
  }
  try {
    if (editId.value) await $fetch(`/api/pengumuman/${editId.value}`, { method: 'PUT', body: payload })
    else await $fetch('/api/pengumuman', { method: 'POST', body: payload })
    toastMessage.value = editId.value ? 'Pengumuman berhasil diperbarui' : 'Pengumuman berhasil diterbitkan'
    setTimeout(() => { toastMessage.value = '' }, 3000)
    emit('saved')
    modal.value?.close()
  } catch (e: any) {
    error.value = e?.data?.statusMessage || e?.message || 'Gagal menyimpan'
  } finally {
    saving.value = false
  }
}

defineExpose({ open, error: combinedError })
</script>
