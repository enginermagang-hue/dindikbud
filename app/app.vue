<template>
  <NuxtLoadingIndicator
    v-if="isPublic"
    color="#0f4c75"
    :height="3"
    :throttle="200"
    :duration="3000"
  />
  <AppPreloader />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>

<script setup lang="ts">
const route = useRoute()
const isPublic = computed(() => !route.path.startsWith('/admin'))
</script>
