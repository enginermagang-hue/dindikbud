<template>
  <AdminModal
    ref="modal"
    title="Konten PPID"
    size="lg"
    body-class="space-y-5"
    @close="resetForm"
  >
    <AdminFormField label="Tentang PPID">
      <AdminFormTextarea v-model="tentang" :rows="5" placeholder="Penjelasan singkat tentang PPID..." />
    </AdminFormField>

    <AdminFormGrid :columns="2">
      <AdminFormField label="Alamat">
        <AdminFormInput v-model="kontak.alamat" />
      </AdminFormField>

      <AdminFormField label="Email">
        <AdminFormInput v-model="kontak.email" type="email" />
      </AdminFormField>

      <AdminFormField label="Telepon">
        <AdminFormInput v-model="kontak.telepon" />
      </AdminFormField>

      <AdminFormField label="Jam Layanan">
        <AdminFormInput v-model="kontak.jamLayanan" placeholder="Senin-Jumat: 08.00 - 15.00 WITA" />
      </AdminFormField>
    </AdminFormGrid>

    <template #footer>
      <AdminFormActions :saving="saving" :error="error" @save="save" @cancel="modal?.close()" />
    </template>
  </AdminModal>
</template>

<script setup lang="ts">
const emit = defineEmits<{ saved: [] }>()

const modal = ref<{ open: (data?: unknown) => void, close: () => void } | null>(null)

const tentang = ref('')
const kontak = reactive({ alamat: '', email: '', telepon: '', jamLayanan: '' })
const error = ref('')
const saving = ref(false)

function parseJson(v: any) {
  if (!v) return null
  if (typeof v === 'object') return v
  try { return JSON.parse(v) } catch { return null }
}

function resetForm() {
  error.value = ''
}

function open(profilData: Record<string, any> = {}) {
  tentang.value = profilData.ppid_tentang || ''
  const k = parseJson(profilData.ppid_kontak) || {}
  kontak.alamat = k.alamat || ''
  kontak.email = k.email || ''
  kontak.telepon = k.telepon || ''
  kontak.jamLayanan = k.jamLayanan || ''
  error.value = ''
  modal.value?.open()
}

async function save() {
  saving.value = true
  error.value = ''
  try {
    await $fetch('/api/profil', {
      method: 'PUT',
      body: {
        ppid_tentang: tentang.value,
        ppid_kontak: JSON.stringify(kontak),
      },
    })
    emit('saved')
    modal.value?.close()
  } catch (e: any) {
    error.value = e?.data?.statusMessage || e?.message || 'Gagal menyimpan'
  } finally {
    saving.value = false
  }
}

defineExpose({ open })
</script>
