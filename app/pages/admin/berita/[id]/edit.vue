<template>
  <div>
    <div v-if="showToast" class="fixed bottom-6 right-6 z-50 bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl shadow-lg text-sm flex items-center gap-2 transition-all duration-300">
      <svg class="w-4 h-4 text-emerald-600" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
      {{ toastMessage }}
    </div>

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
          <button type="button" @click="formRef?.submitWith('draft')" :disabled="loading || formRef?.uploading" class="hidden md:inline-flex items-center gap-2 px-4 h-9 rounded-lg border border-slate-200 bg-white text-slate-700 text-[13px] font-medium hover:bg-slate-50 transition disabled:opacity-50">
            Simpan Draft
          </button>
          <button type="button" @click="formRef?.openPreview?.()" :disabled="formRef?.uploading" class="inline-flex items-center gap-2 px-4 h-9 rounded-lg border border-slate-200 bg-white text-slate-700 text-[13px] font-medium hover:bg-slate-50 transition disabled:opacity-50">
            <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
              <circle cx="12" cy="12" r="3" />
            </svg>
            Pratinjau
          </button>
          <button type="button" @click="formRef?.submitWith('published')" :disabled="loading || formRef?.uploading" class="inline-flex items-center gap-2 px-5 h-9 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[13px] font-semibold shadow-sm shadow-blue-200 transition disabled:opacity-50">
            <svg v-if="loading" class="w-4 h-4 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4z"></path>
            </svg>
            {{ publishBtnLabel }}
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
const initial = computed(() => savedData.value || data.value || {})

const loading = ref(false)
const error = ref('')
const formRef = ref<any>(null)
const showToast = ref(false)
const toastMessage = ref('')
const savedData = ref<any>(null)

const statusLabel = computed(() => {
  const s = (savedData.value || data.value || {})?.status
  if (s === 'published') return 'Published'
  if (s === 'scheduled') return 'Scheduled'
  return 'Draft'
})
const statusClass = computed(() => (statusLabel.value === 'Published'
  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
  : 'bg-amber-50 text-amber-700 border border-amber-200'))
const statusDot = computed(() => (statusLabel.value === 'Published' ? 'bg-emerald-500' : 'bg-amber-500'))

const publishBtnLabel = computed(() => {
  const source = savedData.value || data.value
  if (source?.id && source?.status === 'published') return 'Update'
  return 'Terbitkan'
})

async function save(payload: any) {
  if (!payload?.content || payload.contentId === '<p></p>') {
    error.value = 'Konten tidak boleh kosong'
    return
  }
  loading.value = true
  error.value = ''
  try {
    const res = await $fetch(`/api/berita/${id}`, { method: 'PUT', body: payload })
    savedData.value = res
    toastMessage.value = 'Berita berhasil diperbarui'
    showToast.value = true
    setTimeout(() => { showToast.value = false }, 3000)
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