<template>
  <div class="min-h-screen">
    <section class="relative bg-gradient-to-r from-blue-900 to-blue-700 text-white py-12 sm:py-20">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h1 class="text-3xl sm:text-4xl font-bold mb-2">
          {{ $t('nav.history') }}
        </h1>
        <p class="text-lg text-blue-200">
          Sejarah Dinas Pendidikan dan Kebudayaan
        </p>
      </div>
      <div class="absolute bottom-0 left-0 right-0 h-3 bg-gradient-to-r from-red-600 via-amber-500 to-blue-900"></div>
    </section>

    <ProfilTabs active="sejarah" />

    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <!-- Narasi -->
      <section v-if="narasi" class="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
        <div v-html="narasi" class="prose dark:prose-invert mx-auto"></div>
      </section>

      <!-- Timeline -->
      <section v-if="sejarahList.length" class="bg-gray-50 dark:bg-gray-900 py-12 rounded-xl">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 class="text-2xl font-bold text-center text-blue-900 dark:text-white mb-10">
            {{ $t('profil.public.sejarah_title') }}
          </h2>

          <div class="relative pl-20">
            <!-- Garis vertikal -->
            <div class="absolute left-7 top-2 bottom-2 w-0.5 bg-blue-600"></div>

            <div
              v-for="(item, idx) in sejarahList"
              :key="idx"
              class="relative mb-10 last:mb-0"
            >
              <!-- Marker tahun -->
              <div class="absolute -left-20 top-0 w-14 h-14 rounded-full bg-blue-100 dark:bg-blue-900/30 border-4 border-white dark:border-gray-800 flex items-center justify-center text-sm font-bold text-blue-700">
                {{ item.tahun }}
              </div>

              <!-- Konten -->
              <div class="pt-2">
                <h3 class="text-base font-semibold text-blue-900 dark:text-white">
                  {{ item.judul }}
                </h3>
                <p class="text-gray-600 dark:text-gray-300 text-sm mt-1 leading-relaxed">
                  {{ item.deskripsi }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Foto Sejarah -->
      <section v-if="fotoList.length">
        <h2 class="text-2xl font-bold text-center text-blue-900 dark:text-white mb-6">
          Foto Sejarah
        </h2>
        <div class="grid grid-cols-2 md:grid-cols-3 gap-4">
          <div v-for="(foto, idx) in fotoList" :key="idx" class="aspect-square rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-700">
            <img :src="foto" alt="Foto Sejarah" class="w-full h-full object-cover" loading="lazy" />
          </div>
        </div>
      </section>

      <div v-if="pending" class="text-center text-gray-500 py-8">
        {{ $t('common.loading') }}
      </div>
      <div v-else-if="!narasi && !sejarahList.length && !fotoList.length" class="text-center text-gray-500 py-8">
        {{ $t('common.noData') }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
useSeoMeta({ title: 'Sejarah' })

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

const narasi = computed(() => settingsData.value?.sejarah_narasi || '')
const sejarahList = computed(() => parseJsonArray<{ tahun: number; judul: string; deskripsi: string }>(settingsData.value?.sejarah_json))
const fotoList = computed(() => parseJsonArray<string>(settingsData.value?.foto_sejarah_json))
</script>