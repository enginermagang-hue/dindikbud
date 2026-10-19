<template>
  <div class="max-w-3xl">
    <h1 class="text-2xl font-bold mb-6">Berita Baru</h1>
    <form @submit.prevent="submit" class="space-y-4 bg-white p-6 rounded-xl border border-gray-200 dark:bg-gray-800 dark:border-gray-700">
      <div>
        <label class="block text-sm font-medium mb-1">Judul (ID)</label>
        <input v-model="form.titleId" required class="w-full px-4 py-2 border border-gray-300 rounded-lg dark:bg-gray-900 dark:border-gray-600" />
      </div>
      <div>
        <label class="block text-sm font-medium mb-1">Judul (EN)</label>
        <input v-model="form.titleEn" class="w-full px-4 py-2 border border-gray-300 rounded-lg dark:bg-gray-900 dark:border-gray-600" />
      </div>
      <div>
        <label class="block text-sm font-medium mb-1">Ringkasan (ID)</label>
        <textarea v-model="form.excerptId" rows="2" class="w-full px-4 py-2 border border-gray-300 rounded-lg dark:bg-gray-900 dark:border-gray-600"></textarea>
      </div>
      <div>
        <label class="block text-sm font-medium mb-1">Konten (ID) - HTML</label>
        <textarea v-model="form.contentId" rows="8" required class="w-full px-4 py-2 border border-gray-300 rounded-lg font-mono text-sm dark:bg-gray-900 dark:border-gray-600"></textarea>
      </div>
      <div>
        <label class="block text-sm font-medium mb-1">Kategori</label>
        <select v-model="form.categoryId" class="w-full px-4 py-2 border border-gray-300 rounded-lg dark:bg-gray-900 dark:border-gray-600">
          <option :value="null">-- Pilih --</option>
          <option v-for="k in kategoris" :key="k.id" :value="k.id">{{ k.nameId }}</option>
        </select>
      </div>
      <div>
        <label class="block text-sm font-medium mb-1">Status</label>
        <select v-model="form.status" class="w-full px-4 py-2 border border-gray-300 rounded-lg dark:bg-gray-900 dark:border-gray-600">
          <option value="draft">Draft</option>
          <option value="published">Published</option>
        </select>
      </div>
      <div class="flex gap-3">
        <button type="submit" :disabled="loading" class="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 disabled:opacity-50">
          {{ loading ? 'Menyimpan...' : 'Simpan' }}
        </button>
        <NuxtLink to="/admin/berita" class="px-6 py-2 rounded-lg border border-gray-300 hover:bg-gray-50">Batal</NuxtLink>
      </div>
      <p v-if="error" class="text-sm text-red-600">{{ error }}</p>
    </form>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'auth' })
const { data: kategoriData } = await useFetch('/api/kategori')
const kategoris = computed(() => (kategoriData.value as any[]) || [])
const form = reactive({
  titleId: '', titleEn: '', excerptId: '', contentId: '', categoryId: null as number | null, status: 'draft',
})
const loading = ref(false)
const error = ref('')
async function submit() {
  loading.value = true
  error.value = ''
  try {
    await $fetch('/api/berita', { method: 'POST', body: form })
    await navigateTo('/admin/berita')
  } catch (e: any) {
    error.value = e?.data?.statusMessage || 'Gagal menyimpan'
  } finally {
    loading.value = false
  }
}
</script>