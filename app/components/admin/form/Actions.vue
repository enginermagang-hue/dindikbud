<template>
  <div :class="actionBarClass">
    <p v-if="error" class="mr-auto text-[12px] text-red-500" role="alert">{{ error }}</p>
    <p v-else-if="status" class="mr-auto text-[12px] text-[var(--text-muted)]">{{ status }}</p>

    <AdminFormButton variant="secondary" :disabled="saving" @click="emit('cancel')">
      {{ cancelText }}
    </AdminFormButton>

    <AdminFormButton
      v-if="showSave"
      :loading="saving"
      :disabled="disabled"
      @click="emit('save')"
    >
      {{ saving ? savingText : saveText }}
    </AdminFormButton>
  </div>
</template>

<script setup lang="ts">
import { actionBarClass } from '~/utils/form-styles'

withDefaults(defineProps<{
  /** Menampilkan spinner dan menonaktifkan kedua tombol. */
  saving?: boolean
  /** Menonaktifkan tombol simpan tanpa status memproses (mis. validasi gagal). */
  disabled?: boolean
  /** Pesan kesalahan; tampil di kiri baris aksi. */
  error?: string
  /** Teks status netral; tampil bila tidak ada error. */
  status?: string
  saveText?: string
  savingText?: string
  cancelText?: string
  /** Menyembunyikan tombol simpan (mis. modal yang hanya menampilkan data). */
  showSave?: boolean
}>(), {
  saving: false,
  disabled: false,
  error: '',
  status: '',
  saveText: 'Simpan',
  savingText: 'Menyimpan...',
  cancelText: 'Batal',
  showSave: true,
})

const emit = defineEmits<{
  (e: 'save'): void
  (e: 'cancel'): void
}>()
</script>
