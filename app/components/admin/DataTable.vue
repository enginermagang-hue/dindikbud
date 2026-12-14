<template>
  <div :class="card ? 'rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm' : ''">
    <!--
      Tanpa `overflow-hidden`: kartu tidak boleh memotong popover filter di slot
      `header` (dropdown `absolute` bisa keluar tepi kartu). Pemotongan sudut
      dipindah ke tepi header/tabel/footer masing-masing.
    -->
    <div v-if="hasHeader" :class="headerAreaClass">
      <div class="min-w-0 space-y-3 [&>*]:min-w-0">
        <slot name="header" />
      </div>
    </div>

    <div :class="bodyClass">
      <table :class="['w-full', minWidth]">
        <thead>
          <tr class="bg-[var(--surface-2)]/60">
            <th v-if="selectable" scope="col" class="w-12 px-4 py-3">
              <input
                type="checkbox"
                :class="checkboxClass"
                :checked="allSelected"
                :indeterminate.prop="someSelected"
                aria-label="Pilih semua baris di halaman ini"
                @change="onToggleAll"
              >
            </th>
            <th
              v-for="col in columns"
              :key="col.key"
              scope="col"
              :class="['whitespace-nowrap px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-[var(--text-muted)]',
                       alignClass(col.align), col.width]"
            >
              <slot :name="`header-${col.key}`" :column="col">
                <span :class="col.srOnly ? 'sr-only' : ''">{{ col.label }}</span>
              </slot>
            </th>
          </tr>
        </thead>

        <tbody class="divide-y divide-[var(--border)]">
          <!-- Skeleton: jumlah kolom sama agar tata letak tidak melompat saat data tiba. -->
          <template v-if="loading">
            <tr v-for="i in skeletonRows" :key="`skeleton-${i}`" class="animate-pulse">
              <td v-if="selectable" class="px-4 py-3.5">
                <div class="h-4 w-4 rounded bg-[var(--surface-2)]" />
              </td>
              <td v-for="(col, ci) in columns" :key="col.key" class="px-4 py-3.5">
                <div
                  class="h-3.5 rounded bg-[var(--surface-2)]"
                  :style="{ width: `${45 + (((i + ci) * 13) % 40)}%` }"
                />
              </td>
            </tr>
          </template>

          <template v-else>
            <tr
              v-for="(row, index) in rows"
              :key="keyOf(row, index)"
              :class="['transition-colors hover:bg-[var(--surface-2)]/50',
                       clickable ? 'cursor-pointer' : '', rowClass?.(row) ?? '']"
              @click="clickable && emit('row-click', row)"
            >
              <td v-if="selectable" class="px-4 py-3.5" @click.stop>
                <input
                  type="checkbox"
                  :class="checkboxClass"
                  :checked="isSelected(row)"
                  aria-label="Pilih baris"
                  @change="onToggleRow(row)"
                >
              </td>
              <td v-for="col in columns" :key="col.key" :class="['px-4 py-3.5', alignClass(col.align)]">
                <slot :name="`cell-${col.key}`" :row="row" :index="index" :value="(row as any)?.[col.key]">
                  {{ (row as any)?.[col.key] ?? '—' }}
                </slot>
              </td>
            </tr>

            <tr v-if="!rows.length">
              <td :colspan="colspan" class="p-0">
                <slot name="empty">
                  <AdminEmptyState
                    :has-items="hasItems"
                    :noun="noun"
                    :resettable="resettable"
                    @reset="emit('reset')"
                  />
                </slot>
              </td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>

    <div v-if="hasFooter" :class="footerClass">
      <slot name="footer" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, useSlots } from 'vue'
import { checkboxClass } from '~/utils/form-styles'

export interface DataTableColumn {
  key: string
  label: string
  align?: 'left' | 'center' | 'right'
  /** Class lebar kolom, mis. `w-[92px]`. */
  width?: string
  /** Sembunyikan label visual, sisakan untuk pembaca layar. */
  srOnly?: boolean
}

/**
 * Tabel data admin dengan gaya seragam.
 *
 * Struktur (card, thead, hover baris, empty state, skeleton) diurus di sini;
 * isi sel diurus halaman lewat slot `cell-{key}`. Abstraksi sengaja dibuat
 * tipis karena sel admin sangat beragam: badge, thumbnail, dropdown aksi,
 * input urutan, dan drag handle.
 */
