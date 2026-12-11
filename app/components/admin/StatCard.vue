<template>
  <div class="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm lg:p-5">
    <div class="flex items-start justify-between gap-2">
      <div class="text-[11px] font-semibold uppercase tracking-widest text-[var(--text-muted)]">
        {{ label }}
      </div>
      <slot name="icon" />
    </div>

    <div class="mt-1 text-[22px] font-bold leading-none" :class="statusTextClass[tone]">
      <slot>{{ value }}</slot>
    </div>

    <div v-if="hint || $slots.hint" class="mt-1.5 text-[11.5px] text-[var(--text-muted)]">
      <slot name="hint">{{ hint }}</slot>
    </div>
  </div>
</template>

<script setup lang="ts">
import { statusTextClass, type StatusTone } from '~/utils/status'

/**
 * Kartu statistik ringkas: label kecil berhuruf kapital, angka besar, keterangan.
 *
 * Menggantikan 20 instance markup yang sama di 5 halaman admin.
 */
withDefaults(defineProps<{
  label: string
  value?: string | number
  hint?: string
  /** Warna angka. `neutral` memakai warna teks tema. */
  tone?: StatusTone
}>(), {
  value: '',
  hint: '',
  tone: 'neutral',
})
</script>
