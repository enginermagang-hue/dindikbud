<template>
  <label
    class="flex cursor-pointer items-start gap-2.5 text-[13px] text-[var(--text)]"
    :class="disabled ? 'cursor-not-allowed opacity-60' : ''"
  >
    <input
      :id="controlId"
      type="checkbox"
      class="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-[var(--border)] text-blue-600 focus:ring-2 focus:ring-blue-500/20"
      :checked="checked"
      :disabled="disabled"
      :aria-describedby="describedBy"
      v-bind="$attrs"
      @change="onChange"
    />
    <span class="min-w-0">
      <slot name="label">{{ label }}</slot>
      <span v-if="description" class="mt-0.5 block text-[11.5px] text-[var(--text-muted)]">{{ description }}</span>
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
  disabled?: boolean
  /**
   * Nilai opsi untuk `v-model` berbentuk array (mis. daftar kategori terpilih).
   * Bila diisi, model harus berupa array, bukan boolean.
   */
  value?: string | number
}>(), {
  label: '',
  description: '',
  disabled: false,
  value: undefined,
})

const model = defineModel<boolean | Array<string | number>>({ default: false })

const field = useFormField()
const controlId = computed(() => field?.controlId.value)
const describedBy = computed(() => field?.describedBy.value)

const checked = computed(() => {
  if (props.value === undefined) return Boolean(model.value)
  return Array.isArray(model.value) && model.value.includes(props.value)
})

function onChange(event: Event) {
  const isChecked = (event.target as HTMLInputElement).checked
  if (props.value === undefined) {
    model.value = isChecked
    return
  }
  const current = Array.isArray(model.value) ? [...model.value] : []
  const index = current.indexOf(props.value)
  if (isChecked && index === -1) current.push(props.value)
  if (!isChecked && index !== -1) current.splice(index, 1)
  model.value = current
}
</script>
