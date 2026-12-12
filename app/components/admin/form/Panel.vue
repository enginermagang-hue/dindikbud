<template>
  <section class="border-b border-[var(--border)]">
    <button
      type="button"
      class="flex w-full items-start gap-2 px-1 py-3 text-left outline-none focus-visible:ring-4 focus-visible:ring-blue-500/20"
      :aria-expanded="open"
      :aria-controls="bodyId"
      @click="open = !open"
    >
      <div class="min-w-0 flex-1">
        <h3 class="flex items-center gap-2 text-[13px] font-semibold text-[var(--text)]">
          <slot name="icon" />
          <slot name="title">{{ title }}</slot>
        </h3>
        <!-- Ringkasan nilai saat panel tertutup: nilai penting tetap terbaca. -->
        <p v-if="!open && summary" class="mt-0.5 truncate text-[11.5px] text-[var(--text-muted)]">
          {{ summary }}
        </p>
      </div>
      <svg
        class="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform"
        :class="open ? 'rotate-180' : ''"
        xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="m6 9 6 6 6-6" />
      </svg>
    </button>

    <div v-show="open" :id="bodyId" :class="['pb-4 pl-1 pr-1', bodyClass]">
      <slot />
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, useId } from 'vue'

/**
 * Panel meta box ala WordPress (Gutenberg) untuk rail samping form.
 *
 * Sengaja terpisah dari `AdminFormSection`: kartu membulat dipakai 3 form lain,
 * sedangkan panel ini datar (tanpa radius/bayangan) dan selalu collapsible.
 * `summary` menjaga nilai penting tetap terbaca saat panel tertutup.
 */
const props = withDefaults(defineProps<{
  title?: string
  /** Nilai ringkas yang tampil saat panel tertutup. */
  summary?: string
  /** Kondisi awal; default tertutup seperti meta box WordPress. */
  defaultOpen?: boolean
  /** Class tambahan untuk area isi. */
  bodyClass?: string
}>(), {
  title: '',
  summary: '',
  defaultOpen: false,
  bodyClass: 'space-y-4',
})

const open = ref(props.defaultOpen)
const bodyId = `admin-panel-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`

defineExpose({ open })
</script>
