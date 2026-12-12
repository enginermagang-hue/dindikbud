import { onMounted, onUnmounted, ref, watch, type Ref } from 'vue'

export interface DraftAutosaveOptions<T> {
  /**
   * Kunci penyimpanan. Wajib fungsi agar bisa berubah setelah simpan pertama
   * (halaman baru: `berita-draft:new` → `berita-draft:12`).
   */
  key: () => string
  /** Data yang disimpan. Dipanggil ulang setiap perubahan reaktif di dalamnya. */
  snapshot: () => T
  /** Mengembalikan data draft ke state form. */
  onRestore: (data: T) => void
  /** Jeda debounce dalam milidetik. */
  delay?: number
}

export interface DraftAutosaveReturn<T> {
  /** Waktu penyimpanan lokal terakhir; `null` bila belum pernah. */
  savedAt: Ref<Date | null>
  /** Ada draft lokal yang berbeda dari kondisi form saat ini. */
  hasDraft: Ref<boolean>
  /** Waktu draft yang ditemukan saat mount. */
  draftSavedAt: Ref<Date | null>
  /** Sedang menulis ke `localStorage`. */
  saving: Ref<boolean>
  /** Ada perubahan yang belum tersimpan ke server. */
  isDirty: Ref<boolean>
  /** Pulihkan draft yang ditemukan. */
  restore: () => void
  /** Buang draft lokal. */
  discard: () => void
  /** Hapus draft setelah simpan ke server berhasil. */
  clear: () => void
  /**
   * Tetapkan kondisi saat ini sebagai baseline "belum berubah". Dipakai setelah
   * hidrasi data server di mode edit agar tidak dianggap ketikan pengguna.
   */
  markClean: () => void
}

interface StoredDraft<T> {
  savedAt: string
  data: T
}

const STORAGE_PREFIX = 'berita-draft:'

/**
 * Autosave draft berita ke `localStorage`.
 *
 * Sebelumnya `BeritaForm` menampilkan "Draft tersimpan otomatis" tanpa pernah
 * menyimpan apa pun — refresh menghapus seluruh pekerjaan pengguna. Composable
 * ini membuat klaim itu benar: snapshot di-debounce ke `localStorage`, draft
 * yang ditemukan saat mount ditawarkan untuk dipulihkan, dan navigasi keluar
 * dikonfirmasi selama masih ada perubahan yang belum disimpan.
 *
 * Catatan: hanya menyimpan ke perangkat, bukan ke server. Karena itu indikator
 * di UI menyebut "tersimpan lokal", bukan "tersimpan".
 */
export function useDraftAutosave<T>(opts: DraftAutosaveOptions<T>): DraftAutosaveReturn<T> {
  const delay = opts.delay ?? 1500

  const savedAt = ref<Date | null>(null)
  const draftSavedAt = ref<Date | null>(null)
  const hasDraft = ref(false)
  const saving = ref(false)
  const isDirty = ref(false)

  let timer: ReturnType<typeof setTimeout> | null = null
  let stored: StoredDraft<T> | null = null
  let ready = false
  /**
   * Snapshot saat mount. Dipakai untuk membedakan "pengguna mengetik" dari
   * hidrasi data server di mode edit — tanpa ini, membuka halaman edit langsung
   * menulis draft lokal yang identik dengan data server.
   */
  let baseline = ''

  function storageKey() {
    return `${STORAGE_PREFIX}${opts.key()}`
  }

  function read(): StoredDraft<T> | null {
    if (!import.meta.client) return null
    try {
      const raw = window.localStorage.getItem(storageKey())
      if (!raw) return null
      const parsed = JSON.parse(raw) as StoredDraft<T>
      if (!parsed || typeof parsed !== 'object' || !parsed.data) return null
      return parsed
    } catch {
      return null
    }
  }

  function write() {
    if (!import.meta.client || !ready) return
    // Jangan timpa draft yang belum diputuskan pengguna (Pulihkan/Buang).
    if (hasDraft.value) return
    // Hidrasi data server bisa memicu watcher sebelum baseline diperbarui;
    // snapshot yang identik dengan baseline bukan pekerjaan pengguna.
    if (JSON.stringify(opts.snapshot()) === baseline) return
    saving.value = true
    try {
      const payload: StoredDraft<T> = { savedAt: new Date().toISOString(), data: opts.snapshot() }
      window.localStorage.setItem(storageKey(), JSON.stringify(payload))
      savedAt.value = new Date(payload.savedAt)
      baseline = JSON.stringify(payload.data)
      isDirty.value = false
    } catch {
      // Kuota penuh / mode privat: jangan berbohong bahwa sudah tersimpan.
      savedAt.value = null
    } finally {
      saving.value = false
    }
  }

  function schedule() {
    // Sebelum mount, perubahan hanya berasal dari hidrasi data server.
    if (!ready) return
    if (JSON.stringify(opts.snapshot()) === baseline) return
    isDirty.value = true
    // Draft lama yang belum diputuskan tidak boleh ditimpa ketikan baru.
    if (hasDraft.value) return
    if (timer) clearTimeout(timer)
    timer = setTimeout(write, delay)
  }

  function clearTimer() {
    if (timer) {
      clearTimeout(timer)
      timer = null
    }
  }

  function clear() {
    clearTimer()
    if (import.meta.client) {
      try {
        window.localStorage.removeItem(storageKey())
      } catch {}
    }
    savedAt.value = null
    draftSavedAt.value = null
    hasDraft.value = false
    isDirty.value = false
  }

  function restore() {
    if (!stored) return
    opts.onRestore(stored.data)
    hasDraft.value = false
    savedAt.value = new Date(stored.savedAt)
    isDirty.value = true
  }

  function discard() {
    clear()
  }

  function markClean() {
    clearTimer()
    baseline = JSON.stringify(opts.snapshot())
    isDirty.value = false
  }

  // Jangan pasang `watch` sebelum mount: nilai awal form akan langsung
  // dianggap "perubahan" dan menimpa draft yang seharusnya ditawarkan.
  watch(opts.snapshot, schedule, { deep: true })

  function onBeforeUnload(event: BeforeUnloadEvent) {
    if (!isDirty.value) return
    event.preventDefault()
    event.returnValue = ''
  }

  onMounted(() => {
    stored = read()
    if (stored) {
      draftSavedAt.value = new Date(stored.savedAt)
      hasDraft.value = true
    }
    baseline = JSON.stringify(opts.snapshot())
    ready = true
    window.addEventListener('beforeunload', onBeforeUnload)
  })

  onUnmounted(() => {
    clearTimer()
    if (import.meta.client) window.removeEventListener('beforeunload', onBeforeUnload)
  })

  return { savedAt, hasDraft, draftSavedAt, saving, isDirty, restore, discard, clear, markClean }
}
