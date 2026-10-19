<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-2xl font-bold">Berita</h1>
      <NuxtLink to="/admin/berita/baru" class="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700">+ Baru</NuxtLink>
    </div>
    <div class="bg-white rounded-xl border border-gray-200 overflow-hidden dark:bg-gray-800 dark:border-gray-700">
      <table class="w-full text-sm">
        <thead class="bg-gray-50 dark:bg-gray-700">
          <tr>
            <th class="text-left px-4 py-3">Judul</th>
            <th class="text-left px-4 py-3">Status</th>
            <th class="text-left px-4 py-3">Tanggal</th>
            <th class="text-right px-4 py-3">Aksi</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in items" :key="row.id" class="border-t border-gray-200 dark:border-gray-700">
            <td class="px-4 py-3">{{ row.titleId }}</td>
            <td class="px-4 py-3">{{ row.status }}</td>
            <td class="px-4 py-3">{{ row.publishedAt || row.createdAt }}</td>
            <td class="px-4 py-3 text-right">
              <button @click="remove(row.id)" class="text-red-600 hover:underline">Hapus</button>
            </td>
          </tr>
          <tr v-if="!items.length">
            <td colspan="4" class="px-4 py-6 text-center text-gray-500">{{ $t('common.noData') }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'auth' })
const { data, refresh } = await useFetch<any[]>('/api/berita?status=all&limit=100')
const items = computed(() => data.value || [])
async function remove(id: number) {
  if (!confirm('Hapus berita ini?')) return
  await $fetch(`/api/berita/${id}`, { method: 'DELETE' }).catch(() => {})
  await refresh()
}
</script>