<template>
  <select
    :id="controlId"
    :value="displayValue"
    :class="controlClass(size, invalid ? 'invalid' : 'neutral', 'cursor-pointer')"
    :aria-invalid="invalid || undefined"
    :aria-describedby="describedBy"
    :aria-required="required || undefined"
    v-bind="$attrs"
    @change="onChange"
  >
    <option v-if="placeholder" value="" disabled>{{ placeholder }}</option>
    <template v-if="options?.length">
      <option v-for="opt in options" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
    </template>
    <slot v-else />
  </select>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useFormField } from '~/composables/useFormField'
import { controlClass, type ControlSize, type SelectOption } from '~/utils/form-styles'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<{
  /** Daftar opsi terstruktur. Bila kosong, pakai slot `<option>` manual. */
  options?: SelectOption[]
  /** Opsi placeholder yang tidak bisa dipilih. */
  placeholder?: string
  size?: ControlSize
}>(), {
  options: undefined,
  placeholder: '',
  size: 'md',
})

const model = defineModel<string | number | null>()

const field = useFormField()
const controlId = computed(() => field?.controlId.value)
const describedBy = computed(() => field?.describedBy.value)
const invalid = computed(() => field?.invalid.value ?? false)
const required = computed(() => field?.required.value ?? false)

const displayValue = computed(() => (model.value == null ? '' : model.value))

function onChange(event: Event) {
  const el = event.target as HTMLSelectElement
  const matched = props.options?.find(opt => String(opt.value) === el.value)
  model.value = matched ? matched.value : el.value
}
</script>
