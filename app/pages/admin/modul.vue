<template>
  <div>
    <AdminPageHeader
      title="Modul Publik"
      description="Aktifkan atau nonaktifkan modul di website publik. Data tidak dihapus — saat modul diaktifkan lagi, semua konten tampil seperti semula."
    >
      <template #actions>
        <AdminFormButton :loading="saving" @click="save">
          <template #icon>
            <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2Z" /><path d="M17 21v-8H7v8M7 3v5h8" /></svg>
          </template>
          Simpan Perubahan
        </AdminFormButton>
      </template>
    </AdminPageHeader>

    <div v-if="error" class="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300">
      {{ error }}
    </div>

    <AdminFormSection
      title="Modul Website Publik"
      description="Modul yang dinonaktifkan hilang dari menu, footer, beranda, dan halaman peta situs. URL-nya juga tidak bisa dibuka (404) dan tidak masuk sitemap.xml."
    >
      <div v-if="loading" class="py-6 text-center text-[13px] text-[var(--text-muted)]">
        Memuat status modul...
      </div>

      <div v-else class="space-y-3">
        <AdminFormToggle
          v-for="mod in modules"
          :key="mod.key"
          v-model="draft[mod.key]"
          :label="mod.label"
          :description="mod.description"
          :tone="draft[mod.key] ? 'emerald' : 'amber'"
        />
      </div>
    </AdminFormSection>

    <AdminFormSection
      title="Catatan"
      description="Hal yang perlu diketahui sebelum menonaktifkan modul."
      class="mt-6"
    >
      <ul class="list-disc space-y-2 pl-5 text-[12.5px] leading-relaxed text-[var(--text-secondary)]">
        <li>Konten tetap tersimpan dan masih bisa dikelola lewat menu admin masing-masing.</li>
        <li>Perubahan pada halaman dan navigasi berlaku langsung setelah disimpan.</li>
        <li>Perubahan pada <code class="rounded bg-[var(--surface-2)] px-1 py-0.5">sitemap.xml</code> bisa tertunda hingga ±10 menit karena cache sitemap.</li>
      </ul>
    </AdminFormSection>

    <AdminToast v-model:open="showToast" :message="toastMessage" :tone="toastTone" />
  </div>
</template>

<script setup lang="ts">
import type { PublicModuleKey } from '#shared/utils/public-modules'

definePageMeta({ layout: 'admin', middleware: 'auth' })

const { data: meData } = await useFetch('/api/auth/me')
const me = computed(() => (meData.value as any)?.user)
if (meData.value && !['superadmin', 'admin'].includes(me.value?.role)) {
  navigateTo('/admin')
}

interface ModuleRow {
  key: PublicModuleKey
  settingKey: string
  label: string
  description: string
  path: string
  enabled: boolean
}

const loading = ref(true)
const saving = ref(false)
const error = ref('')
const modules = ref<ModuleRow[]>([])
const draft = reactive<Record<string, boolean>>({})

const showToast = ref(false)
const toastMessage = ref('')
const toastTone = ref<'success' | 'error'>('success')

function showMessage(message: string, tone: 'success' | 'error') {
  toastMessage.value = message
  toastTone.value = tone
  showToast.value = true
}

function applyRows(rows: ModuleRow[]) {
  modules.value = rows
  for (const row of rows) draft[row.key] = row.enabled
}

async function load() {
  loading.value = true
  error.value = ''
  try {
    const res: any = await $fetch('/api/admin/modules')
    applyRows(res?.modules || [])
  } catch (e: any) {
    error.value = e?.data?.statusMessage || 'Gagal memuat status modul.'
  } finally {
    loading.value = false
  }
}

async function save() {
  saving.value = true
  error.value = ''
  try {
    const payload = Object.fromEntries(
      modules.value.map((m) => [m.key, !!draft[m.key]]),
    )
    const res: any = await $fetch('/api/admin/modules', { method: 'PUT', body: { modules: payload } })
    applyRows(res?.modules || [])
    showMessage(
      res?.changed ? 'Status modul diperbarui.' : 'Tidak ada perubahan untuk disimpan.',
      'success',
    )
  } catch (e: any) {
    const message = e?.data?.statusMessage || 'Gagal menyimpan status modul.'
    error.value = message
    showMessage(message, 'error')
  } finally {
    saving.value = false
  }
}

onMounted(load)
</script>
