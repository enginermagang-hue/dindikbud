<template>
  <div class="space-y-2">
    <div v-if="label || $slots.label || showCounter" class="flex items-center justify-between gap-2">
      <label v-if="label || $slots.label" :for="controlId" :class="labelClass">
        <slot name="label">{{ label }}</slot>
        <span v-if="required" :class="requiredMarkClass" aria-hidden="true">*</span>
      </label>
      <span v-else class="sr-only" :id="`${controlId}-label`">{{ label }}</span>

      <span v-if="showCounter" :class="counterClass">{{ currentLength }}/{{ maxlength }}</span>
    </div>

    <slot />

    <p v-if="hint && !error" :id="hintId" :class="hintClass">{{ hint }}</p>
    <p v-if="error" :id="errorId" :class="errorClass" role="alert">{{ error }}</p>
  </div>
</template>

<script setup lang="ts">
import { computed, provide, useId } from 'vue'
import { formFieldKey, type FormFieldContext } from '~/composables/useFormField'
import { counterClass, errorClass, hintClass, labelClass, requiredMarkClass } from '~/utils/form-styles'

const props = withDefaults(defineProps<{
  /** Label yang dirender di atas kontrol. */
  label?: string
  /** Keterangan bantu di bawah kontrol. Hilang saat ada error. */
  hint?: string
  /** Pesan kesalahan; menyalakan `aria-invalid` pada kontrol. */
  error?: string
  /** Menampilkan penanda wajib isi pada label. */
  required?: boolean
  /** `id` elemen kontrol. Dibuat otomatis bila kosong. */
  for?: string
  /** Batas karakter; bila diisi, penghitung karakter tampil. */
  maxlength?: number
  /** Panjang isi saat ini, untuk penghitung karakter. */
  length?: number
}>(), {
  label: '',
  hint: '',
  error: '',
  required: false,
  for: '',
  maxlength: undefined,
  length: undefined,
})

const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
const controlId = computed(() => props.for || `admin-field-${uid}`)
const hintId = `${controlId.value}-hint`
const errorId = `${controlId.value}-error`

const invalid = computed(() => Boolean(props.error))
const showCounter = computed(() => props.maxlength != null)
const currentLength = computed(() => props.length ?? 0)

const describedBy = computed(() => {
  if (invalid.value) return errorId
  if (props.hint) return hintId
  return undefined
})

provide<FormFieldContext>(formFieldKey, {
  controlId,
  describedBy,
  invalid,
  required: computed(() => props.required),
})
</script>
