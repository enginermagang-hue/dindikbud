<template>
  <div>
    <div class="flex flex-wrap items-center justify-between gap-3 mb-6">
      <div>
        <h1 class="text-[22px] lg:text-[26px] font-bold tracking-tight leading-tight">Permohonan PPID</h1>
        <p class="text-[12.5px] text-[var(--text-muted)] mt-0.5">{{ filtered.length }} permohonan</p>
      </div>
      <div class="flex items-center gap-2">
        <select v-model="statusFilter" class="h-9 px-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
          <option value="">Semua Status</option>
          <option value="baru">Baru</option>
          <option value="diproses">Diproses</option>
          <option value="selesai">Selesai</option>
          <option value="ditolak">Ditolak</option>
        </select>
        <input v-model="search" type="text" placeholder="Cari permohonan..." class="h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 w-full sm:w-60" />
      </div>
    </div>

    <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
      <div class="overflow-x-auto max-w-full">
        <table class="min-w-[760px] w-full divide-y divide-[var(--border)]">
          <thead>
            <tr class="bg-[var(--surface-2)]/60">
              <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Tiket</th>
              <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Jenis</th>
              <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Pemohon</th>
              <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Status</th>
              <th class="px-4 py-3 text-left text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Tanggal</th>
              <th class="px-4 py-3 text-right text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[var(--border)]">
            <tr v-for="row in filtered" :key="row.id" class="hover:bg-[var(--surface-2)]/50 cursor-pointer" @click="modal?.open(row)">
              <td class="px-4 py-3.5 text-[12.5px] font-medium whitespace-nowrap">{{ row.ticketNo }}</td>
              <td class="px-4 py-3.5 text-[12.5px] capitalize">{{ jenisLabel(row.jenis) }}</td>
              <td class="px-4 py-3.5">
                <div class="text-[13px]">{{ row.name }}</div>
                <div class="text-[12px] text-[var(--text-muted)]">{{ row.email }}</div>
              </td>
              <td class="px-4 py-3.5">
                <span class="text-[11px] px-2 py-0.5 rounded-full border font-semibold" :class="statusClass(row.status)">{{ statusLabel(row.status) }}</span>
              </td>
              <td class="px-4 py-3.5 text-[12.5px] whitespace-nowrap text-[var(--text-muted)]">{{ formatDate(row.createdAt) }}</td>
              <td class="px-4 py-3.5" @click.stop>
                <div class="flex items-center justify-end gap-1">
                  <button type="button" @click="modal?.open(row)" class="inline-flex items-center justify-center w-8 h-8 rounded-xl border border-[var(--border)] hover:bg-[var(--surface-2)] bg-[var(--surface)] shadow-sm" aria-label="Detail">
                    <svg class="w-4 h-4 text-[var(--text-muted)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
                  </button>
                  <button type="button" @click="remove(row.id)" class="inline-flex items-center justify-center w-8 h-8 rounded-xl border border-[var(--border)] hover:bg-red-50 hover:text-red-600 bg-[var(--surface)] shadow-sm" aria-label="Hapus">
                    <svg class="w-4 h-4 text-[var(--text-muted)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="!filtered.length">
              <td colspan="6" class="px-4 py-8 text-center text-[var(--text-muted)] text-sm">{{ items.length ? 'Tidak ada hasil pencarian' : 'Belum ada permohonan' }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <AdminPpidPermohonanModal ref="modal" @saved="reload" />
    <ConfirmDeleteModal :open="confirmOpen" title="Hapus permohonan?" message="Permohonan ini akan dihapus permanen." confirm-text="Hapus" :loading="confirmLoading" @update:open="confirmOpen = $event" @confirm="onConfirmDelete" />
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'auth' })
const { data, refresh } = await useFetch<any[]>('/api/admin/ppid-permohonan')
const items = computed(() => data.value || [])
const modal = ref<any>(null)
async function reload() { await refresh() }

const search = ref('')
const statusFilter = ref('')

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase()
  return items.value.filter((r: any) => {
    if (statusFilter.value && r.status !== statusFilter.value) return false
    if (!q) return true
    return [r?.name, r?.email, r?.ticketNo, r?.rincian].some((v) => String(v ?? '').toLowerCase().includes(q))
  })
})

const confirmOpen = ref(false)
const confirmIds = ref<number[]>([])
const confirmLoading = ref(false)
function remove(id: number) { confirmIds.value = [id]; confirmOpen.value = true }
async function onConfirmDelete() {
  confirmLoading.value = true
  try {
    for (const id of confirmIds.value) await $fetch(`/api/admin/ppid-permohonan/${id}`, { method: 'DELETE' }).catch(() => {})
    confirmOpen.value = false
    confirmIds.value = []
    await refresh()
  } finally { confirmLoading.value = false }
}

function jenisLabel(j: string) {
  const m: Record<string, string> = { permohonan: 'Permohonan Info', pengaduan: 'Pengaduan', bantuan: 'Bantuan' }
  return m[j] || j
}
function statusLabel(s: string) {
  const m: Record<string, string> = { baru: 'Baru', diproses: 'Diproses', selesai: 'Selesai', ditolak: 'Ditolak' }
  return m[s] || s
}
function statusClass(s: string) {
  const m: Record<string, string> = {
    baru: 'bg-amber-50 text-amber-700 border-amber-200',
    diproses: 'bg-blue-50 text-blue-700 border-blue-200',
    selesai: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    ditolak: 'bg-red-50 text-red-700 border-red-200',
  }
  return m[s] || 'bg-gray-50 text-gray-700 border-gray-200'
}
function formatDate(input: any) {
  if (!input) return ''
  const d = new Date(input)
  if (Number.isNaN(d.getTime())) return input
  return d.toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}
</script>
