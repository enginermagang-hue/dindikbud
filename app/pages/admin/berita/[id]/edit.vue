<template>
  <div>
    <!-- Sticky action bar -->
    <div class="sticky top-0 z-30 bg-white border-b border-slate-200/80 backdrop-blur-xl -mx-4 lg:-mx-8 -mt-6 lg:-mt-8 mb-6">
      <div class="px-4 lg:px-8 h-[64px] flex items-center justify-between gap-4">
        <div class="flex items-center gap-2 text-[13px]">
          <span class="text-slate-400">Admin</span>
          <span class="text-slate-300">/</span>
          <span class="text-slate-500">Berita &amp; Artikel</span>
          <span class="text-slate-300">/</span>
          <span class="text-slate-900 font-semibold">Edit Berita</span>
          <span class="hidden md:inline-flex ml-3 items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium" :class="statusClass">
            <span class="w-1.5 h-1.5 rounded-full" :class="statusDot"></span>
            {{ statusLabel }}
          </span>
        </div>
        <div class="flex items-center gap-2">
          <button type="button" @click="formRef?.submitWith('draft')" :disabled="loading" class="hidden md:inline-flex items-center gap-2 px-4 h-9 rounded-lg border border-slate-200 bg-white text-slate-700 text-[13px] font-medium hover:bg-slate-50 transition disabled:opacity-50">
            Simpan Draft
          </button>
          <button type="button" @click="formRef?.openPreview?.()" class="inline-flex items-center gap-2 px-4 h-9 rounded-lg border border-slate-200 bg-white text-slate-700 text-[13px] font-medium hover:bg-slate-50 transition">
            <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
              <circle cx="12" cy="12" r="3" />
            </svg>
            Pratinjau
          </button>
          <button type="button" @click="formRef?.submitWith('published')" :disabled="loading" class="inline-flex items-center gap-2 px-5 h-9 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[13px] font-semibold shadow-sm shadow-blue-200 transition disabled:opacity-50">
            <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z" />
              <path d="m21.854 2.147-10.94 10.939" />
            </svg>
            Terbitkan
          </button>
        </div>
      </div>
    </div>

    <AdminBeritaForm ref="formRef" :initial="initial" :loading="loading" :error="error" can-delete @submit="save" @delete="remove" />
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'auth' })

const route = useRoute()
const id = Number(route.params.id)
const { data } = await useFetch<any>(`/api/admin/berita/${id}`)
const initial = computed(() => data.value || {})

const loading = ref(false)
const error = ref('')
const formRef = ref<any>(null)

const statusLabel = computed(() => {
  const s = (initial.value as any)?.status
  if (s === 'published') return 'Published'
  if (s === 'scheduled') return 'Scheduled'
  return 'Draft'
})
const statusClass = computed(() => (statusLabel.value === 'Published'
  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
  : 'bg-amber-50 text-amber-700 border border-amber-200'))
const statusDot = computed(() => (statusLabel.value === 'Published' ? 'bg-emerald-500' : 'bg-amber-500'))

async function save(payload: any) {
  if (!payload?.contentId || payload.contentId === '<p></p>') {
    error.value = 'Konten tidak boleh kosong'
    return
  }
  loading.value = true
  error.value = ''
  try {
    await $fetch(`/api/berita/${id}`, { method: 'PUT', body: payload })
    await navigateTo('/admin/berita')
  } catch (e: any) {
    error.value = e?.data?.statusMessage || 'Gagal menyimpan'
  } finally {
    loading.value = false
  }
}

async function remove() {
  if (!confirm('Hapus berita ini?')) return
  await $fetch(`/api/berita/${id}`, { method: 'DELETE' }).catch(() => {})
  await navigateTo('/admin/berita')
}
</script>
