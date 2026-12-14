<template>
  <select
    :id="selectId"
    ref="selectEl"
    :value="displayValue"
    :class="controlClass(size, invalid ? 'invalid' : 'neutral', 'cursor-pointer')"
    :aria-invalid="invalid || undefined"
    :aria-describedby="describedBy"
    :aria-required="required || undefined"
    v-bind="selectAttrs"
    @change="onChange"
  >
    <option v-if="placeholder" value="" disabled>{{ placeholder }}</option>
    <template v-if="options?.length">
      <option v-for="opt in options" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
    </template>
    <slot v-else />
  </select>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, onUpdated, ref, useAttrs, watch } from 'vue'
import { useFormField } from '~/composables/useFormField'
import {
  controlClass,
  selectToggleSelector,
  type ControlSize,
  type SelectOption,
} from '~/utils/form-styles'
import {
  buildSelectConfig,
  countSearchableOptions,
  DEFAULT_SEARCH_EMPTY_TEXT,
  DEFAULT_SEARCH_PLACEHOLDER,
  DEFAULT_SEARCH_THRESHOLD,
  resolveModelValue,
  type SelectModelModifiers,
} from '~/utils/preline-select'

/**
 * Select admin dengan Preline advanced select.
 *
 * `<select>` native tetap sumber data: ia dirender penuh (SSR, fallback,
 * `name`, `disabled`, `@change`) lalu Preline menyembunyikannya dan membangun
 * toggle + dropdown sendiri. Karena itu `class`, `id`, dan `aria-*` dipindah
 * ke elemen buatan Preline; kalau Preline gagal dimuat, select native tampil
 * apa adanya tanpa error.
 */

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<{
  /** Daftar opsi terstruktur. Bila kosong, pakai slot `<option>` manual. */
  options?: SelectOption[]
  /** Label opsi kosong/placeholder. */
  placeholder?: string
  size?: ControlSize
  /**
   * Jumlah opsi minimum yang memunculkan kolom pencarian.
   * `0` mematikan pencarian sepenuhnya.
   */
  searchThreshold?: number
  /** Placeholder input pencarian di dalam dropdown. */
  searchPlaceholder?: string
  /** Teks saat pencarian tidak menemukan opsi. */
  searchNoResultText?: string
}>(), {
  options: undefined,
  placeholder: '',
  size: 'md',
  searchThreshold: DEFAULT_SEARCH_THRESHOLD,
  searchPlaceholder: DEFAULT_SEARCH_PLACEHOLDER,
  searchNoResultText: DEFAULT_SEARCH_EMPTY_TEXT,
})

const [model, modelModifiers] = defineModel<string | number | null>()

const field = useFormField()
const controlId = computed(() => field?.controlId.value)
const describedBy = computed(() => field?.describedBy.value)
const invalid = computed(() => field?.invalid.value ?? false)
const required = computed(() => field?.required.value ?? false)

const attrs = useAttrs()
const selectEl = ref<HTMLSelectElement | null>(null)
/** `true` setelah Preline berhasil membangun toggle; `id` pindah ke toggle. */
const prelineActive = ref(false)

/**
 * `class` milik pemanggil (`w-auto`, `max-w-[180px]`, `mb-4`, ...) menempel ke
 * wrapper Preline, bukan ke `<select>` yang disembunyikan. Tanpa ini semua
 * select filter akan melebar penuh.
 */
const wrapperClasses = computed(() => {
  const cls = attrs.class
  if (!cls) return undefined
  return Array.isArray(cls) ? cls.filter(Boolean).join(' ') : String(cls)
})

/**
 * Atribut yang tetap menempel di `<select>` native.
 *
 * `onChange` dilepas karena ditangani `onChange` di bawah — kalau ikut
 * ter-bind, handler pemanggil berjalan sebelum `v-model` ter-update sehingga
 * membaca nilai lama.
 *
 * `class` sengaja tetap ada: saat Preline gagal dimuat select native yang
 * tampil, dan `w-auto`/`max-w-[180px]` harus tetap berlaku. Salinan class yang
 * sama juga dipasang di wrapper Preline.
 */
const selectAttrs = computed(() => {
  const { id: _id, onChange: _onChange, required, ...rest } = attrs

  // `required` hanya dicabut saat Preline aktif: `<select>` yang disembunyikan
  // tidak bisa difokuskan, dan Chrome menolak submit dengan pesan "An invalid
  // form control is not focusable". Kewajiban isi tetap diumumkan lewat
  // `aria-required` pada toggle. Bila Preline gagal dimuat, select native
  // kembali memakai validasi bawaannya.
  if (prelineActive.value) return rest
  return required === undefined ? rest : { ...rest, required }
})

