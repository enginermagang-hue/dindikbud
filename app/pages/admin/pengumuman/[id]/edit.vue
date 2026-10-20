<template>
  <div>
    <div class="sticky top-0 z-30 bg-white border-b border-slate-200/80 backdrop-blur-xl -mx-4 lg:-mx-8 -mt-6 lg:-mt-8 mb-6">
      <div class="px-4 lg:px-8 h-[64px] flex items-center justify-between gap-4">
        <div class="flex items-center gap-2 text-[13px]">
          <span class="text-slate-400">Admin</span>
          <span class="text-slate-300">/</span>
          <span class="text-slate-500">Pengumuman</span>
          <span class="text-slate-300">/</span>
          <span class="text-slate-900 font-semibold">Edit Pengumuman</span>
        </div>
        <div class="flex items-center gap-2">
          <button type="button" @click="formRef?.submitWith('draft')" :disabled="loading" class="hidden md:inline-flex items-center gap-2 px-4 h-9 rounded-lg border border-slate-200 bg-white text-slate-700 text-[13px] font-medium hover:bg-slate-50 transition disabled:opacity-50">Simpan Draft</button>
          <button type="button" @click="formRef?.openPreview?.()" class="inline-flex items-center gap-2 px-4 h-9 rounded-lg border border-slate-200 bg-white text-slate-700 text-[13px] font-medium hover:bg-slate-50 transition">Pratinjau</button>
          <button type="button" @click="formRef?.submitWith('published')" :disabled="loading" class="inline-flex items-center gap-2 px-5 h-9 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[13px] font-semibold shadow-sm shadow-blue-200 transition disabled:opacity-50">Terbitkan</button>
        </div>
      </div>
    </div>
    <AdminPengumumanForm ref="formRef" :initial="initial" :loading="loading" :error="error" can-delete @submit="save" @delete="remove" />
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'auth' })
const route = useRoute()
const id = Number(route.params.id)
const { data } = await useFetch<any>(`/api/pengumuman/${id}`)
const initial = computed(() => data.value || {})
const loading = ref(false)
const error = ref('')
const formRef = ref<any>(null)
async function save(payload: any) {
  if (!payload?.content || payload.contentId === '<p></p>') { error.value = 'Konten tidak boleh kosong'; return }
  loading.value = true
  error.value = ''
  try {
    await $fetch(`/api/pengumuman/${id}`, { method: 'PUT', body: payload })
    await navigateTo('/admin/pengumuman')
  } catch (e: any) {
    error.value = e?.data?.statusMessage || 'Gagal menyimpan'
  } finally { loading.value = false }
}
async function remove() {
  if (!confirm('Hapus pengumuman ini?')) return
  await $fetch(`/api/pengumuman/${id}`, { method: 'DELETE' }).catch(() => {})
  await navigateTo('/admin/pengumuman')
}
</script>
