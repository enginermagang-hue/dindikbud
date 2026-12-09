<template>
  <textarea
    :id="controlId"
    :value="displayValue"
    :rows="rows"
    :class="textareaClass(invalid ? 'invalid' : 'neutral')"
    :aria-invalid="invalid || undefined"
    :aria-describedby="describedBy"
    :aria-required="required || undefined"
    v-bind="$attrs"
    @input="onInput"
  ></textarea>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useFormField } from '~/composables/useFormField'
import { textareaClass } from '~/utils/form-styles'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<{
  rows?: number
}>(), {
  rows: 3,
})

const model = defineModel<string>()

const field = useFormField()
const controlId = computed(() => field?.controlId.value)
const describedBy = computed(() => field?.describedBy.value)
const invalid = computed(() => field?.invalid.value ?? false)
const required = computed(() => field?.required.value ?? false)

const displayValue = computed(() => model.value ?? '')

function onInput(event: Event) {
  model.value = (event.target as HTMLTextAreaElement).value
}
</script>
