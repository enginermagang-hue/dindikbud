<template>
  <footer class="bg-gray-100 border-t border-gray-200 dark:bg-gray-900 dark:border-gray-700">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <h3 class="font-bold text-lg mb-1">{{ info.nama_resmi || info.nama_dinas || $t('site.name') }}</h3>
          <p v-if="info.singkatan" class="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{{ info.singkatan }}</p>
          <p class="text-sm text-gray-600 dark:text-gray-400">{{ info.tagline || $t('site.tagline') }}</p>
        </div>
        <div>
          <h4 class="font-semibold mb-3">{{ $t('footer.address') }}</h4>
          <p class="text-sm text-gray-600 dark:text-gray-400">{{ info.alamat || 'Jl. Contoh No. 1, Kota, Provinsi' }}</p>
          <p class="text-sm text-gray-600 dark:text-gray-400">{{ $t('footer.phone') }}: {{ info.telepon || '(021) 1234567' }}</p>
          <p class="text-sm text-gray-600 dark:text-gray-400">{{ $t('footer.email') }}: {{ info.email || 'info@dinaspendidikan.go.id' }}</p>
        </div>
        <div>
          <h4 class="font-semibold mb-3">Links</h4>
          <ul class="space-y-1 text-sm">
            <li><NuxtLink :to="localePath('/kontak')" class="text-gray-600 hover:text-primary-600 dark:text-gray-400">Kontak</NuxtLink></li>
            <li><NuxtLink :to="localePath('/faq')" class="text-gray-600 hover:text-primary-600 dark:text-gray-400">FAQ</NuxtLink></li>
          </ul>
        </div>
      </div>
      <div class="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 text-center text-sm text-gray-500">
        © {{ new Date().getFullYear() }} {{ info.nama_resmi || info.nama_dinas || $t('site.name') }}. {{ $t('footer.rights') }}
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
const localePath = useLocalePath()
const { data: settingsData } = await useFetch<any>('/api/settings')
const info = computed(() => settingsData.value || {})
</script>