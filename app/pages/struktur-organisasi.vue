<template>
  <div class="min-h-screen">
    <section class="relative bg-gradient-to-r from-blue-900 to-blue-700 text-white py-12 sm:py-20">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h1 class="text-3xl sm:text-4xl font-bold mb-2">
          {{ $t('profil.public.struktur_title') }}
        </h1>
        <p class="text-lg text-blue-200">
          Struktur Organisasi Dinas Pendidikan dan Kebudayaan
        </p>
      </div>
      <div class="absolute bottom-0 left-0 right-0 h-3 bg-gradient-to-r from-red-600 via-amber-500 to-blue-900"></div>
    </section>

    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <section v-if="baganUrl">
        <h2 class="text-2xl font-bold text-center text-blue-900 dark:text-white mb-6">
          Bagan Struktur Organisasi
        </h2>
        <div class="rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow">
          <img
            :src="baganUrl"
            alt="Bagan Struktur Organisasi"
            class="w-full h-auto object-contain max-h-[600px] cursor-zoom-in"
            @click="zoomBagan = true"
          />
        </div>
      </section>

      <section>
        <h2 class="text-2xl font-bold text-center text-blue-900 dark:text-white mb-6">
          Daftar Pejabat
        </h2>

        <div v-if="pending" class="text-center text-gray-500 py-8">
          {{ $t('common.loading') }}
        </div>
        <div v-else-if="!pejabatList.length" class="text-center text-gray-500 py-8">
          {{ $t('common.noData') }}
        </div>
        <div v-else class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          <div
            v-for="(item, idx) in pejabatList"
            :key="idx"
            class="bg-white dark:bg-gray-800 rounded-xl shadow p-4 text-center"
          >
            <img
              v-if="item.foto_url"
              :src="item.foto_url"
              :alt="item.nama"
              class="w-24 h-24 mx-auto mb-3 rounded-full object-cover"
            />
            <div
              v-else
              class="w-24 h-24 mx-auto mb-3 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-2xl font-bold text-blue-700"
            >
              {{ getInitials(item.nama) }}
            </div>
            <h3 class="font-semibold text-gray-900 dark:text-white text-sm">
              {{ item.nama }}
            </h3>
            <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">
              {{ item.jabatan }}
            </p>
            <p v-if="item.nip" class="text-[11px] text-gray-400 mt-1">
              NIP: {{ item.nip }}
            </p>
            <p v-if="item.periode" class="text-[11px] text-gray-400">
              {{ item.periode }}
            </p>
          </div>
        </div>
      </section>
    </div>

    <div v-if="zoomBagan" class="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4" @click="zoomBagan = false">
      <img :src="baganUrl" alt="Bagan Struktur Organisasi" class="max-w-full max-h-full object-contain" />
    </div>
  </div>
</template>

<script setup lang="ts">
useSeoMeta({ title: 'Struktur Organisasi' })

const { data: settingsData, pending } = await useFetch<any>('/api/settings')

const baganUrl = computed(() => settingsData.value?.bagan_struktur_url || '')

const pejabatList = computed(() => {
  const raw = settingsData.value?.struktur_json
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
      .map((item: any) => ({
        nama: item?.nama ?? '',
        jabatan: item?.jabatan ?? '',
        foto_url: item?.foto_url ?? '',
        nip: item?.nip ?? '',
        periode: item?.periode ?? '',
        status: item?.status ?? 'Aktif',
        tampil: item?.tampil ?? true,
      }))
      .filter((item: any) => item.tampil !== false)
  } catch {
    return []
  }
})

const zoomBagan = ref(false)

function getInitials(name: string): string {
  if (!name) return '?'
  const parts = name.trim().split(/\s+/)
  if (parts.length === 1) return parts[0]!.charAt(0).toUpperCase()
  return (parts[0]!.charAt(0) + parts[parts.length - 1]!.charAt(0)).toUpperCase()
}
</script>