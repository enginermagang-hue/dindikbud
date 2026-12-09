<template>
  <AdminModal
    ref="modal"
    :title="editId ? 'Edit Agenda' : 'Tambah Agenda Baru'"
    :subtitle="subtitle"
    size="lg"
    body-class="space-y-5"
    @close="resetForm"
  >
    <AdminFormField label="Judul Agenda" required>
      <AdminFormInput v-model="form.title" placeholder="Contoh: Rakor Pendidikan se-NTT" />
    </AdminFormField>

    <AdminFormGrid :columns="2">
      <AdminFormField label="Kategori">
        <AdminFormSelect v-model="form.category">
          <option value="">Pilih kategori</option>
          <option value="Rapat">Rapat</option>
          <option value="Sosialisasi">Sosialisasi</option>
          <option value="Pelatihan">Pelatihan</option>
          <option value="Workshop">Workshop</option>
          <option value="Seminar">Seminar</option>
          <option value="Upacara">Upacara</option>
          <option value="Festival Budaya">Festival Budaya</option>
          <option value="Kunjungan">Kunjungan</option>
          <option value="Lomba">Lomba</option>
          <option value="Lainnya">Lainnya</option>
        </AdminFormSelect>
      </AdminFormField>

      <AdminFormField label="Prioritas">
        <AdminFormSelect v-model="form.priority">
          <option value="biasa">Biasa</option>
          <option value="penting">Penting</option>
          <option value="mendesak">Mendesak</option>
        </AdminFormSelect>
      </AdminFormField>
    </AdminFormGrid>

    <AdminFormGrid :columns="2">
      <AdminFormField label="Mulai" required>
        <AdminFormInput v-model="form.startAt" type="datetime-local" />
      </AdminFormField>

      <AdminFormField label="Selesai">
        <AdminFormInput v-model="form.endAt" type="datetime-local" />
      </AdminFormField>
    </AdminFormGrid>

    <AdminFormGrid :columns="2">
      <AdminFormField label="Lokasi">
        <AdminFormInput v-model="form.location" placeholder="Aula El Tari Kupang" />
      </AdminFormField>

      <AdminFormField label="Tautan Peta">
        <AdminFormInput v-model="form.mapsLink" type="url" placeholder="https://maps.google.com/..." />
      </AdminFormField>
    </AdminFormGrid>

    <AdminFormGrid :columns="3">
      <AdminFormField label="Penanggung Jawab (PIC)">
        <AdminFormInput v-model="form.organizer" placeholder="Admin Disdikbud" />
      </AdminFormField>

      <AdminFormField label="Peserta (jumlah)">
        <AdminFormInput v-model.number="form.participants" type="number" min="0" placeholder="0" />
      </AdminFormField>

      <AdminFormField label="Zona Waktu">
        <AdminFormSelect v-model="form.timezone">
          <option value="WIB">WIB</option>
          <option value="WITA">WITA</option>
          <option value="WIT">WIT</option>
        </AdminFormSelect>
      </AdminFormField>
    </AdminFormGrid>

    <AdminFormField label="Deskripsi Kegiatan">
      <AdminFormTextarea v-model="form.description" :rows="4" placeholder="Jelaskan tujuan, rangkaian acara, dan output kegiatan..." />
    </AdminFormField>

    <AdminFormGrid :columns="2">
      <AdminFormField label="Pengingat">
        <AdminFormSelect v-model="form.reminder">
          <option value="">Tidak ada</option>
          <option value="1 jam sebelum">1 jam sebelum</option>
          <option value="1 hari sebelum">1 hari sebelum</option>
          <option value="2 hari sebelum">2 hari sebelum</option>
        </AdminFormSelect>
      </AdminFormField>

      <AdminFormField label="Warna Kalender">
        <div class="flex flex-wrap gap-2 pt-1">
          <button
            v-for="c in colors"
            :key="c"
            type="button"
            class="h-8 w-8 rounded-full border-2 transition"
            :class="form.color === c ? 'scale-110 border-[var(--text)]' : 'border-transparent'"
            :style="{ backgroundColor: c }"
            :aria-label="`Pilih warna ${c}`"
            :aria-pressed="form.color === c"
            @click="form.color = c"
          />
        </div>
      </AdminFormField>
    </AdminFormGrid>

    <AdminFormGrid :columns="2">
      <AdminFormField label="Link Online Meeting">
        <AdminFormInput v-model="form.linkOnline" type="url" placeholder="https://meet.google.com/..." />
      </AdminFormField>

      <AdminFormField label="Anggaran">
        <AdminFormInput v-model="form.budget" placeholder="Rp 0" />
      </AdminFormField>
    </AdminFormGrid>

    <AdminFormField label="Lampiran Surat Undangan (PDF)" hint="PDF max 5MB">
      <AdminFormUpload
        ref="uploader"
        v-model="attachments"
        accept="application/pdf"
        :max-size-mb="5"
        drop-label="Seret file atau klik untuk upload"
        @error="error = $event"
      />
    </AdminFormField>

    <AdminFormField label="Checklist Persiapan" hint="Ketik item lalu Enter.">
      <AdminFormTags v-model="form.checklist" placeholder="Tambah item" />
    </AdminFormField>

    <AdminFormGrid :columns="2">
      <AdminFormToggle v-model="form.showInPublic" label="Tampilkan di Website Publik" />
      <AdminFormToggle v-model="form.showInSlider" label="Tampilkan di Slider Beranda" />
    </AdminFormGrid>

    <AdminFormField label="Status">
      <AdminFormSelect v-model="form.status">
        <option value="terjadwal">Terjadwal</option>
        <option value="berlangsung">Berlangsung</option>
        <option value="selesai">Selesai</option>
        <option value="dibatalkan">Dibatalkan</option>
      </AdminFormSelect>
    </AdminFormField>

    <template #footer>
      <AdminFormActions
        :saving="saving"
        :error="error"
        :save-text="editId ? 'Simpan Agenda' : 'Tambah Agenda'"
        @save="save"
        @cancel="modal?.close()"
      />
    </template>
  </AdminModal>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { UploadedFile } from '~/utils/form-styles'

