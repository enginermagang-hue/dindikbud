<template>
  <AdminModal
    ref="modal"
    :title="`Detail Pengaduan ${form.ticketNo}`"
    size="lg"
    body-class="space-y-4"
    @close="resetForm"
  >
    <div class="flex items-center gap-2">
      <span class="rounded-full border px-2 py-0.5 text-[11px] font-semibold" :class="statusClass(form.status)">{{ statusLabel(form.status) }}</span>
      <span class="text-[12px] text-[var(--text-muted)]">{{ formatDate(form.createdAt) }}</span>
    </div>

    <AdminFormGrid :columns="2">
      <AdminFormField label="Subjek">
        <p class="text-[13.5px] font-medium text-[var(--text)]">{{ form.subject }}</p>
      </AdminFormField>

      <AdminFormField label="Pelapor">
        <p class="text-[13.5px] text-[var(--text)]">{{ form.name }}</p>
      </AdminFormField>

      <AdminFormField label="Email">
        <p class="text-[13.5px] text-[var(--text)]">{{ form.email }}</p>
      </AdminFormField>

      <AdminFormField label="Telepon">
        <p class="text-[13.5px] text-[var(--text)]">{{ form.phone || '—' }}</p>
      </AdminFormField>
    </AdminFormGrid>

    <AdminFormField label="Pesan">
      <div class="rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-3 text-[13.5px] leading-relaxed whitespace-pre-wrap text-[var(--text)]">{{ form.message }}</div>
    </AdminFormField>

    <div class="space-y-4 border-t border-[var(--border)] pt-4">
      <AdminFormField label="Status" required>
        <AdminFormSelect v-model="form.status">
          <option value="baru">Baru</option>
          <option value="diproses">Diproses</option>
          <option value="selesai">Selesai</option>
          <option value="ditolak">Ditolak</option>
        </AdminFormSelect>
      </AdminFormField>

      <AdminFormField label="Response / Tanggapan">
        <AdminFormTextarea v-model="form.response" :rows="4" placeholder="Tulis tanggapan ke pelapor..." />
      </AdminFormField>
    </div>

    <template #footer>
      <AdminFormActions :saving="saving" :error="error" @save="save" @cancel="modal?.close()" />
    </template>
  </AdminModal>
</template>

<script setup lang="ts">
const emit = defineEmits<{ saved: [] }>()

const modal = ref<{ open: (data?: unknown) => void, close: () => void } | null>(null)

const form = reactive({ id: 0, ticketNo: '', name: '', email: '', phone: '', subject: '', message: '', status: 'baru', response: '', createdAt: '' })
const error = ref('')
const saving = ref(false)

function resetForm() {
  error.value = ''
}

function open(row?: any) {
  form.id = row?.id || 0
  form.ticketNo = row?.ticketNo || ''
  form.name = row?.name || ''
  form.email = row?.email || ''
  form.phone = row?.phone || ''
  form.subject = row?.subject || ''
  form.message = row?.message || ''
  form.status = row?.status || 'baru'
  form.response = row?.response || ''
  form.createdAt = row?.createdAt || ''
  error.value = ''
  modal.value?.open()
}

async function save() {
  if (!form.id) return
  saving.value = true
  error.value = ''
  try {
    await $fetch(`/api/pengaduan/${form.id}`, {
      method: 'PUT',
      body: { status: form.status, response: form.response },
    })
    emit('saved')
    modal.value?.close()
  } catch (e: any) {
    error.value = e?.data?.statusMessage || e?.message || 'Gagal menyimpan'
  } finally {
    saving.value = false
  }
}

function statusLabel(s: string) {
  const m: Record<string, string> = { baru: 'Baru', diproses: 'Diproses', selesai: 'Selesai', ditolak: 'Ditolak' }
  return m[s] || s
}

function statusClass(s: string) {
  const m: Record<string, string> = {
    baru: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20',
    diproses: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20',
    selesai: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20',
    ditolak: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20',
  }
  return m[s] || 'bg-[var(--surface-2)] text-[var(--text)] border-[var(--border)]'
}

function formatDate(input: any) {
  if (!input) return ''
  const d = new Date(input)
  if (Number.isNaN(d.getTime())) return input
  return d.toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

defineExpose({ open })
</script>
