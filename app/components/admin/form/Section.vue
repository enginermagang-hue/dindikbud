<template>
  <section :class="sectionCardClass">
    <!-- Header kustom (mis. gradien merek) menggantikan header standar. -->
    <slot name="header" />

    <header
      v-if="!$slots.header && (title || description || $slots.title || $slots.actions)"
      class="flex items-start justify-between gap-3 border-b border-[var(--border)] px-5 py-4"
    >
      <div class="min-w-0">
        <h3 class="flex items-center gap-2 text-[14px] font-semibold text-[var(--text)]">
          <slot name="icon" />
          <slot name="title">{{ title }}</slot>
        </h3>
        <p v-if="description" class="mt-0.5 text-[12px] text-[var(--text-muted)]">{{ description }}</p>
      </div>
      <div v-if="$slots.actions" class="shrink-0">
        <slot name="actions" />
      </div>
    </header>

    <div :class="bodyClass">
      <slot />
    </div>
  </section>
</template>

<script setup lang="ts">
import { sectionCardClass } from '~/utils/form-styles'

withDefaults(defineProps<{
  title?: string
  description?: string
  /** Class tambahan untuk area isi. */
  bodyClass?: string
}>(), {
  title: '',
  description: '',
  bodyClass: 'px-5 py-4 space-y-4',
})
</script>
