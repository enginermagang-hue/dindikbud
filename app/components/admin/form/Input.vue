<template>
  <div class="relative">
    <span
      v-if="$slots.prefix"
      class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-[var(--text-muted)]"
    >
      <slot name="prefix" />
    </span>

    <input
      :id="controlId"
      :value="displayValue"
      :type="type"
      :class="inputClass"
      :aria-invalid="invalid || undefined"
      :aria-describedby="describedBy"
      :aria-required="required || undefined"
      v-bind="$attrs"
      @input="onInput"
    />

    <span
      v-if="$slots.suffix"
      class="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-[var(--text-muted)]"
    >
      <slot name="suffix" />
    </span>
  </div>
</template>

<script setup lang="ts">
import { computed, useSlots } from 'vue'
import { useFormField } from '~/composables/useFormField'
import { controlClass, type ControlSize } from '~/utils/form-styles'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<{
  type?: 'text' | 'email' | 'url' | 'number' | 'password' | 'search' | 'tel' | 'date' | 'datetime-local' | 'time'
  size?: ControlSize
}>(), {
  type: 'text',
  size: 'md',
})

const [model, modifiers] = defineModel<string | number | null>()

const slots = useSlots()
const field = useFormField()
const controlId = computed(() => field?.controlId.value)
const describedBy = computed(() => field?.describedBy.value)
const invalid = computed(() => field?.invalid.value ?? false)
const required = computed(() => field?.required.value ?? false)

const displayValue = computed(() => (model.value == null ? '' : model.value))

const inputClass = computed(() => {
  const padding = [slots.prefix ? 'pl-10' : '', slots.suffix ? 'pr-10' : ''].filter(Boolean).join(' ')
  return controlClass(props.size, invalid.value ? 'invalid' : 'neutral', padding)
})

function onInput(event: Event) {
  const raw = (event.target as HTMLInputElement).value
  if (modifiers.number) {
    // String kosong dipertahankan agar input angka bisa dikosongkan (bukan jadi 0).
    model.value = raw === '' ? null : Number(raw)
    return
  }
  model.value = raw
}
</script>
