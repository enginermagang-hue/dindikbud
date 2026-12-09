import type { ComputedRef, InjectionKey } from 'vue'

/**
 * Konteks yang dibagikan `AdminFormField` ke kontrol di dalamnya.
 *
 * Tujuannya satu: label, hint, dan pesan error yang dirender field harus
 * terhubung ke elemen kontrol lewat `id`/`for` dan `aria-describedby` tanpa
 * pemanggil harus menyambungkannya sendiri.
 */
export interface FormFieldContext {
  controlId: ComputedRef<string>
  describedBy: ComputedRef<string | undefined>
  invalid: ComputedRef<boolean>
  required: ComputedRef<boolean>
}

export const formFieldKey: InjectionKey<FormFieldContext> = Symbol('AdminFormField')

/** Diambil kontrol form; `null` bila dipakai di luar `AdminFormField`. */
export function useFormField(): FormFieldContext | null {
  return inject(formFieldKey, null)
}
