<template>
  <div>
    <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
      <div>
        <h1 class="text-[22px] lg:text-[26px] font-bold tracking-tight text-slate-900 dark:text-white">Kelola Pengguna</h1>
        <p class="mt-1 text-[13.5px] text-slate-500">Buat akun, atur role & status, reset password.</p>
      </div>
      <button type="button" @click="openAdd" class="h-10 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-[13.5px] font-semibold inline-flex items-center gap-2">
        + Tambah Pengguna
      </button>
    </div>

    <p v-if="error" class="mb-4 text-sm text-red-600">{{ error }}</p>

    <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
      <div class="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] p-4">
        <div class="text-2xl font-extrabold">{{ stats.total }}</div>
        <div class="text-[12px] text-slate-500">Total User</div>
      </div>
      <div class="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] p-4">
        <div class="text-2xl font-extrabold text-emerald-600">{{ stats.aktif }}</div>
        <div class="text-[12px] text-slate-500">Aktif</div>
      </div>
      <div class="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] p-4">
        <div class="text-2xl font-extrabold">{{ stats.nonaktif }}</div>
        <div class="text-[12px] text-slate-500">Nonaktif</div>
      </div>
      <div class="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] p-4">
        <div class="text-2xl font-extrabold text-amber-600">{{ stats.pending }}</div>
        <div class="text-[12px] text-slate-500">Pending</div>
      </div>
    </div>

    <div class="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] shadow-sm p-4 mb-4">
      <div class="flex flex-col xl:flex-row gap-3">
        <input v-model="q" placeholder="Cari nama, email, NIP..." class="flex-1 h-10 px-3 rounded-xl border border-slate-200 text-[13px] outline-none focus:border-blue-400" />
        <select v-model="roleFilter" class="h-10 px-3 rounded-xl border border-slate-200 text-[13px]">
          <option value="">Semua Role</option>
          <option v-for="r in roles" :key="r" :value="r">{{ r }}</option>
        </select>
        <select v-model="statusFilter" class="h-10 px-3 rounded-xl border border-slate-200 text-[13px]">
          <option value="">Semua Status</option>
          <option v-for="s in statuses" :key="s" :value="s">{{ s }}</option>
        </select>
        <select v-model="bidangFilter" class="h-10 px-3 rounded-xl border border-slate-200 text-[13px]">
          <option value="">Semua Bidang</option>
          <option v-for="b in bidangs" :key="b" :value="b">{{ b }}</option>
        </select>
        <div class="flex items-center bg-slate-50 border border-slate-200 rounded-xl p-1">
          <button type="button" @click="view='table'" :class="view==='table'?'bg-white shadow text-blue-600':'text-slate-400'" class="h-8 w-8 rounded-lg flex items-center justify-center">≡</button>
          <button type="button" @click="view='grid'" :class="view==='grid'?'bg-white shadow text-blue-600':'text-slate-400'" class="h-8 w-8 rounded-lg flex items-center justify-center">▦</button>
        </div>
      </div>
      <div class="mt-3 flex flex-wrap gap-2">
        <button v-for="r in ['Semua',...roles]" :key="r" type="button" @click="quickRole=r" :class="quickRole===r?'bg-blue-600 text-white':'bg-slate-50 text-slate-600'" class="h-7 px-3 rounded-full text-[12px] font-semibold border border-slate-200">{{ r }}</button>
      </div>
    </div>

    <div v-if="view==='table'" class="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] shadow-sm overflow-hidden">
      <div class="overflow-x-auto">
        <table class="min-w-[900px] w-full divide-y divide-slate-100 dark:divide-[var(--border)]">
          <thead>
            <tr class="bg-[#F8FAFC] dark:bg-[var(--surface-2)]/60 text-[11px] font-semibold tracking-widest text-slate-500 uppercase">
              <th class="text-left px-5 py-3">User</th>
              <th class="text-left px-5 py-3">Role</th>
              <th class="text-left px-5 py-3">Bidang</th>
              <th class="text-left px-5 py-3">Status</th>
              <th class="text-left px-5 py-3">Dibuat</th>
              <th class="text-right px-5 py-3">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 dark:divide-[var(--border)]">
            <tr v-for="u in filtered" :key="u.id" class="text-[13.5px] hover:bg-slate-50/70">
              <td class="px-5 py-3">
                <div class="font-medium text-slate-900 dark:text-white">{{ u.name }}</div>
                <div class="text-[11px] text-slate-500">{{ u.email }}</div>
              </td>
              <td class="px-5 py-3">
                <span class="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold" :class="roleClass(u.role)">{{ u.role }}</span>
              </td>
              <td class="px-5 py-3 text-slate-500">{{ u.bidang || '—' }}</td>
              <td class="px-5 py-3">
                <span class="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold" :class="statusClass(u.status)">{{ u.status || 'Aktif' }}</span>
              </td>
              <td class="px-5 py-3 text-slate-500 text-[12px]">{{ formatDate(u.createdAt) }}</td>
              <td class="px-5 py-3 text-right whitespace-nowrap">
                <button type="button" @click="openEdit(u)" class="h-8 px-3 rounded-lg border border-slate-200 text-[12px] font-medium hover:bg-slate-50 mr-2">Ubah</button>
                <button type="button" @click="askDelete(u)" class="h-8 px-3 rounded-lg border border-red-200 text-red-600 text-[12px] font-medium hover:bg-red-50">Hapus</button>
              </td>
            </tr>
            <tr v-if="!filtered.length">
              <td colspan="6" class="px-5 py-10 text-center text-slate-400 text-[13px]">Tidak ada pengguna.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div v-else class="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-4">
      <div v-for="u in filtered" :key="u.id" class="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] p-5 shadow-sm hover:shadow-lg transition">
        <div class="flex items-start justify-between gap-3">
          <div class="flex items-center gap-3">
            <div class="w-12 h-12 rounded-full bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center text-white font-extrabold">{{ initials(u.name) }}</div>
            <div>
              <div class="font-bold text-[15px] leading-tight">{{ u.name }}</div>
              <div class="text-[12px] text-slate-500">{{ u.jabatan || u.role }}</div>
            </div>
          </div>
          <span class="text-[10px] font-bold px-2 py-1 rounded-full border" :class="roleClass(u.role)">{{ u.role }}</span>
        </div>
        <div class="mt-3 text-[12px] text-slate-500 truncate">{{ u.email }}</div>
        <div class="mt-1 text-[11px] text-slate-400">NIP {{ u.id }} • {{ u.bidang || '—' }}</div>
        <div class="mt-3 flex items-center justify-between">
          <span class="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold" :class="statusClass(u.status)">{{ u.status || 'Aktif' }}</span>
          <div class="flex gap-2">
            <button type="button" @click="openEdit(u)" class="h-8 px-3 rounded-xl border border-slate-200 text-[12px] font-medium hover:bg-slate-50">Ubah</button>
            <button type="button" @click="askDelete(u)" class="h-8 px-3 rounded-xl border border-red-200 text-red-600 text-[12px] font-medium hover:bg-red-50">Hapus</button>
          </div>
        </div>
      </div>
      <div v-if="!filtered.length" class="col-span-full text-center text-slate-400 text-[13px] py-10">Tidak ada pengguna.</div>
    </div>

    <div v-if="modal.open" class="fixed inset-0 z-[80] flex items-center justify-center p-4">
      <div class="absolute inset-0 bg-black/50" @click="closeModal"></div>
      <div class="relative w-full max-w-lg bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] shadow-xl p-6 space-y-4 max-h-[90vh] overflow-y-auto">
        <h3 class="text-[16px] font-bold">{{ modal.editing ? 'Ubah Pengguna' : 'Tambah Pengguna' }}</h3>
        <div class="space-y-3">
          <div>
            <label class="text-[12px] font-semibold text-slate-500">Nama</label>
            <input v-model="form.name" type="text" class="mt-1 w-full h-10 px-3 rounded-lg border border-slate-200 text-[13px] outline-none focus:border-blue-400" />
          </div>
          <div v-if="!modal.editing">
            <label class="text-[12px] font-semibold text-slate-500">Email</label>
            <input v-model="form.email" type="email" class="mt-1 w-full h-10 px-3 rounded-lg border border-slate-200 text-[13px] outline-none focus:border-blue-400" />
          </div>
          <div>
            <label class="text-[12px] font-semibold text-slate-500">Password {{ modal.editing ? '(kosongkan bila tidak diubah)' : '' }}</label>
            <input v-model="form.password" type="password" class="mt-1 w-full h-10 px-3 rounded-lg border border-slate-200 text-[13px] outline-none focus:border-blue-400" />
          </div>
          <div>
            <label class="text-[12px] font-semibold text-slate-500">Role</label>
            <select v-model="form.role" class="mt-1 w-full h-10 px-3 rounded-lg border border-slate-200 text-[13px] outline-none focus:border-blue-400">
              <option value="penulis">Penulis (petugas bidang)</option>
              <option value="editor">Editor</option>
              <option value="admin">Admin</option>
              <option v-if="me?.role === 'superadmin'" value="superadmin">Superadmin</option>
            </select>
          </div>
          <div v-if="form.role === 'penulis'">
            <label class="text-[12px] font-semibold text-slate-500">Bidang *</label>
            <input v-model="form.bidang" type="text" placeholder="mis. Bidang PAUD" class="mt-1 w-full h-10 px-3 rounded-lg border border-slate-200 text-[13px] outline-none focus:border-blue-400" />
          </div>
          <div>
            <label class="text-[12px] font-semibold text-slate-500">Status</label>
            <select v-model="form.status" class="mt-1 w-full h-10 px-3 rounded-lg border border-slate-200 text-[13px] outline-none focus:border-blue-400">
              <option v-for="s in statuses" :key="s" :value="s">{{ s }}</option>
            </select>
          </div>
          <div>
            <label class="text-[12px] font-semibold text-slate-500">No HP</label>
            <input v-model="form.hp" type="text" class="mt-1 w-full h-10 px-3 rounded-lg border border-slate-200 text-[13px] outline-none focus:border-blue-400" />
          </div>
          <div>
            <label class="text-[12px] font-semibold text-slate-500">Jabatan</label>
            <input v-model="form.jabatan" type="text" class="mt-1 w-full h-10 px-3 rounded-lg border border-slate-200 text-[13px] outline-none focus:border-blue-400" />
          </div>
        </div>
        <p v-if="modal.error" class="text-[12.5px] text-red-600">{{ modal.error }}</p>
        <div class="flex justify-end gap-2">
          <button type="button" @click="closeModal" class="h-10 px-5 rounded-xl border border-slate-200 text-[13px] font-semibold">Batal</button>
          <button type="button" @click="save" :disabled="saving" class="h-10 px-6 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-[13px] font-semibold disabled:opacity-50">
            {{ saving ? 'Menyimpan...' : 'Simpan' }}
          </button>
        </div>
      </div>
    </div>

    <ConfirmDeleteModal :open="confirmOpen" title="Hapus pengguna?" :message="confirmMessage" confirm-text="Hapus" :loading="confirmLoading" @update:open="confirmOpen = $event" @confirm="onConfirmDelete" />
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'auth' })
const { data: meData } = await useFetch('/api/auth/me')
const me = computed(() => (meData.value as any)?.user)
const { data, refresh } = await useFetch<any[]>('/api/admin/users')
const users = computed(() => data.value || [])
const error = ref('')