/**
 * `id` elemen native.
 *
 * Saat Preline aktif, `<select>` disembunyikan dan `id` harus menunjuk toggle
 * (dua elemen ber-`id` sama tidak valid, dan `<label for>` harus memfokuskan
 * kontrol yang terlihat). Bila Preline tidak aktif, `id` tetap di select.
 */
const selectId = computed(() => {
  if (prelineActive.value) return undefined
  return controlId.value ?? (typeof attrs.id === 'string' ? attrs.id : undefined)
})

const displayValue = computed(() => (model.value == null ? '' : model.value))

/** `value` apa adanya dari `<select>`, dipakai untuk sinkronisasi awal. */
function currentValue(): string {
  return model.value == null ? '' : String(model.value)
}

function hasOption(el: HTMLSelectElement, value: string): boolean {
  return Array.from(el.options).some(option => option.value === value)
}

/* -------------------------------------------------------------------------- */
/* Preline lifecycle                                                          */
/* -------------------------------------------------------------------------- */

interface HSSelectInstance {
  setValue: (value: string) => void
  destroy: () => void
}

type HSSelectConstructor = new (el: HTMLElement, config: unknown) => HSSelectInstance

let HSSelectCtor: HSSelectConstructor | null = null
let instance: HSSelectInstance | null = null
let initToken = 0
let observer: MutationObserver | null = null
let reinitPending = false
let lastSignature = ''
let appliedWrapperClasses = new Set<string>()

/**
 * Muat Preline secara lazy di client.
 *
 * Import statis akan menjalankan `preline` saat SSR (modulnya menyentuh
 * `window`), jadi kelasnya diambil dinamis. `preline` sudah dimuat plugin
 * klien, sehingga import ini memakai modul yang sama (tidak menambah chunk).
 */
async function loadHSSelect(): Promise<HSSelectConstructor | null> {
  if (HSSelectCtor) return HSSelectCtor
  try {
    const mod = await import('preline') as unknown as { HSSelect?: HSSelectConstructor }
    HSSelectCtor = mod.HSSelect ?? null
  }
  catch {
    // Preline tidak tersedia (mis. lingkungan tes): biarkan select native.
    HSSelectCtor = null
  }
  return HSSelectCtor
}

/**
 * Lepas instance Preline dan kembalikan `<select>` ke posisi semula.
 *
 * `destroy()` Preline menghapus `.hs-select` **pertama** yang ditemukan di
 * induk wrapper, bukan wrapper miliknya sendiri. Di halaman admin banyak
 * select berbagi satu container (baris filter), jadi memanggil `destroy()`
 * langsung bisa menghapus wrapper select lain. Wrapper dipindah ke elemen
 * sementara lebih dulu supaya `querySelector('.hs-select')` hanya menemukan
 * wrapper ini.
 */
function teardown() {
  const el = selectEl.value
  const wrapper = el?.closest<HTMLElement>('.hs-select') ?? null

  if (instance && wrapper?.isConnected && wrapper.parentElement) {
    const parent = wrapper.parentElement
    const anchor = wrapper.nextSibling
    const sandbox = document.createElement('div')

    // Memindahkan wrapper ikut memindahkan `<select>` di dalamnya.
    sandbox.appendChild(wrapper)

    try {
      instance.destroy()
    }
    catch {
      // Biarkan pembersihan manual di bawah menutupi kegagalan.
    }
    instance = null

    if (anchor && anchor.parentElement === parent) parent.insertBefore(el!, anchor)
    else parent.appendChild(el!)
  }
  else {
    instance = null
    // Wrapper yatim (destroy() gagal / tidak pernah terbentuk): buang manual.
    if (el && wrapper?.isConnected) {
      wrapper.parentElement?.insertBefore(el, wrapper)
      wrapper.remove()
    }
  }

  if (el) {
    el.classList.remove('hidden')
    el.style.display = ''
    el.removeAttribute('aria-hidden')
    el.removeAttribute('tabindex')
  }

  prelineActive.value = false
}

