<template>
  <div>
    <div class="flex flex-wrap items-center justify-between gap-3 mb-6">
      <div>
        <h1 class="text-[22px] lg:text-[26px] font-bold tracking-tight leading-tight">Profil Dinas</h1>
        <p class="text-[12.5px] text-[var(--text-muted)] mt-0.5">Kelola konten halaman profil &amp; info dinas.</p>
      </div>
      <button type="button" class="h-9 px-4 rounded-xl bg-blue-600 text-white text-[13px] font-semibold flex items-center gap-1.5 hover:bg-blue-700 shadow-[0_4px_12px_-4px_rgba(37,99,235,0.5)]" :disabled="saving" @click="saveActive">
        {{ saving ? 'Menyimpan...' : 'Simpan' }}
      </button>
    </div>

    <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
      <div class="border-b border-[var(--border)]">
        <div class="flex flex-wrap gap-1 p-2">
          <button v-for="tab in tabs" :key="tab.key" type="button" @click="activeTab = tab.key"
            class="px-3.5 h-9 rounded-xl text-[13px] font-medium transition-colors"
            :class="activeTab === tab.key ? 'bg-blue-600 text-white shadow-sm' : 'text-[var(--text-muted)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]'">
            {{ tab.label }}
          </button>
        </div>
      </div>

      <div class="p-6">
        <template v-for="tab in tabs" :key="tab.key">
          <div v-if="tab.kind === 'editor' && activeTab === tab.key">
            <h3 class="font-semibold text-[14px] mb-3">{{ tab.label }}</h3>
            <AdminRichTextEditor v-model="editors[tab.key]" />
          </div>
        </template>

        <template v-if="activeTab === 'info'">
          <h3 class="font-semibold text-[14px] mb-4">Info Dinas</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div v-for="f in infoFields" :key="f.key">
              <label class="block text-[12.5px] font-medium mb-1.5">{{ f.label }}</label>
              <input v-model="info[f.key]" type="text" :placeholder="f.label" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" />
            </div>
          </div>
        </template>

        <p v-if="error" class="mt-3 text-sm text-red-600">{{ error }}</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'auth' })

const tabs = [
  { key: 'visi', label: 'Visi', kind: 'editor' },
  { key: 'misi', label: 'Misi', kind: 'editor' },
  { key: 'sejarah', label: 'Sejarah', kind: 'editor' },
  { key: 'struktur', label: 'Struktur Organisasi', kind: 'editor' },
  { key: 'tugas_fungsi', label: 'Tugas & Fungsi', kind: 'editor' },
  { key: 'info', label: 'Info Dinas', kind: 'info' },
]

const activeTab = ref('visi')
const editors = reactive<Record<string, string>>({
  visi: '', misi: '', sejarah: '', struktur: '', tugas_fungsi: '',
})
const infoFields = [
  { key: 'alamat', label: 'Alamat' },
  { key: 'telepon', label: 'Telepon' },
  { key: 'email', label: 'Email' },
  { key: 'nama_dinas', label: 'Nama Dinas' },
]
const info = reactive<Record<string, string>>({
  alamat: '', telepon: '', email: '', nama_dinas: '',
})

const saving = ref(false)
const error = ref('')

const { data: profilData, refresh } = await useFetch<any>('/api/profil')
watch(profilData, (v: any) => {
  if (!v) return
  for (const key of Object.keys(editors)) {
    if (v[key] != null) editors[key] = v[key]
  }
}, { immediate: true })

const { data: settingsData } = await useFetch<any>('/api/settings')
watch(settingsData, (v: any) => {
  if (!v) return
  for (const f of infoFields) {
    if (v[f.key] != null) info[f.key] = v[f.key]
  }
}, { immediate: true })

async function saveActive() {
  saving.value = true
  error.value = ''
  try {
    if (activeTab.value === 'info') {
      const payload: Record<string, string> = {}
      for (const f of infoFields) payload[f.key] = info[f.key] || ''
      await $fetch('/api/settings', { method: 'PUT', body: payload })
    } else {
      const key = activeTab.value
      await $fetch('/api/profil', { method: 'PUT', body: { [key]: editors[key] } })
    }
    await refresh()
  } catch (e: any) {
    error.value = e?.data?.statusMessage || 'Gagal menyimpan'
  } finally {
    saving.value = false
  }
}
</script>
