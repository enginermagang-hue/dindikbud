<template>
  <div class="min-h-screen">
    <section class="relative bg-gradient-to-r from-blue-900 to-blue-700 text-white py-12 sm:py-20">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h1 class="text-3xl sm:text-4xl font-bold mb-2">
          {{ $t('nav.visiMisi') }}
        </h1>
        <p class="text-lg text-blue-200">
          Visi dan Misi Dinas Pendidikan dan Kebudayaan
        </p>
      </div>
      <div class="absolute bottom-0 left-0 right-0 h-3 bg-gradient-to-r from-red-600 via-amber-500 to-blue-900"></div>
    </section>

    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <!-- Visi -->
      <section v-if="visi" class="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
        <h2 class="text-xl font-bold text-blue-900 dark:text-white mb-3 text-center">
          {{ $t('profil.public.visi_title') }}
        </h2>
        <div v-html="visi" class="prose dark:prose-invert mx-auto"></div>
      </section>

      <!-- Misi -->
      <section v-if="misiList.length">
        <h2 class="text-xl font-bold text-blue-900 dark:text-white mb-4 text-center">
          {{ $t('profil.public.misi_title') }}
        </h2>
        <ul class="space-y-3 max-w-4xl mx-auto">
          <li
            v-for="(item, idx) of misiList"
            :key="idx"
            class="flex gap-3 bg-white dark:bg-gray-800 rounded-xl shadow p-4"
          >
            <span class="flex-shrink-0 flex items-center justify-center w-6 h-6 rounded-full bg-red-600 text-white text-xs font-bold">
              {{ idx + 1 }}
            </span>
            <span class="text-gray-700 dark:text-gray-200">{{ item }}</span>
          </li>
        </ul>
      </section>

      <!-- Tujuan Strategis -->
      <section v-if="tujuanStrategis" class="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
        <h2 class="text-xl font-bold text-blue-900 dark:text-white mb-3 text-center">
          Tujuan Strategis
        </h2>
        <p class="text-gray-700 dark:text-gray-200 whitespace-pre-line text-center">
          {{ tujuanStrategis }}
        </p>
      </section>

      <!-- Sasaran Strategis -->
      <section v-if="sasaranStrategis" class="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
        <h2 class="text-xl font-bold text-blue-900 dark:text-white mb-3 text-center">
          Sasaran Strategis
        </h2>
        <p class="text-gray-700 dark:text-gray-200 whitespace-pre-line text-center">
          {{ sasaranStrategis }}
        </p>
      </section>

      <div v-if="pending" class="text-center text-gray-500 py-8">
        {{ $t('common.loading') }}
      </div>
      <div v-else-if="!visi && !misiList.length && !tujuanStrategis && !sasaranStrategis" class="text-center text-gray-500 py-8">
        {{ $t('common.noData') }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
useSeoMeta({ title: 'Visi & Misi' })

const { data: profilData } = await useFetch<any>('/api/profil')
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

const visi = computed(() => profilData.value?.visi || '')
const misiList = computed(() => parseJsonArray<string>(settingsData.value?.misi_json))
const tujuanStrategis = computed(() => settingsData.value?.tujuan_strategis || '')
const sasaranStrategis = computed(() => settingsData.value?.sasaran_strategis || '')
</script>