const roles = ['superadmin', 'admin', 'editor', 'penulis']
const statuses = ['Aktif', 'Nonaktif', 'Pending', 'Diblokir']

const q = ref('')
const roleFilter = ref('')
const statusFilter = ref('')
const bidangFilter = ref('')
const quickRole = ref('Semua')
const view = ref('table')

const bidangs = computed(() => [...new Set(users.value.map((u: any) => u.bidang).filter(Boolean))])

const filtered = computed(() => users.value.filter((u: any) => {
  const t = q.value.toLowerCase()
  const matchQ = !t || (u.name || '').toLowerCase().includes(t) || (u.email || '').toLowerCase().includes(t) || String(u.id).includes(t)
  const matchRole = !roleFilter.value || u.role === roleFilter.value
  const matchStatus = !statusFilter.value || (u.status || 'Aktif') === statusFilter.value
  const matchBidang = !bidangFilter.value || u.bidang === bidangFilter.value
  const matchQuick = quickRole.value === 'Semua' || u.role === quickRole.value
  return matchQ && matchRole && matchStatus && matchBidang && matchQuick
}))

const stats = computed(() => ({
  total: users.value.length,
  aktif: users.value.filter((u: any) => (u.status || 'Aktif') === 'Aktif').length,
  nonaktif: users.value.filter((u: any) => (u.status || '') === 'Nonaktif').length,
  pending: users.value.filter((u: any) => (u.status || '') === 'Pending').length,
}))

