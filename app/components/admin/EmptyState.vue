<template>
  <div :class="wrapperClass">
    <div class="mx-auto grid h-10 w-10 place-items-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)]">
      <slot name="icon">
        <svg
          class="h-4 w-4"
          xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"
        >
          <circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" />
        </svg>
      </slot>
    </div>

    <p class="mt-2.5 text-[14px] font-medium text-[var(--text)]">{{ displayTitle }}</p>
    <p class="mt-1 text-[12.5px] text-[var(--text-muted)]">{{ displayHint }}</p>

    <button
      v-if="$slots.action || resettable"
      type="button"
      class="mt-3 text-[12px] font-semibold text-blue-600 hover:underline underline-offset-2 dark:text-blue-400"
      @click="emit('reset')"
    >
      <slot name="action">Bersihkan filter</slot>
    </button>
  </div>
</template>

<script setup lang="ts">
/**
 * Keadaan kosong untuk tabel maupun grid.
 *
 * Teks dibedakan antara "belum ada data sama sekali" dan "ada data tapi tidak
 * lolos filter" — perbedaan yang sebelumnya hilang di beberapa halaman.
 */
const props = withDefaults(defineProps<{
  /** `true` bila sumber data berisi baris (berarti filter yang mengosongkan). */
  hasItems?: boolean
  /** Kata benda untuk teks bawaan, mis. `pengaduan`. */
  noun?: string
  /** Varian kartu putus-putus untuk grid/list, bukan di dalam `<table>`. */
  block?: boolean
  /** Tampilkan tombol bersihkan filter. */
  resettable?: boolean
  /** Judul kustom; default diturunkan dari `hasItems` + `noun`. */
  title?: string
  /** Keterangan kustom. */
  hint?: string
}>(), {
  hasItems: true,
  noun: 'data',
  block: false,
  resettable: false,
  title: '',
  hint: '',
})

const emit = defineEmits<{ (e: 'reset'): void }>()

const wrapperClass = computed(() => (props.block
  ? 'rounded-xl border border-dashed border-[var(--border)] bg-[var(--surface-2)] px-4 py-10 text-center'
  : 'px-4 py-10 text-center'))

const displayTitle = computed(() => {
  if (props.title) return props.title
  return props.hasItems ? 'Tidak ada hasil' : `Belum ada ${props.noun}`
})

const displayHint = computed(() => {
  if (props.hint) return props.hint
  if (props.hasItems) return 'Coba ubah kata kunci pencarian atau filter.'
  const cap = props.noun.charAt(0).toUpperCase() + props.noun.slice(1)
  return `${cap} akan tampil di sini setelah ditambahkan.`
})
</script>
