<template>
  <section :class="sectionCardClass">
    <!-- Header kustom (mis. gradien merek) menggantikan header standar. -->
    <slot name="header" />

    <header
      v-if="!$slots.header && (title || description || $slots.title || $slots.actions)"
      class="flex items-start justify-between gap-3 border-b border-[var(--border)] px-5 py-4"
    >
      <div class="min-w-0 flex-1">
        <component
          :is="collapsible ? 'button' : 'h3'"
          v-bind="collapsible ? { type: 'button', 'aria-expanded': open, 'aria-controls': bodyId } : {}"
          class="flex w-full items-center gap-2 text-left text-[14px] font-semibold text-[var(--text)]"
          :class="collapsible ? 'rounded outline-none focus-visible:ring-4 focus-visible:ring-blue-500/20' : ''"
          @click="collapsible && toggle()"
        >
          <slot name="icon" />
          <slot name="title">{{ title }}</slot>
          <svg
            v-if="collapsible"
            class="ml-auto h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform"
            :class="open ? 'rotate-180' : ''"
            xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </component>
        <p v-if="description" class="mt-0.5 text-[12px] text-[var(--text-muted)]">{{ description }}</p>
      </div>
      <div v-if="$slots.actions" class="shrink-0">
        <slot name="actions" />
      </div>
    </header>

    <div v-show="!collapsible || open" :id="bodyId" :class="bodyClass">
      <slot />
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, useId } from 'vue'
import { sectionCardClass } from '~/utils/form-styles'

/**
 * Kartu section form.
 *
 * `collapsible` dipakai untuk section panjang yang isinya jarang disentuh
 * (mis. "Kategori tambahan", "Tips menulis") agar kolom samping tetap muat di
 * viewport. Default mati supaya 3 pemakai lain tidak berubah perilaku.
 */
const props = withDefaults(defineProps<{
  title?: string
  description?: string
  /** Class tambahan untuk area isi. */
  bodyClass?: string
  /** Header menjadi tombol buka/tutup. */
  collapsible?: boolean
  /** Kondisi awal saat `collapsible`. */
  defaultOpen?: boolean
}>(), {
  title: '',
  description: '',
  bodyClass: 'px-5 py-4 space-y-4',
  collapsible: false,
  defaultOpen: true,
})

const open = ref(props.defaultOpen)
const bodyId = `admin-section-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`

function toggle() {
  open.value = !open.value
}

defineExpose({ open, toggle })
</script>