const modal = reactive({ open: false, editing: null as any, error: '' })
const form = reactive({ name: '', email: '', password: '', role: 'penulis', bidang: '', status: 'Aktif', hp: '', jabatan: '' })
const saving = ref(false)

const confirmOpen = ref(false)
const confirmLoading = ref(false)
const confirmTarget = ref<any>(null)
const confirmMessage = computed(() => `Hapus akun ${confirmTarget.value?.name} (${confirmTarget.value?.email})?`)

function roleClass(role: string) {
  if (role === 'superadmin') return 'bg-purple-100 text-purple-700'
  if (role === 'admin') return 'bg-blue-100 text-blue-700'
  if (role === 'editor') return 'bg-amber-100 text-amber-700'
  if (role === 'penulis') return 'bg-slate-100 text-slate-600'
  return 'bg-slate-100 text-slate-600'
}
function statusClass(status: string) {
  if (status === 'Aktif') return 'bg-emerald-50 text-emerald-700 border border-emerald-200'
  if (status === 'Nonaktif') return 'bg-slate-100 text-slate-600 border border-slate-200'
  if (status === 'Pending') return 'bg-amber-50 text-amber-700 border border-amber-200'
  if (status === 'Diblokir') return 'bg-red-50 text-red-700 border border-red-200'
  return 'bg-slate-100 text-slate-600'
}
function initials(name: string) {
  return (name || '?').split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase()
}
function formatDate(d: string) {
  if (!d) return '—'
  try { return new Date(d).toLocaleDateString('id-ID') } catch { return d }
}