const props = withDefaults(defineProps<{
  columns: DataTableColumn[]
  rows: any[]
  /** Properti (atau fungsi) penentu key baris. */
  rowKey?: string | ((row: any) => string | number)
  /** Tampilkan skeleton alih-alih baris. */
  loading?: boolean
  /** Bungkus dengan kartu (border + radius + bayangan). */
  card?: boolean
  /** Class lebar minimum tabel, mis. `min-w-[900px]`. */
  minWidth?: string
  /** Tampilkan kolom checkbox. */
  selectable?: boolean
  /** Baris terpilih; dipakai bersama `update:selected`. */
  selected?: Set<string | number>
  /** Baris bisa diklik (memancarkan `row-click`). */
  clickable?: boolean
  /** Sumber data berisi baris — membedakan "belum ada" vs "tidak ada hasil". */
  hasItems?: boolean
  /** Kata benda untuk teks empty state. */
  noun?: string
  /** Teruskan tombol bersihkan filter ke empty state. */
  resettable?: boolean
  /** Class tambahan per baris (mis. state drag). */
  rowClass?: (row: any) => string
  /** Jumlah baris skeleton saat memuat. */
  skeletonRows?: number
  /**
   * Paksa tampil/sembunyi area `header`. Default mengikuti ada/tidaknya slot,
   * jadi slot kosong bersyarat tidak menyisakan strip padding + garis.
   */
  header?: boolean
  /** Padding area `header`. `none` untuk halaman yang mengatur padding sendiri. */
  headerPadding?: 'sm' | 'md' | 'none'
  /** Garis pemisah di bawah `header`. */
  headerDivided?: boolean
  /** Class tambahan untuk area `header` (mis. latar atau radius khusus). */
  headerClass?: string
}>(), {
  rowKey: 'id',
  loading: false,
  card: true,
  minWidth: 'min-w-[720px]',
  selectable: false,
  selected: undefined,
  clickable: false,
  hasItems: true,
  noun: 'data',
  resettable: false,
  rowClass: undefined,
  skeletonRows: 5,
  header: undefined,
  headerPadding: 'md',
  headerDivided: true,
  headerClass: undefined,
})

const emit = defineEmits<{
  (e: 'row-click', row: any): void
  (e: 'update:selected', value: Set<string | number>): void
  (e: 'reset'): void
}>()

const slots = useSlots()

const hasHeader = computed(() => props.header ?? Boolean(slots.header))
const hasFooter = computed(() => Boolean(slots.footer))

/** Padding header ditulis literal agar terbaca pemindai `@source` Tailwind v4. */
const headerPaddingClass = computed(() => {
  if (props.headerPadding === 'none') return ''
  if (props.headerPadding === 'sm') return 'p-3'
  return 'p-4 lg:p-5'
})

const headerAreaClass = computed(() => [
  headerPaddingClass.value,
  props.headerDivided ? 'border-b border-[var(--border)]' : '',
  props.card && hasHeader.value ? 'rounded-t-2xl' : '',
  props.headerClass ?? '',
].filter(Boolean).join(' '))

/**
 * Sudut tabel mengikuti elemen tetangga: hanya sisi yang benar-benar menjadi
 * tepi kartu yang dipotong, supaya `overflow-x-auto` tetap bekerja.
 */
const bodyClass = computed(() => [
  'max-w-full overflow-x-auto',
  props.card && !hasHeader.value ? 'rounded-t-2xl' : '',
  props.card && !hasFooter.value ? 'rounded-b-2xl' : '',
].filter(Boolean).join(' '))

const footerClass = computed(() => [
  'border-t border-[var(--border)]',
  props.card ? 'rounded-b-2xl' : '',
].filter(Boolean).join(' '))

const colspan = computed(() => props.columns.length + (props.selectable ? 1 : 0))

const selectedSet = computed(() => props.selected ?? new Set<string | number>())

const allSelected = computed(() =>
  props.rows.length > 0 && props.rows.every(row => selectedSet.value.has(keyOf(row))))

const someSelected = computed(() =>
  props.rows.some(row => selectedSet.value.has(keyOf(row))) && !allSelected.value)

function alignClass(align?: DataTableColumn['align']) {
  if (align === 'right') return 'text-right'
  if (align === 'center') return 'text-center'
  return 'text-left'
}

function keyOf(row: any, index = 0): string | number {
  if (typeof props.rowKey === 'function') return props.rowKey(row)
  const key = row?.[props.rowKey]
  return key ?? index
}

function isSelected(row: any) {
  return selectedSet.value.has(keyOf(row))
}

function onToggleRow(row: any) {
  // Selalu ganti Set baru: mutasi Set tidak selalu memicu reaktivitas.
  const next = new Set(selectedSet.value)
  const key = keyOf(row)
  if (next.has(key)) next.delete(key)
  else next.add(key)
  emit('update:selected', next)
}

function onToggleAll(event: Event) {
  const checked = (event.target as HTMLInputElement).checked
  const next = new Set(selectedSet.value)
  for (const row of props.rows) {
    const key = keyOf(row)
    if (checked) next.add(key)
    else next.delete(key)
  }
  emit('update:selected', next)
}
</script>