const emit = defineEmits<{ saved: [] }>()

const modal = ref<{ open: (data?: unknown) => void, close: () => void } | null>(null)
const uploader = ref<{ reset: () => void } | null>(null)

const editId = ref<number | null>(null)
const error = ref('')
const saving = ref(false)
const attachments = ref<UploadedFile[]>([])

const colors = ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#64748b']

const form = reactive({
  title: '',
  description: '',
  location: '',
  startAt: '',
  endAt: '',
  category: '',
  status: 'terjadwal',
  priority: 'biasa',
  organizer: '',
  participants: null as number | null,
  color: '#2563eb',
  reminder: '',
  timezone: 'WITA',
  linkOnline: '',
  mapsLink: '',
  budget: '',
  showInSlider: false,
  showInPublic: true,
  checklist: [] as string[],
})

const subtitle = computed(() => {
  const date = form.startAt
    ? new Date(form.startAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
    : 'pilih tanggal'
  return `Lengkapi detail kegiatan dinas — ${date}`
})

// Lampiran adalah satu berkas tunggal; model unggah selalu array.
watch(attachments, (files) => {
  if (files.length > 1) attachments.value = files.slice(-1)
})

function resetForm() {
  editId.value = null
  error.value = ''
  attachments.value = []
  uploader.value?.reset()
}

function open(row?: any) {
  editId.value = row?.id || null
  form.title = row?.title || ''
  form.description = row?.description || ''
  form.location = row?.location || ''
  form.startAt = row?.startAt ? String(row.startAt).slice(0, 16) : ''
  form.endAt = row?.endAt ? String(row.endAt).slice(0, 16) : ''
  form.category = row?.category || ''
  form.status = row?.status || 'terjadwal'
  form.priority = row?.priority || 'biasa'
  form.organizer = row?.organizer || ''
  form.participants = row?.participants ?? null
  form.color = row?.color || '#2563eb'
  form.reminder = row?.reminder || ''
  form.timezone = row?.timezone || 'WITA'
  form.linkOnline = row?.linkOnline || ''
  form.mapsLink = row?.mapsLink || ''
  form.budget = row?.budget || ''
  form.showInSlider = !!row?.showInSlider
  form.showInPublic = row?.showInPublic != null ? !!row.showInPublic : true
  form.checklist = row?.checklist ? String(row.checklist).split(',').map((s: string) => s.trim()).filter(Boolean) : []
  attachments.value = row?.attachmentDriveId
    ? [{ id: row.attachmentDriveId, name: 'Lampiran terupload' }]
    : []
  error.value = ''
  modal.value?.open()
}

async function save() {
  if (!form.title.trim() || !form.startAt) {
    error.value = 'Judul dan tanggal mulai wajib diisi'
    return
  }
  saving.value = true
  error.value = ''
  try {
    const payload = {
      title: form.title.trim(),
      description: form.description.trim() || null,
      location: form.location.trim() || null,
      startAt: form.startAt,
      endAt: form.endAt || null,
      category: form.category || null,
      status: form.status,
      priority: form.priority,
      organizer: form.organizer.trim() || null,
      participants: form.participants,
      color: form.color,
      reminder: form.reminder || null,
      timezone: form.timezone,
      linkOnline: form.linkOnline.trim() || null,
      mapsLink: form.mapsLink.trim() || null,
      attachmentDriveId: attachments.value[0]?.id ?? null,
      budget: form.budget.trim() || null,
      showInSlider: form.showInSlider,
      showInPublic: form.showInPublic,
      checklist: form.checklist,
    }
    if (editId.value) {
      await $fetch(`/api/agenda/${editId.value}`, { method: 'PUT', body: payload })
    } else {
      await $fetch('/api/agenda', { method: 'POST', body: payload })
    }
    emit('saved')
    modal.value?.close()
  } catch (e: any) {
    error.value = e?.data?.statusMessage || e?.message || 'Gagal menyimpan agenda'
  } finally {
    saving.value = false
  }
}

defineExpose({ open })
</script>
