<template>
  <div class="space-y-6">
    <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
      <div>
        <h1 class="text-[22px] lg:text-[26px] font-bold tracking-tight">Profil Saya</h1>
        <p class="mt-1 text-[13.5px] text-slate-500">Kelola informasi pribadi, keamanan, dan preferensi akun admin.</p>
      </div>
      <div class="flex items-center gap-2">
        <button type="button" @click="editing = !editing" class="h-9 px-4 rounded-xl border border-slate-200 bg-white text-[13px] font-semibold hover:bg-slate-50 transition">{{ editing ? 'Batal Edit' : 'Edit Profil' }}</button>
        <button type="button" @click="saveProfile" :disabled="saving" class="h-9 px-4 rounded-xl bg-blue-600 text-white text-[13px] font-semibold shadow hover:bg-blue-700 transition disabled:opacity-50">Simpan</button>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-6">
      <div class="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] p-6 text-center">
        <div class="w-24 h-24 rounded-full bg-gradient-to-br from-[#0F4C75] to-[#2563EB] flex items-center justify-center text-white font-extrabold text-3xl mx-auto overflow-hidden">
          <span>{{ initials(me?.name || 'U') }}</span>
        </div>
        <div class="mt-4 font-bold text-[18px]">{{ me?.name || 'User' }}</div>
        <div class="text-[12px] text-slate-500">{{ me?.role || 'admin' }}</div>
        <div class="mt-3 text-[12px] text-slate-500">{{ me?.email }}</div>
        <div class="mt-4 grid grid-cols-3 gap-2 text-[11px]">
          <div><div class="font-bold">{{ me?.bidang || '-' }}</div><div class="text-slate-400">Bidang</div></div>
        </div>
        <div class="mt-6 space-y-2">
          <button type="button" @click="tab='Profil'" class="w-full h-10 rounded-xl bg-blue-600 text-white text-[13px] font-semibold">Edit Profil Lengkap</button>
          <button type="button" @click="tab='Keamanan'" class="w-full h-10 rounded-xl border border-slate-200 bg-white text-[13px] font-semibold">Ganti Password</button>
        </div>
      </div>

      <div class="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] p-6">
        <div class="flex gap-2 mb-4 flex-wrap">
          <button v-for="t in tabs" :key="t" type="button" @click="tab=t" :class="tab===t?'bg-blue-600 text-white':'bg-slate-50 text-slate-600'" class="h-9 px-4 rounded-full text-[12.5px] font-semibold">{{ t }}</button>
        </div>

        <div v-if="tab==='Profil'">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="text-[12px] font-semibold text-slate-500">Nama</label>
              <input v-model="form.name" :disabled="!editing" class="mt-1 w-full h-10 px-3 rounded-xl border border-slate-200 text-[13px] outline-none focus:border-blue-400 disabled:opacity-60" />
            </div>
            <div>
              <label class="text-[12px] font-semibold text-slate-500">No HP</label>
              <input v-model="form.hp" :disabled="!editing" class="mt-1 w-full h-10 px-3 rounded-xl border border-slate-200 text-[13px] outline-none focus:border-blue-400 disabled:opacity-60" />
            </div>
            <div class="sm:col-span-2">
              <label class="text-[12px] font-semibold text-slate-500">Bidang</label>
              <input v-model="form.bidang" :disabled="!editing" class="mt-1 w-full h-10 px-3 rounded-xl border border-slate-200 text-[13px] outline-none focus:border-blue-400 disabled:opacity-60" />
            </div>
          </div>
          <button type="button" @click="saveProfile" :disabled="saving" class="mt-4 h-10 px-5 rounded-xl bg-blue-600 text-white text-[13px] font-semibold disabled:opacity-50">Simpan Perubahan</button>
        </div>

        <div v-else-if="tab==='Keamanan'">
          <div class="space-y-3 max-w-md">
            <div>
              <label class="text-[12px] font-semibold text-slate-500">Password Lama</label>
              <input v-model="pw.old" type="password" class="mt-1 w-full h-10 px-3 rounded-xl border border-slate-200 text-[13px] outline-none focus:border-blue-400" />
            </div>
            <div>
              <label class="text-[12px] font-semibold text-slate-500">Password Baru</label>
              <input v-model="pw.neu" type="password" class="mt-1 w-full h-10 px-3 rounded-xl border border-slate-200 text-[13px] outline-none focus:border-blue-400" />
            </div>
            <div>
              <label class="text-[12px] font-semibold text-slate-500">Konfirmasi</label>
              <input v-model="pw.conf" type="password" class="mt-1 w-full h-10 px-3 rounded-xl border border-slate-200 text-[13px] outline-none focus:border-blue-400" />
            </div>
            <button type="button" @click="changePassword" class="h-10 px-5 rounded-xl bg-blue-600 text-white text-[13px] font-semibold">Ganti Password</button>
          </div>
        </div>

        <div v-else>
          <p class="text-[13px] text-slate-500">Fitur {{ tab }} akan segera tersedia.</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'auth' })
const { data: meData } = await useFetch('/api/auth/me')
const me = computed(() => (meData.value as any)?.user)
const saving = ref(false)
const editing = ref(false)
const tab = ref('Profil')
const tabs = ['Profil', 'Keamanan', 'Aktivitas', 'Preferensi', 'Notifikasi']
const form = reactive({ name: '', hp: '', bidang: '' })
const pw = reactive({ old: '', neu: '', conf: '' })

watch(me, (v: any) => {
  if (v) {
    form.name = v.name || ''
    form.hp = v.hp || ''
    form.bidang = v.bidang || ''
  }
}, { immediate: true })

function initials(n: string) { return (n || '?').split(' ').map(p => p[0]).slice(0, 2).join('').toUpperCase() }

async function saveProfile() {
  saving.value = true
  try {
    await $fetch(`/api/admin/users/${me.value.id}`, { method: 'PUT', body: { name: form.name, hp: form.hp, bidang: form.bidang } })
    await refreshNuxtData()
    editing.value = false
  } catch (e: any) { alert(e?.data?.statusMessage || 'Gagal') }
  finally { saving.value = false }
}
async function changePassword() {
  if (!pw.neu || pw.neu !== pw.conf) { alert('Konfirmasi password tidak sama'); return }
  try {
    await $fetch(`/api/admin/users/${me.value.id}`, { method: 'PUT', body: { password: pw.neu } })
    pw.old = ''; pw.neu = ''; pw.conf = ''
    alert('Password berhasil diganti')
  } catch (e: any) { alert(e?.data?.statusMessage || 'Gagal') }
}
</script>