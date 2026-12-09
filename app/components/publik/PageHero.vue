<template>
  <section
    class="relative overflow-hidden bg-gradient-to-br from-[#0F4C75] via-[#144d7a] to-[#1E3A8A] text-white"
    :class="height === 'full' ? 'min-h-[480px] flex items-center justify-center' : ''"
  >
    <div class="absolute inset-0 tenun-pattern"></div>
    <div class="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,rgba(37,99,235,0.35),transparent_60%)]"></div>
    <div class="absolute -right-24 -bottom-24 w-[520px] h-[520px] rounded-full bg-white/[0.06]"></div>
    <div class="absolute -left-20 -top-12 w-72 h-72 rounded-full border border-white/10"></div>

    <div class="relative container-page" :class="height === 'full' ? 'py-7' : 'py-10 md:py-12'">
      <nav
        v-if="crumbs?.length"
        class="flex flex-wrap items-center gap-2 text-[12px] font-medium text-blue-200/90"
        aria-label="Breadcrumb"
      >
        <template v-for="(crumb, i) in crumbs" :key="crumb.label">
          <NuxtLink v-if="crumb.to" :to="localePath(crumb.to)" class="hover:text-white">{{ crumb.label }}</NuxtLink>
          <span v-else class="text-white font-semibold" aria-current="page">{{ crumb.label }}</span>
          <span v-if="i < crumbs.length - 1" class="opacity-40">/</span>
        </template>
        <slot name="badge" />
      </nav>

      <div class="flex flex-wrap items-start justify-between gap-6">
        <div :class="contentWidth">
          <slot name="above-title" />
          <slot name="eyebrow" />

          <div class="mt-3 flex flex-wrap items-center gap-3">
            <h1 class="font-display font-black text-white text-[28px] md:text-[38px] leading-[1.1] tracking-tight">{{ title }}</h1>
            <slot name="title-suffix" />
          </div>

          <slot name="subtitle">
            <p v-if="subtitle" class="mt-3 text-[13.5px] md:text-[14.5px] leading-6 text-blue-100/90 font-medium">
              {{ subtitle }}
            </p>
          </slot>

          <slot />
        </div>

        <slot name="aside" />
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
const localePath = useLocalePath()

interface Crumb {
  label: string
  to?: string
}

withDefaults(
  defineProps<{
    title: string
    subtitle?: string
    crumbs?: Crumb[]
    /** Isi kolom teks: 620px untuk hero standar, 760px untuk halaman profil. */
    contentWidth?: string
    /** full = hero 480px terpusat; compact = hero ramping tanpa min-height. */
    height?: 'full' | 'compact'
  }>(),
  {
    subtitle: '',
    crumbs: () => [],
    contentWidth: 'max-w-[620px]',
    height: 'full',
  },
)
</script>
