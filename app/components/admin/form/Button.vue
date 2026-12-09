<template>
  <button
    :type="type"
    :class="buttonClass(variant, size, block, sizeClass)"
    :disabled="disabled || loading"
    :aria-busy="loading || undefined"
    v-bind="$attrs"
  >
    <svg
      v-if="loading"
      class="w-4 h-4 animate-spin"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4z" />
    </svg>
    <slot v-else name="icon" />
    <slot />
  </button>
</template>

<script setup lang="ts">
import { buttonClass, type ButtonVariant, type ControlSize } from '~/utils/form-styles'

defineOptions({ inheritAttrs: false })

withDefaults(defineProps<{
  variant?: ButtonVariant
  size?: ControlSize
  type?: 'button' | 'submit' | 'reset'
  /** Menampilkan spinner dan menonaktifkan tombol. */
  loading?: boolean
  disabled?: boolean
  /** Memenuhi lebar kontainer. */
  block?: boolean
  /**
   * Menggantikan class ukuran bawaan. Untuk tombol mikro non-form yang butuh
   * ukuran khusus (mis. 7×7 panah urutan langkah).
   */
  sizeClass?: string
}>(), {
  variant: 'primary',
  size: 'md',
  type: 'button',
  loading: false,
  disabled: false,
  block: false,
  sizeClass: '',
})
</script>
