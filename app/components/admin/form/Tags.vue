<template>
  <div
    class="flex min-h-11 flex-wrap items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-2 py-2 transition-colors focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-500/10"
    :class="invalid ? 'border-red-400' : ''"
    @click="focusInput"
  >
    <span
      v-for="(tag, index) in model"
      :key="`${tag}-${index}`"
      class="inline-flex items-center gap-1 rounded-full bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-white dark:bg-blue-600"
    >
      {{ tag }}
      <button
        type="button"
        class="text-white/70 transition-colors hover:text-white"
        :aria-label="`Hapus tag ${tag}`"
        :disabled="disabled"
        @click.stop="removeTag(index)"
      >
        <svg class="h-3 w-3" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M18 6 6 18" />
          <path d="m6 6 12 12" />
        </svg>
      </button>
    </span>

    <input
      ref="inputRef"
      :id="controlId"
      v-model="draft"
      type="text"
      :class="inputClass"
      :disabled="disabled"
      :aria-describedby="describedBy"
      :aria-invalid="invalid || undefined"
      v-bind="$attrs"
      @keydown="onKeydown"
      @blur="commit"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useFormField } from '~/composables/useFormField'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<{
  /** Tag yang sudah ditambahkan. */
  modelValue?: string[]
  /** Menolak penambahan tag setelah jumlah ini tercapai. 0 = tanpa batas. */
  max?: number
  disabled?: boolean
}>(), {
  modelValue: () => [],
  max: 0,
  disabled: false,
})

const emit = defineEmits<{ (e: 'update:modelValue', value: string[]): void }>()

const field = useFormField()
const controlId = computed(() => field?.controlId.value)
const describedBy = computed(() => field?.describedBy.value)
const invalid = computed(() => field?.invalid.value ?? false)

const inputRef = ref<HTMLInputElement | null>(null)
const draft = ref('')

const model = computed(() => props.modelValue ?? [])

const inputClass = computed(() => [
  'h-7 min-w-[120px] flex-1 bg-transparent px-1 text-[13px] text-[var(--text)] outline-none',
  'placeholder:text-[var(--text-muted)]',
].join(' '))

function focusInput() {
  if (!props.disabled) inputRef.value?.focus()
}

function commit() {
  const value = draft.value.trim()
  draft.value = ''
  if (!value) return
  if (model.value.includes(value)) return
  if (props.max > 0 && model.value.length >= props.max) return
  emit('update:modelValue', [...model.value, value])
}

function removeTag(index: number) {
  const next = [...model.value]
  next.splice(index, 1)
  emit('update:modelValue', next)
}

function onBackspace(event: KeyboardEvent) {
  if (draft.value) return
  if (!model.value.length) return
  event.preventDefault()
  emit('update:modelValue', model.value.slice(0, -1))
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter' || event.key === ',') {
    event.preventDefault()
    commit()
    return
  }
  if (event.key === 'Backspace') onBackspace(event)
}
</script>
