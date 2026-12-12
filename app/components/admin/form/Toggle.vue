<template>
  <label
    class="flex items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-3.5 transition-colors"
    :class="disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer hover:border-[var(--text-muted)]'"
  >
    <span class="min-w-0">
      <span class="flex items-center gap-1.5 text-[13px] font-medium text-[var(--text)]">
        <slot name="label">{{ label }}</slot>
      </span>
      <span v-if="description" class="mt-0.5 block text-[11px] text-[var(--text-secondary)]">{{ description }}</span>
    </span>

    <span class="relative shrink-0">
      <input
        :id="controlId"
        type="checkbox"
        class="peer sr-only"
        :checked="model"
        :disabled="disabled"
        :aria-describedby="describedBy"
        v-bind="$attrs"
        @change="onChange"
      />
      <span
        class="block h-6 w-10 rounded-full bg-[var(--border)] transition-colors after:absolute after:top-0.5 after:left-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:after:translate-x-4"
        :class="trackClass"
        aria-hidden="true"
      />
    </span>
  </label>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useFormField } from '~/composables/useFormField'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<{
  label?: string
  description?: string
  /** Warna trek saat aktif. */
  tone?: 'blue' | 'amber' | 'emerald'
  disabled?: boolean
}>(), {
  label: '',
  description: '',
  tone: 'blue',
  disabled: false,
})

const model = defineModel<boolean>({ default: false })

const field = useFormField()
const controlId = computed(() => field?.controlId.value)
const describedBy = computed(() => field?.describedBy.value)

const trackClass = computed(() => {
  if (props.tone === 'amber') return 'peer-checked:bg-amber-500 peer-focus-visible:ring-4 peer-focus-visible:ring-amber-500/20'
  if (props.tone === 'emerald') return 'peer-checked:bg-emerald-600 peer-focus-visible:ring-4 peer-focus-visible:ring-emerald-500/20'
  return 'peer-checked:bg-blue-600 peer-focus-visible:ring-4 peer-focus-visible:ring-blue-500/20'
})

function onChange(event: Event) {
  model.value = (event.target as HTMLInputElement).checked
}
</script>
