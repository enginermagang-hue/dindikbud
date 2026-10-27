<template>
  <div class="min-h-screen flex flex-col">
    <AppHeader />
    <main class="flex-1">
      <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32 md:py-48">
        <div class="flex flex-col items-center text-center">
          <div class="w-full max-w-md mb-10">
            <svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <defs>
                <linearGradient id="bg404" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" style="stop-color:#eff6ff;stop-opacity:1" />
                  <stop offset="100%" style="stop-color:#dbeafe;stop-opacity:1" />
                </linearGradient>
              </defs>
              <rect width="400" height="300" rx="24" fill="url(#bg404)" />
              <circle cx="200" cy="130" r="70" fill="#2563eb" opacity="0.08" />
              <g fill="#2563eb" opacity="0.9">
                <rect x="130" y="90" width="140" height="90" rx="12" />
                <rect x="150" y="110" width="20" height="20" rx="4" fill="white" opacity="0.9" />
                <rect x="190" y="110" width="60" height="8" rx="4" fill="white" opacity="0.9" />
                <rect x="190" y="130" width="40" height="8" rx="4" fill="white" opacity="0.6" />
                <rect x="150" y="150" width="100" height="8" rx="4" fill="white" opacity="0.6" />
              </g>
              <g stroke="#1d4ed8" stroke-width="8" stroke-linecap="round" fill="none">
                <path d="M 110 200 Q 200 250 290 200" />
              </g>
              <text x="200" y="240" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="42" font-weight="800" fill="#1e40af">404</text>
            </svg>
          </div>
          <h1 class="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-3">
            {{ $t('error.title') }}
          </h1>
          <p class="text-base md:text-lg text-gray-600 dark:text-gray-400 max-w-2xl mb-8">
            {{ $t('error.message') }}
          </p>
          <div class="flex flex-col sm:flex-row items-center justify-center gap-3">
            <NuxtLink
              :to="localePath('/')"
              class="inline-flex items-center justify-center px-6 py-2.5 rounded-lg bg-primary-600 text-white font-semibold hover:bg-primary-700 transition-colors"
            >
              {{ $t('error.home') }}
            </NuxtLink>
            <button
              type="button"
              class="inline-flex items-center justify-center px-6 py-2.5 rounded-lg border border-gray-300 text-gray-700 font-semibold hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800 transition-colors"
              @click="goBack"
            >
              {{ $t('error.back') }}
            </button>
          </div>
        </div>
      </section>
    </main>
    <AppFooter />
  </div>
</template>

<script setup lang="ts">
const localePath = useLocalePath()
const error = useError()

useHead({
  title: `${error.value?.statusCode || 404} - ${error.value?.statusCode === 404 ? 'Halaman Tidak Ditemukan' : (error.value?.statusMessage || 'Error')}`,
})

function goBack() {
  if (import.meta.client && window.history.length > 1) {
    window.history.back()
  } else {
    navigateTo(localePath('/'))
  }
}
</script>
