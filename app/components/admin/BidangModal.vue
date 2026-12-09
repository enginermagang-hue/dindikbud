<template>
  <AdminModal
    ref="modal"
    :title="editIndex !== null ? 'Edit Bidang' : 'Tambah Bidang'"
    size="lg"
    @close="resetForm"
  >
    <AdminFormGrid :columns="2">
      <AdminFormField label="Nama Bidang" required class="md:col-span-2">
        <AdminFormInput v-model="form.nama" placeholder="Nama bidang" />
      </AdminFormField>

      <AdminFormField label="Jumlah Staf">
        <AdminFormInput v-model.number="form.staf" type="number" placeholder="Jumlah staf" />
      </AdminFormField>

      <AdminFormField label="Label Pegawai">
        <AdminFormInput v-model="form.peg" placeholder="cth: 12 Pegawai" />
      </AdminFormField>

      <AdminFormField label="Email">
        <AdminFormInput v-model="form.email" type="email" placeholder="Email bidang" />
      </AdminFormField>

      <AdminFormField label="Kontak">
        <AdminFormInput v-model="form.kontak" placeholder="Telepon / email publik" />
      </AdminFormField>

      <AdminFormField label="Tugas Bidang" class="md:col-span-2">
        <AdminFormTextarea v-model="form.tugas" :rows="3" placeholder="Uraian tugas bidang" />
      </AdminFormField>

      <AdminFormField label="Deskripsi Singkat" class="md:col-span-2">
        <AdminFormTextarea v-model="form.deskripsi" :rows="2" placeholder="Deskripsi" />
      </AdminFormField>

      <AdminFormField label="Fungsi" hint="Satu baris satu fungsi." class="md:col-span-2">
        <AdminFormTextarea v-model="form.fungsiText" :rows="4" placeholder="Fungsi pertama&#10;Fungsi kedua" />
      </AdminFormField>

      <AdminFormField label="Seksi / Subbag" hint="Format: Nama | Deskripsi" class="md:col-span-2">
        <AdminFormTextarea v-model="form.seksiText" :rows="4" placeholder="Seksi Perencanaan | Menyusun rencana program&#10;Seksi Keuangan" />
      </AdminFormField>

      <AdminFormField label="Program Unggulan" hint="Pisahkan dengan koma." class="md:col-span-2">
        <AdminFormInput v-model="form.programText" placeholder="Program unggulan (pisah koma)" />
      </AdminFormField>
    </AdminFormGrid>

    <template #footer>
      <AdminFormActions :disabled="!form.nama.trim()" @save="save" @cancel="modal?.close()" />
    </template>
  </AdminModal>
</template>

<script setup lang="ts">
import { normalizeSeksi } from '~/utils/profil-data'

const emit = defineEmits<{ saved: [item: any] }>()

const modal = ref<{ open: (data?: unknown) => void, close: () => void } | null>(null)
const editIndex = ref<number | null>(null)

const form = reactive({
  nama: '',
  staf: 0,
  peg: '',
  email: '',
  kontak: '',
  tugas: '',
  deskripsi: '',
  fungsiText: '',
  seksiText: '',
  programText: '',
})

function resetForm() {
  editIndex.value = null
  form.nama = ''
  form.staf = 0
  form.peg = ''
  form.email = ''
  form.kontak = ''
  form.tugas = ''
  form.deskripsi = ''
  form.fungsiText = ''
  form.seksiText = ''
  form.programText = ''
}

function open(item?: any, index?: number) {
  editIndex.value = (index !== undefined && index !== null) ? index : null
  form.nama = item?.nama || ''
  form.staf = item?.staf || 0
  form.peg = item?.peg || ''
  form.email = item?.email || ''
  form.kontak = item?.kontak || item?.email || ''
  form.tugas = item?.tugas || item?.deskripsi || ''
  form.deskripsi = item?.deskripsi || ''
  form.fungsiText = Array.isArray(item?.fungsi) ? item.fungsi.join('\n') : String(item?.fungsi || '')
  form.seksiText = normalizeSeksi(item?.seksi)
    .map(seksi => seksi.deskripsi ? `${seksi.nama} | ${seksi.deskripsi}` : seksi.nama)
    .join('\n')
  form.programText = Array.isArray(item?.program) ? item.program.join(', ') : String(item?.program || '')
  modal.value?.open()
}

function save() {
  const fungsi = String(form.fungsiText)
    .split(/\r?\n/)
    .map(item => item.trim())
    .filter(Boolean)
  const seksi = String(form.seksiText)
    .split(/\r?\n/)
    .map((line) => {
      const [nama, ...rest] = line.split('|')
      return { nama: (nama || '').trim(), deskripsi: rest.join('|').trim() }
    })
    .filter(item => item.nama)
  const program = String(form.programText)
    .split(',')
    .map(item => item.trim())
    .filter(Boolean)

  const item = {
    nama: form.nama.trim(),
    staf: Number(form.staf) || 0,
    peg: form.peg.trim(),
    email: form.email.trim(),
    kontak: form.kontak.trim(),
    tugas: form.tugas.trim(),
    deskripsi: form.deskripsi.trim(),
    fungsi,
    seksi,
    program,
  }
  emit('saved', item)
  modal.value?.close()
}

defineExpose({ open })
</script>