function openAdd() {
  modal.open = true
  modal.editing = null
  modal.error = ''
  form.name = ''
  form.email = ''
  form.password = ''
  form.role = 'penulis'
  form.bidang = ''
  form.status = 'Aktif'
  form.hp = ''
  form.jabatan = ''
}
function openEdit(u: any) {
  modal.open = true
  modal.editing = u
  modal.error = ''
  form.name = u.name
  form.email = u.email
  form.password = ''
  form.role = u.role
  form.bidang = u.bidang || ''
  form.status = u.status || 'Aktif'
  form.hp = u.hp || ''
  form.jabatan = u.jabatan || ''
}
function closeModal() {
  modal.open = false
  modal.editing = null
}

async function save() {
  saving.value = true
  modal.error = ''
  try {
    if (modal.editing) {
      await $fetch(`/api/admin/users/${modal.editing.id}`, {
        method: 'PUT',
        body: { name: form.name, role: form.role, bidang: form.bidang, status: form.status, hp: form.hp, jabatan: form.jabatan, ...(form.password ? { password: form.password } : {}) },
      })
    } else {
      await $fetch('/api/admin/users', {
        method: 'POST',
        body: { name: form.name, email: form.email, password: form.password, role: form.role, bidang: form.bidang, status: form.status, hp: form.hp, jabatan: form.jabatan },
      })
    }
    closeModal()
    await refresh()
  } catch (e: any) {
    modal.error = e?.data?.statusMessage || 'Gagal menyimpan'
  } finally {
    saving.value = false
  }
}

function askDelete(u: any) {
  confirmTarget.value = u
  confirmOpen.value = true
}
async function onConfirmDelete() {
  confirmLoading.value = true
  try {
    await $fetch(`/api/admin/users/${confirmTarget.value.id}`, { method: 'DELETE' })
    confirmOpen.value = false
    await refresh()
  } catch (e: any) {
    error.value = e?.data?.statusMessage || 'Gagal menghapus'
    confirmOpen.value = false
  } finally {
    confirmLoading.value = false
  }
}
</script>