/** Salin `id` dan `aria-*` ke toggle buatan Preline. */
function decorateToggle(el: HTMLSelectElement) {
  const toggle = el.closest('.hs-select')?.querySelector<HTMLElement>(selectToggleSelector)
  if (!toggle) return

  // `AdminFormField` memberi `controlId`; di luar field, `id` dari pemanggil
  // tetap harus menunjuk toggle karena `<select>` disembunyikan.
  const id = controlId.value ?? (typeof attrs.id === 'string' ? attrs.id : undefined)
  if (id) toggle.id = id
  else toggle.removeAttribute('id')

  if (describedBy.value) toggle.setAttribute('aria-describedby', describedBy.value)
  else toggle.removeAttribute('aria-describedby')

  if (invalid.value) toggle.setAttribute('aria-invalid', 'true')
  else toggle.removeAttribute('aria-invalid')

  if (required.value) toggle.setAttribute('aria-required', 'true')
  else toggle.removeAttribute('aria-required')

  const label = attrs['aria-label']
  if (typeof label === 'string') toggle.setAttribute('aria-label', label)
  else toggle.removeAttribute('aria-label')

  const labelledBy = attrs['aria-labelledby']
  if (typeof labelledBy === 'string') toggle.setAttribute('aria-labelledby', labelledBy)
  else toggle.removeAttribute('aria-labelledby')

  toggle.setAttribute('aria-haspopup', 'listbox')

  // Preline hanya memelihara `aria-expanded` bila atributnya sudah ada, tapi
  // fungsi ini berjalan pada setiap render. Jangan menimpa nilai yang sedang
  // dikelola Preline saat dropdown terbuka.
  if (!toggle.hasAttribute('aria-expanded')) toggle.setAttribute('aria-expanded', 'false')

  if (el.hasAttribute('disabled')) toggle.setAttribute('aria-disabled', 'true')
  else toggle.removeAttribute('aria-disabled')

  // `required` dicabut dari `<select>` saat Preline aktif (lihat `selectAttrs`),
  // jadi status wajib-isi dibaca dari atribut asli pemanggil.
  if (required.value || attrs.required !== undefined) toggle.setAttribute('aria-required', 'true')
}

/** Dorong nilai model ke Preline tanpa memicu `change` native. */
function syncFromModel() {
  const el = selectEl.value
  if (!el || !instance) return

  const value = currentValue()
  // `setValue` Preline menandai `<option>` terpilih tanpa cek null; nilai yang
  // tidak ada di daftar opsi akan membuatnya melempar.
  if (!hasOption(el, value)) return

  instance.setValue(value)
}

/**
 * Sidik jari daftar opsi, tidak peka urutan.
 *
 * Preline memindahkan `<option>` (memilih ulang node yang sama) saat membangun
 * dropdown maupun saat `setValue()`. Tanpa sidik jari, MutationObserver akan
 * menganggap setiap init sebagai "opsi berubah" lalu init ulang selamanya.
 * Dengan sidik jari, hanya penambahan/penghapusan/perubahan label yang lolos.
 */
function optionSignature(el: HTMLSelectElement): string {
  return Array.from(el.options)
    .map(option => `${option.value}\u0001${option.textContent?.trim() ?? ''}\u0001${option.disabled ? 1 : 0}`)
    .sort()
    .join('\u0002')
}

/** Bangun ulang select Preline dari `<select>` yang sekarang. */
async function initSelect() {
  const token = ++initToken
  teardown()

  const el = selectEl.value
  if (!el) return

  const Ctor = await loadHSSelect()
  if (!Ctor || token !== initToken) return

  const live = selectEl.value
  if (!live) return

  // `<select>` native tidak perlu diumumkan pembaca layar saat Preline aktif;
  // toggle hasil build yang menjadi kontrol sebenarnya.
  live.setAttribute('aria-hidden', 'true')
  live.tabIndex = -1

  const optionCount = countSearchableOptions(
    Array.from(live.options, option => ({ value: option.value })),
  )

  lastSignature = optionSignature(live)
  // Wrapper baru dibangun Preline dan sudah membawa class pemanggil, jadi
  // catat itu supaya `applyWrapperClasses` tidak menambah/menghapus ulang.
  appliedWrapperClasses = new Set(
    (wrapperClasses.value ?? '').split(/\s+/).filter(Boolean),
  )

  try {
    instance = new Ctor(live, buildSelectConfig({
      size: props.size,
      tone: invalid.value ? 'invalid' : 'neutral',
      placeholder: props.placeholder || 'Pilih…',
      optionCount,
      searchThreshold: props.searchThreshold,
      searchPlaceholder: props.searchPlaceholder,
      searchNoResultText: props.searchNoResultText,
      wrapperClasses: wrapperClasses.value,
    }))
  }
  catch {
    // Preline gagal membangun DOM (mis. lingkungan tanpa layout): pakai native.
    instance = null
    teardown()
    return
  }

  // Set sebelum `decorateToggle` supaya `id` dicabut dari `<select>` pada
  // render berikutnya dan tidak sempat duplikat dengan `id` toggle.
  prelineActive.value = true
  decorateToggle(live)
  syncFromModel()
}

