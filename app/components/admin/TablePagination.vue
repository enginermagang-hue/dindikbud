<template>
  <div class="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
    <div class="flex items-center gap-2">
      <select
        :value="pageSize"
        class="h-8 rounded-lg border border-[var(--border)] bg-[var(--surface-2)] px-2 text-[12.5px] text-[var(--text)] transition-all focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
        aria-label="Jumlah baris per halaman"
        @change="onPageSize"
      >
        <option v-for="n in pageSizeOptions" :key="n" :value="n">{{ n }}</option>
      </select>
      <span class="text-[12.5px] text-[var(--text-muted)]">
        Halaman {{ page }} dari {{ totalPages }} &middot; {{ total }} hasil
      </span>
    </div>

    <div class="flex items-center gap-1">
      <button type="button" :disabled="page <= 1" :class="navClass" @click="emit('update:page', page - 1)">
        Prev
      </button>
      <button
        v-for="p in numbers"
        :key="p"
        type="button"
        :aria-current="p === page ? 'page' : undefined"
        :class="['h-8 w-8 rounded-lg text-[12.5px] font-medium transition-colors',
                 p === page
                   ? 'bg-blue-600 text-white shadow-sm'
                   : 'border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)] hover:bg-[var(--border)]']"
        @click="emit('update:page', p)"
      >
        {{ p }}
      </button>
      <button type="button" :disabled="page >= totalPages" :class="navClass" @click="emit('update:page', page + 1)">
        Next
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { pageNumbersOf, totalPagesOf } from '~/utils/pagination'

/**
 * Kontrol pagination tabel admin.
 *
 * `page` dan `pageSize` memakai `v-model` eksplisit (`update:page` /
 * `update:pageSize`). `v-model.number` tidak berfungsi pada komponen, jadi
 * konversi angka dilakukan manual di `onPageSize` — inilah sumber bug
 * `pageSize` menjadi string di halaman berita.
 */
const props = withDefaults(defineProps<{
  page: number
  pageSize: number
  /** Jumlah baris setelah difilter. */
  total: number
  pageSizeOptions?: number[]
}>(), {
  pageSizeOptions: () => [5, 10, 25],
})

const emit = defineEmits<{
  (e: 'update:page', v: number): void
  (e: 'update:pageSize', v: number): void
}>()

const totalPages = computed(() => totalPagesOf(props.total, props.pageSize))
const numbers = computed(() => pageNumbersOf(props.page, totalPages.value))

const navClass = 'h-8 px-3 rounded-lg border border-[var(--border)] bg-[var(--surface-2)] text-[12.5px] font-medium text-[var(--text)] transition-colors hover:bg-[var(--border)] disabled:opacity-40 disabled:cursor-not-allowed'

function onPageSize(event: Event) {
  emit('update:pageSize', Number((event.target as HTMLSelectElement).value))
  // Halaman 1 mencegah posisi di luar rentang setelah ukuran berubah.
  emit('update:page', 1)
}
</script>
