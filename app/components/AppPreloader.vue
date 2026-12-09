<template>
  <ClientOnly>
    <Transition
      enter-active-class="transition-opacity duration-300"
      leave-active-class="transition-opacity duration-500 ease-out"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="showSplash"
        class="fixed inset-0 z-[9999] grid place-items-center bg-[var(--bg)]"
        role="status"
        aria-live="polite"
        :aria-label="$t('a11y.loadingPage')"
      >
        <div class="flex flex-col items-center gap-5">
          <div class="relative w-16 h-16 grid place-items-center">
            <span class="absolute inset-0 rounded-full border-[3px] border-brand-100"></span>
            <span class="absolute inset-0 rounded-full border-[3px] border-transparent border-t-brand-700 animate-spin"></span>
            <div class="w-11 h-11 rounded-xl bg-brand-700 grid place-items-center overflow-hidden">
              <img
                v-if="logo"
                :src="logo"
                alt="Logo"
                class="w-full h-full object-contain bg-white p-1"
              />
              <svg
                v-else
                class="w-6 h-6 text-white"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.7"
              >
                <path d="m2 9 10-5 10 5-10 5L2 9Z" />
                <path d="M6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5" />
                <path d="M22 9v6" />
              </svg>
            </div>
          </div>
          <div class="text-[13px] font-semibold text-brand-700 tracking-wide">{{ $t('common.loading') }}</div>
        </div>
      </div>
    </Transition>
  </ClientOnly>
</template>

<script setup lang="ts">
const route = useRoute()
const isPublic = computed(() => !route.path.startsWith('/admin'))

const { data: settingsData } = await useFetch<any>('/api/settings')
const logo = computed(() => settingsData.value?.logo_url || '')

const showSplash = ref(false)

onMounted(() => {
  if (!isPublic.value) return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  showSplash.value = true
  document.body.style.overflow = 'hidden'
})

onNuxtReady(() => {
  if (!showSplash.value) return
  setTimeout(() => {
    showSplash.value = false
    document.body.style.overflow = ''
  }, 600)
})
</script>
