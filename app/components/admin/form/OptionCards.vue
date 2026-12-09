<template>
  <div class="grid gap-2.5" :class="gridClass" role="radiogroup" :aria-describedby="describedBy">
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      role="radio"
      :aria-checked="isSelected(option.value)"
      :disabled="disabled"
      class="flex items-start gap-3 rounded-xl border-2 p-3.5 text-left transition-colors outline-none focus-visible:ring-4 focus-visible:ring-blue-500/20 disabled:cursor-not-allowed disabled:opacity-60"
      :class="isSelected(option.value)
        ? 'border-blue-600 bg-blue-50 dark:bg-blue-500/10'
        : 'border-[var(--border)] bg-[var(--surface)] hover:border-[var(--text-muted)]'"
      @click="select(option.value)"
    >
      <span v-if="option.icon || $slots.icon" class="mt-0.5 text-lg leading-none" aria-hidden="true">
        <slot name="icon" :option="option">{{ option.icon }}</slot>
      </span>

      <span class="min-w-0 flex-1">
        <span class="block text-[13px] font-semibold text-[var(--text)]">{{ option.title }}</span>
        <span v-if="option.description" class="mt-1 block text-[11px] text-[var(--text-secondary)]">{{ option.description }}</span>
      </span>

      <span
        class="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2"
        :class="isSelected(option.value) ? 'border-blue-600 bg-blue-600' : 'border-[var(--border)]'"
        aria-hidden="true"
      >
        <svg v-if="isSelected(option.value)" class="h-3 w-3 text-white" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M20 6 9 17l-5-5" />
        </svg>
      </span>
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useFormField } from '~/composables/useFormField'
import type { OptionCard } from '~/utils/form-styles'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<{
  options: OptionCard[]
  /** Jumlah kolom pada layar lebar. */
  columns?: 1 | 2 | 3
  disabled?: boolean
}>(), {
  columns: 2,
  disabled: false,
})

const model = defineModel<string | number | null>()

const field = useFormField()
const describedBy = computed(() => field?.describedBy.value)

const gridClass = computed(() => {
  if (props.columns === 1) return 'grid-cols-1'
  if (props.columns === 3) return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
  return 'grid-cols-1 sm:grid-cols-2'
})

function isSelected(value: string | number) {
  return model.value === value
}

function select(value: string | number) {
  if (props.disabled) return
  model.value = value
}
</script>
