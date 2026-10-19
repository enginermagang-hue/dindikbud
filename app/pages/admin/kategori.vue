<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-2xl font-bold">Kategori Berita</h1>
      <button type="button" @click="openModal" data-hs-overlay="#hs-kategori-modal" class="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700">
        + Tambah
      </button>
    </div>

    <div class="bg-white rounded-xl border border-gray-200 overflow-hidden dark:bg-gray-800 dark:border-gray-700">
      <table class="w-full text-sm">
        <thead class="bg-gray-50 dark:bg-gray-700">
          <tr>
            <th class="text-left px-4 py-3">Nama (ID)</th>
            <th class="text-left px-4 py-3">Nama (EN)</th>
            <th class="text-left px-4 py-3">Slug</th>
            <th class="text-right px-4 py-3">Aksi</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in items" :key="row.id" class="border-t border-gray-200 dark:border-gray-700">
            <td class="px-4 py-3">{{ row.nameId }}</td>
            <td class="px-4 py-3">{{ row.nameEn }}</td>
            <td class="px-4 py-3">{{ row.slug }}</td>
            <td class="px-4 py-3 text-right">
              <button @click="remove(row.id)" class="text-red-600 hover:underline">Hapus</button>
            </td>
          </tr>
          <tr v-if="!items.length">
            <td colspan="4" class="px-4 py-6 text-center text-gray-500">Belum ada kategori</td>
          </tr>
        </tbody>
      </table>
    </div>
    <p v-if="error" class="mt-3 text-sm text-red-600">{{ error }}</p>

    <!-- Preline Modal -->
    <div id="hs-kategori-modal" class="hs-overlay hidden size-full fixed top-0 start-0 z-[80] overflow-x-hidden overflow-y-auto pointer-events-none hs-overlay-backdrop-open:bg-black/50">
      <div class="hs-overlay-open:mt-7 hs-overlay-open:opacity-100 hs-overlay-open:duration-500 mt-0 opacity-0 ease-out transition-all sm:max-w-lg sm:w-full m-3 sm:mx-auto min-h-[calc(100%-3.5rem)] flex items-center">
        <div class="w-full flex flex-col bg-white border shadow-sm rounded-xl pointer-events-auto dark:bg-gray-800 dark:border-gray-700">
          <div class="flex justify-between items-center py-3 px-4 border-b dark:border-gray-700">
            <h3 class="font-bold text-gray-800 dark:text-white">Tambah Kategori</h3>
            <button type="button" class="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300" data-hs-overlay="#hs-kategori-modal" aria-label="Close">
              <span class="sr-only">Close</span>
              <svg class="shrink-0 size-4" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </button>
          </div>
          <div class="p-4 overflow-y-auto">
            <form @submit.prevent="create" class="space-y-4">
              <div>
                <label class="block text-sm font-medium mb-1">Nama (ID)</label>
                <input v-model="form.nameId" required class="w-full px-3 py-2 border border-gray-300 rounded-lg dark:bg-gray-900 dark:border-gray-600" />
              </div>
              <div>
                <label class="block text-sm font-medium mb-1">Nama (EN)</label>
                <input v-model="form.nameEn" class="w-full px-3 py-2 border border-gray-300 rounded-lg dark:bg-gray-900 dark:border-gray-600" />
              </div>
              <div>
                <label class="block text-sm font-medium mb-1">Slug (opsional)</label>
                <input v-model="form.slug" class="w-full px-3 py-2 border border-gray-300 rounded-lg dark:bg-gray-900 dark:border-gray-600" />
              </div>
            </form>
          </div>
          <div class="flex justify-end items-center gap-x-2 py-3 px-4 border-t dark:border-gray-700">
            <button type="button" class="px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-50" data-hs-overlay="#hs-kategori-modal">Batal</button>
            <button type="submit" @click="submitCreate" :disabled="loading" class="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 disabled:opacity-50">
              {{ loading ? 'Menyimpan...' : 'Simpan' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'auth' })
const { data, refresh } = await useFetch<any[]>('/api/kategori')
const items = computed(() => data.value || [])
const loading = ref(false)
const error = ref('')
const form = reactive({ nameId: '', nameEn: '', slug: '' })

function openModal() {
  form.nameId = ''
  form.nameEn = ''
  form.slug = ''
  error.value = ''
}

async function submitCreate() {
  // trigger form submit programmatically
  const formEl = document.querySelector('#hs-kategori-modal form') as HTMLFormElement | null
  formEl?.requestSubmit()
}

async function create() {
  loading.value = true
  error.value = ''
  try {
    await $fetch('/api/kategori', { method: 'POST', body: { ...form } })
    // close modal via Preline trigger
    const closer = document.querySelector('#hs-kategori-modal [data-hs-overlay="#hs-kategori-modal"]') as HTMLElement | null
    closer?.click()
    await refresh()
  } catch (e: any) {
    error.value = e?.data?.statusMessage || 'Gagal menyimpan'
  } finally {
    loading.value = false
  }
}
async function remove(id: number) {
  if (!confirm('Hapus kategori ini?')) return
  await $fetch(`/api/kategori/${id}`, { method: 'DELETE' }).catch(() => {})
  await refresh()
}
</script>
