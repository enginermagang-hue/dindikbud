<template>
  <div class="min-h-screen">
    <section class="relative bg-gradient-to-r from-blue-900 to-blue-700 text-white py-12 sm:py-20">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h1 class="text-3xl sm:text-4xl font-bold mb-2">
          {{ $t('nav.duties') }}
        </h1>
        <p class="text-lg text-blue-200">
          Tugas dan Fungsi Dinas Pendidikan dan Kebudayaan
        </p>
      </div>
      <div class="absolute bottom-0 left-0 right-0 h-3 bg-gradient-to-r from-red-600 via-amber-500 to-blue-900"></div>
    </section>

    <ProfilTabs active="tupoksi" />

    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <!-- Tugas Pokok -->
      <section v-if="tugasPokok" class="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
        <h2 class="text-xl font-bold text-blue-900 dark:text-white mb-3 text-center">
          Tugas Pokok
        </h2>
        <p class="text-gray-700 dark:text-gray-200 whitespace-pre-line text-center">
          {{ tugasPokok }}
        </p>
      </section>

      <!-- Fungsi -->
      <section v-if="fungsiList.length" class="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
        <h2 class="text-xl font-bold text-blue-900 dark:text-white mb-4 text-center">
          Fungsi Dinas
        </h2>
        <ul class="space-y-3 max-w-4xl mx-auto">
          <li
            v-for="(item, idx) in fungsiList"
            :key="idx"
            class="flex gap-3 bg-gray-50 dark:bg-gray-700 rounded-xl p-4"
          >
            <span class="flex-shrink-0 flex items-center justify-center w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold">
              {{ idx + 1 }}
            </span>
            <span class="text-gray-700 dark:text-gray-200">{{ item }}</span>
          </li>
        </ul>
      </section>

      <!-- Dasar Hukum -->
      <section v-if="dasarHukumList.length" class="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
        <h2 class="text-xl font-bold text-blue-900 dark:text-white mb-4 text-center">
          Dasar Hukum
        </h2>
        <div class="space-y-3 max-w-4xl mx-auto">
          <div v-for="(item, idx) in dasarHukumList" :key="idx" class="border border-gray-200 dark:border-gray-700 rounded-xl p-4">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="text-[13px] font-semibold text-gray-900 dark:text-white">{{ item.nama }}</span>
              <span class="text-[12px] text-gray-500 dark:text-gray-400">/ {{ item.tahun }}</span>
            </div>
            <p class="text-[12px] text-gray-600 dark:text-gray-300 mt-1">{{ item.deskripsi }}</p>
          </div>
        </div>
      </section>

      <!-- Dokumen Tupoksi -->
      <section v-if="dokumenList.length" class="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
        <h2 class="text-xl font-bold text-blue-900 dark:text-white mb-4 text-center">
          Dokumen Tupoksi
        </h2>
        <div class="space-y-2 max-w-4xl mx-auto">
          <div v-for="(doc, idx) in dokumenList" :key="idx" class="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600">
            <div class="w-9 h-9 rounded-lg bg-red-50 border border-red-200 flex items-center justify-center text-red-600 shrink-0">
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 1-2 2v16a2 2 0 0 1 2 2h12a2 2 0 0 1 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
            </div>
            <div class="flex-1 min-w-0">
              <div class="text-[12.5px] font-medium truncate">{{ doc.name || 'Dokumen Tupoksi' }}</div>
              <a v-if="doc.url" :href="doc.url" target="_blank" class="text-[11px] text-blue-600 hover:underline truncate block">{{ doc.url }}</a>
            </div>
          </div>
        </div>
      </section>

      <div v-if="pending" class="text-center text-gray-500 py-8">
        {{ $t('common.loading') }}
      </div>
      <div v-else-if="!tugasPokok && !fungsiList.length && !dasarHukumList.length && !dokumenList.length" class="text-center text-gray-500 py-8">
        {{ $t('common.noData') }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
useSeoMeta({ title: 'Tugas dan Fungsi' })

const { data: settingsData, pending } = await useFetch<any>('/api/settings')

function parseJsonArray<T = any>(raw: string | null | undefined): T[] {
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

const tugasPokok = computed(() => settingsData.value?.tugas_pokok || '')
const fungsiList = computed(() => parseJsonArray<string>(settingsData.value?.fungsi_list_json))
const dasarHukumList = computed(() => parseJsonArray<{ nama: string; tahun: string; deskripsi: string }>(settingsData.value?.dasar_hukum_json))
const dokumenList = computed(() => parseJsonArray<{ url: string; name: string }>(settingsData.value?.dokumen_tupoksi_json))
</script>