<template>
  <AdminModal
    ref="modal"
    title="Detail Permohonan"
    :subtitle="form.ticketNo"
    size="md"
    body-class="space-y-4"
    @close="resetForm"
  >
    <div class="flex flex-wrap items-center gap-2">
      <span class="rounded-full border px-2 py-0.5 text-[11px] font-semibold" :class="statusClass(form.status)">{{ statusLabel(form.status) }}</span>
      <span class="text-[12px] text-[var(--text-muted)]">{{ formatDate(form.createdAt) }}</span>
      <span class="rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-2 py-0.5 text-[11px] font-semibold capitalize text-[var(--text-secondary)]">{{ form.jenis }}</span>
    </div>

    <AdminFormGrid :columns="2">
      <div>
        <span :class="detailLabelClass">Pemohon</span>
        <p class="text-[13.5px] font-medium text-[var(--text)]">{{ form.name }}</p>
      </div>
      <div>
        <span :class="detailLabelClass">Email</span>
        <p class="text-[13.5px] text-[var(--text)]">{{ form.email }}</p>
      </div>
      <div>
        <span :class="detailLabelClass">Telepon</span>
        <p class="text-[13.5px] text-[var(--text)]">{{ form.phone || '—' }}</p>
      </div>
      <div>
        <span :class="detailLabelClass">Identitas</span>
        <p class="text-[13.5px] text-[var(--text)]">{{ form.identityNo || '—' }}</p>
      </div>
      <div class="sm:col-span-2">
        <span :class="detailLabelClass">Alamat</span>
        <p class="text-[13.5px] text-[var(--text)]">{{ form.alamat || '—' }}</p>
      </div>
    </AdminFormGrid>

    <div>
      <span :class="detailLabelClass">Rincian Permohonan</span>
      <div class="rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-3 text-[13.5px] leading-relaxed whitespace-pre-wrap text-[var(--text)]">{{ form.rincian }}</div>
    </div>

    <AdminFormGrid v-if="form.tujuan || form.caraPeroleh" :columns="2">
      <div>
        <span :class="detailLabelClass">Tujuan</span>
        <p class="text-[13.5px] text-[var(--text)]">{{ form.tujuan || '—' }}</p>
      </div>
      <div>
        <span :class="detailLabelClass">Cara Peroleh</span>
        <p class="text-[13.5px] text-[var(--text)]">{{ form.caraPeroleh || '—' }}</p>
      </div>
    </AdminFormGrid>

    <div class="space-y-4 border-t border-[var(--border)] pt-4">
      <AdminFormField label="Status" required>
        <AdminFormSelect v-model="form.status">
          <option value="baru">Baru</option>
          <option value="diproses">Diproses</option>
          <option value="selesai">Selesai</option>
          <option value="ditolak">Ditolak</option>
        </AdminFormSelect>
      </AdminFormField>

      <AdminFormField label="Catatan / Tanggapan">
        <AdminFormTextarea v-model="form.note" :rows="4" placeholder="Tulis tanggapan..." />
      </AdminFormField>
    </div>

    <template #footer>
      <AdminFormActions
        :saving="saving"
        :error="error"
        @save="save"
        @cancel="modal?.close()"
      />
    </template>
  </AdminModal>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const emit = defineEmits<{ saved: [] }>()

const modal = ref<{ open: (data?: unknown) => void, close: () => void } | null>(null)

const form = reactive<any>({
  id: 0, ticketNo: '', jenis: '', name: '', email: '', phone: '', identityNo: '', alamat: '',
  rincian: '', tujuan: '', caraPeroleh: '', status: 'baru', note: '', createdAt: '',
})
const error = ref('')
const saving = ref(false)

const detailLabelClass = 'mb-1 block text-[11px] font-semibold tracking-widest uppercase text-[var(--text-muted)]'

function resetForm() {
  error.value = ''
}

function open(row?: any) {
  form.id = row?.id || 0
  form.ticketNo = row?.ticketNo || ''
  form.jenis = row?.jenis || ''
  form.name = row?.name || ''
  form.email = row?.email || ''
  form.phone = row?.phone || ''
  form.identityNo = row?.identityNo || ''
  form.alamat = row?.alamat || ''
  form.rincian = row?.rincian || ''
  form.tujuan = row?.tujuan || ''
  form.caraPeroleh = row?.caraPeroleh || ''
  form.status = row?.status || 'baru'
  form.note = row?.note || ''
  form.createdAt = row?.createdAt || ''
  error.value = ''
  modal.value?.open()
}

async function save() {
  if (!form.id) return
  saving.value = true
  error.value = ''
  try {
    await $fetch(`/api/admin/ppid-permohonan/${form.id}`, {
      method: 'PUT',
      body: { status: form.status, note: form.note },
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
  return m[s] || 'bg-[var(--surface-2)] text-[var(--text-secondary)] border-[var(--border)]'
}
function formatDate(input: any) {
  if (!input) return ''
  const d = new Date(input)
  if (Number.isNaN(d.getTime())) return input
  return d.toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

defineExpose({ open })
</script>