/**
 * Jadwalkan init ulang sekali per tick, hanya bila daftar opsi benar-benar
 * berubah. Jumlah opsi menentukan `hasSearch`, dan Preline tidak punya API
 * untuk menyegarkan toggle setelah opsi ditambah/dihapus.
 */
function scheduleReinit() {
  if (reinitPending) return
  reinitPending = true
  void nextTick().then(() => {
    reinitPending = false
    const el = selectEl.value
    if (!el || !instance) return
    if (optionSignature(el) === lastSignature) return
    void initSelect()
  })
}

/**
 * Amati perubahan daftar opsi di dalam `<select>`.
 *
 * MutationObserver dipakai (bukan `watch` slot) karena isi slot tidak bisa
 * dibaca reaktif: `<option>` bisa datang dari `v-for`, `:options` async, atau
 * markup manual.
 */
function startOptionObserver() {
  const el = selectEl.value
  if (!el || typeof MutationObserver === 'undefined') return

  observer?.disconnect()
  observer = new MutationObserver(() => scheduleReinit())
  observer.observe(el, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: ['value', 'disabled', 'label'],
  })
}

onMounted(() => {
  void initSelect()
  startOptionObserver()
})

onBeforeUnmount(() => {
  initToken++
  observer?.disconnect()
  observer = null
  teardown()
})

/* -------------------------------------------------------------------------- */
/* Sinkronisasi                                                               */
/* -------------------------------------------------------------------------- */

watch(model, () => {
  if (!instance) return
  syncFromModel()
})

watch(
  () => [
    props.size,
    props.placeholder,
    props.searchThreshold,
    props.searchPlaceholder,
    props.searchNoResultText,
    // `invalid` mengubah class toggle (cincin merah), jadi perlu build ulang.
    invalid.value,
    wrapperClasses.value,
  ],
  () => {
    if (instance) void initSelect()
  },
)

// Perubahan `required`/`aria-describedby` hanya menyentuh atribut toggle;
// tidak perlu membangun ulang seluruh dropdown.
watch(
  () => [required.value, describedBy.value],
  () => {
    const el = selectEl.value
    if (el && instance) decorateToggle(el)
  },
)

/**
 * `class`/`aria-label`/`disabled` datang lewat `$attrs`, yang tidak bisa
 * di-`watch` dengan andal (objeknya dimutasi, bukan diganti). Setelah setiap
 * render, tempel ulang ke toggle/wrapper buatan Preline.
 */
onUpdated(() => {
  const el = selectEl.value
  if (!el || !instance) return
  applyWrapperClasses(el)
  decorateToggle(el)
})

function applyWrapperClasses(el: HTMLSelectElement) {
  const wrapper = el.closest<HTMLElement>('.hs-select')
  if (!wrapper) return

  const next = new Set((wrapperClasses.value ?? '').split(/\s+/).filter(Boolean))
  const prev = appliedWrapperClasses

  prev.forEach((cls) => {
    if (!next.has(cls)) wrapper.classList.remove(cls)
  })
  next.forEach((cls) => {
    if (!prev.has(cls)) wrapper.classList.add(cls)
  })

  appliedWrapperClasses = next
}

function onChange(event: Event) {
  const el = event.target as HTMLSelectElement
  const option = el.options[el.selectedIndex] as (HTMLOptionElement & { _value?: unknown }) | undefined

  // Vue menyimpan nilai non-string (`:value="10"`) di `option._value`.
  const domValue = option && option._value !== undefined ? { value: option._value } : null

  model.value = resolveModelValue(
    el.value,
    props.options,
    (modelModifiers ?? {}) as SelectModelModifiers,
    domValue,
  )

  // Handler `@change` pemanggil dijalankan setelah model ter-update, supaya
  // `@change="applyRange"` membaca nilai baru dari `v-model`.
  const handler = attrs.onChange
  if (Array.isArray(handler)) handler.forEach(fn => fn(event))
  else if (typeof handler === 'function') handler(event)
}
</script>
