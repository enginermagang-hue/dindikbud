<template>
  <span :class="['inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold', statusToneClass[tone]]">
    <span
      v-if="dot"
      :class="['h-1.5 w-1.5 shrink-0 rounded-full', statusDotClass[tone], dot === 'pulse' ? 'animate-pulse' : '']"
      aria-hidden="true"
    />
    <slot>{{ text }}</slot>
  </span>
</template>

<script setup lang="ts">
import {
  resolveStatusLabel,
  resolveStatusTone,
  statusDotClass,
  statusToneClass,
  type StatusTone,
} from '~/utils/status'

/**
 * Badge status dengan peta warna terpusat (`utils/status.ts`).
 *
 * Menggantikan `statusClass()` yang ditulis ulang di 10 halaman admin.
 */
const props = withDefaults(defineProps<{
  status?: string | null
  /** Paksa tone tertentu, mengabaikan pemetaan dari `status`. */
  tone?: StatusTone
  /** Label eksplisit; default diturunkan dari `status`. */
  label?: string
  /** Peta label kustom per halaman, mis. `{ draft: 'Draf' }`. */
  labels?: Record<string, string>
  /** `true` = titik statis, `pulse` = titik berdenyut untuk status aktif. */
  dot?: boolean | 'pulse'
}>(), {
  status: '',
  tone: undefined,
  label: '',
  labels: undefined,
  dot: false,
})

const tone = computed<StatusTone>(() => props.tone ?? resolveStatusTone(props.status))
const text = computed(() => props.label || resolveStatusLabel(props.status, props.labels))
</script>
