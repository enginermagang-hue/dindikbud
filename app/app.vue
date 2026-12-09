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

// <html lang/dir>, hreflang alternates, canonical, dan og:locale per locale.
// Tanpa ini setiap halaman dirender tanpa atribut lang dan tanpa relasi ID/EN.
const localeHead = useLocaleHead({ lang: true, dir: true, seo: true })

useHead(() => ({
  htmlAttrs: {
    lang: localeHead.value.htmlAttrs.lang,
    dir: localeHead.value.htmlAttrs.dir,
  },
  link: localeHead.value.link,
  meta: localeHead.value.meta,
  script: [
    {
      // Terapkan tema sebelum paint agar tidak ada flash (cookie -> OS).
      innerHTML:
        "(function(){try{var m=document.cookie.match(/(?:^|; )theme=(dark|light)/);"
        + "var d=m?m[1]==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;"
        + "document.documentElement.classList.toggle('dark',d);}catch(e){}})();",
      tagPosition: 'head',
    },
  ],
}))

</script>
