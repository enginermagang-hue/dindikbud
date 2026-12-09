<template>
  <button ref="triggerBtn" type="button" class="hidden" :data-hs-overlay="`#${overlayId}`">open</button>
  <div :id="overlayId" class="hs-overlay hidden size-full fixed top-0 start-0 z-[90] overflow-x-hidden overflow-y-auto pointer-events-none hs-overlay-backdrop-open:bg-black/50">
    <div class="hs-overlay-open:mt-4 hs-overlay-open:opacity-100 hs-overlay-open:duration-500 mt-0 opacity-0 ease-out transition-all sm:max-w-[720px] sm:w-full m-3 sm:mx-auto min-h-[calc(100%-3.5rem)]">
      <div class="w-full flex flex-col bg-[var(--surface)] border border-[var(--border)] shadow-2xl rounded-2xl pointer-events-auto max-h-[92vh] overflow-hidden">
        <div class="px-6 py-4 border-b border-[var(--border)] flex items-center justify-between">
          <div>
            <div class="text-[16px] font-bold">{{ editId ? 'Edit Slider' : 'Tambah Slider Baru' }}</div>
            <div class="text-[12px] text-[var(--text-muted)]">Slider homepage • disdikbud.nttprov.go.id</div>
          </div>
          <button ref="closeBtn" type="button" class="w-8 h-8 rounded-full bg-[var(--surface-2)] flex items-center justify-center hover:bg-[var(--border)]" :data-hs-overlay="`#${overlayId}`" aria-label="Close">
            <svg class="shrink-0 w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
          </button>
        </div>

        <div class="flex-1 overflow-y-auto p-6 space-y-5">
          <div v-if="error" class="p-3 rounded-xl bg-red-50 text-red-600 text-[13px] border border-red-200">{{ error }}</div>

          <!-- Upload gambar -->
          <div>
            <label class="text-[12px] font-semibold">UPLOAD GAMBAR *</label>
            <div
              class="mt-1 border-2 border-dashed border-[var(--border)] rounded-2xl p-6 text-center cursor-pointer hover:bg-[var(--surface-2)] transition-colors"
              @click="fileInput?.click()"
              @dragover.prevent="dragOver = true"
              @dragleave.prevent="dragOver = false"
              @drop.prevent="onDrop"
              :class="dragOver ? 'border-blue-500 bg-blue-50/30' : ''"
            >
              <div v-if="uploading" class="text-[13px] text-[var(--text-muted)]">Mengupload...</div>
              <template v-else>
                <div v-if="form.imageId" class="space-y-2">
                  <img :src="`/api/media/${form.imageId}`" alt="" class="mx-auto max-h-40 rounded-xl object-cover" />
                  <div class="text-[11px] text-[var(--text-muted)]">Klik untuk ganti gambar</div>
                </div>
                <div v-else class="space-y-1">
                  <div class="text-3xl">🖼️</div>
                  <div class="text-[13px] font-medium">Drag & drop atau klik untuk upload</div>
                  <div class="text-[11px] text-[var(--text-muted)]">PNG, JPG max 5MB • 16:9 • 1920×800</div>
                </div>
              </template>
            </div>
            <input ref="fileInput" type="file" accept="image/png,image/jpeg,image/webp" class="hidden" @change="onFile" />
            <div class="mt-2">
              <label class="text-[12px] font-semibold">Alt Text (SEO)</label>
              <input v-model="form.altText" type="text" placeholder="Deskripsi gambar" class="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" />
            </div>
          </div>

          <!-- Overlay -->
          <div>
            <label class="text-[12px] font-semibold">Overlay Darkness <span class="text-[var(--text-muted)] font-normal">{{ form.overlay }}%</span></label>
            <input v-model.number="form.overlay" type="range" min="0" max="70" class="mt-1 w-full" />
            <div class="flex justify-between text-[11px] text-[var(--text-muted)]">
              <span>0% terang</span><span>70% gelap</span>
            </div>
          </div>

          <!-- Animasi -->
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="text-[12px] font-semibold">ANIMASI</label>
              <select v-model="form.animationType" class="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
                <option value="fade">Fade</option>
                <option value="slide">Slide</option>
                <option value="none">Tanpa animasi</option>
              </select>
            </div>
            <div>
              <label class="text-[12px] font-semibold">DURASI (ms)</label>
              <input v-model.number="form.animationDuration" type="number" min="100" max="3000" step="100" class="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" />
            </div>
          </div>

          <!-- Posisi teks -->
          <div>
            <label class="text-[12px] font-semibold">POSISI TEKS</label>
            <div class="mt-1 grid grid-cols-3 gap-2">
              <button v-for="p in posOptions" :key="p.value" type="button" @click="form.textPosition = p.value"
                :class="['px-3 py-2 rounded-xl border text-[12.5px] font-medium', form.textPosition === p.value ? 'bg-slate-900 text-white border-slate-900' : 'bg-[var(--surface)] border-[var(--border)] hover:bg-[var(--surface-2)]']">
                {{ p.label }}
              </button>
            </div>
          </div>

          <!-- Elemen tambahan -->
          <div class="rounded-xl border border-[var(--border)] p-4 space-y-4">
            <div class="text-[12px] font-bold">ELEMEN TAMBAHAN</div>
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="text-[12px] font-semibold">LABEL / BADGE</label>
                <input v-model="form.badge" type="text" maxlength="40" placeholder="Contoh: Pendidikan" class="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" />
              </div>
              <div>
                <label class="text-[12px] font-semibold">TANGGAL META</label>
                <input v-model="form.metaDate" type="text" maxlength="40" placeholder="14 Februari 2026" class="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" />
              </div>
            </div>
            <div>
              <label class="text-[12px] font-semibold">LOKASI META</label>
              <input v-model="form.metaLocation" type="text" maxlength="60" placeholder="Kupang, NTT" class="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" />
            </div>
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="text-[12px] font-semibold">TEKS TOMBOL 2</label>
                <input v-model="form.secondaryText" type="text" maxlength="40" placeholder="Tonton Video" class="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" />
              </div>
              <div>
                <label class="text-[12px] font-semibold">URL TOMBOL 2</label>
                <input v-model="form.secondaryUrl" type="text" placeholder="https://youtube.com/..." class="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" />
              </div>
            </div>
          </div>

          <!-- Preview mini -->
          <div class="rounded-xl border border-[var(--border)] overflow-hidden">
            <div class="relative h-32 bg-slate-200">
              <img v-if="form.imageId" :src="`/api/media/${form.imageId}`" alt="" class="absolute inset-0 w-full h-full object-cover" />
              <div class="absolute inset-0" :style="{ background: `rgba(0,0,0,${form.overlay/100})` }"></div>
              <div class="absolute inset-0 flex items-center p-3" :class="alignClass">
                <div class="text-white">
                  <div class="text-[13px] font-bold leading-tight">{{ form.title || 'Judul Slider Preview' }}</div>
                  <div class="text-[11px] opacity-90 mt-1 line-clamp-2">{{ form.description || 'Deskripsi preview akan muncul di sini' }}</div>
                </div>
              </div>
            </div>
          </div>

          <!-- Judul -->
          <div>
            <label class="text-[12px] font-semibold">JUDUL SLIDER *</label>
            <div class="relative">
              <input v-model="form.title" type="text" maxlength="80" placeholder="Contoh: Festival Flobamorata 2026" class="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" />
              <span class="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-[var(--text-muted)]">{{ (form.title||'').length }}/80</span>
            </div>
          </div>

          <!-- Deskripsi -->
          <div>
            <label class="text-[12px] font-semibold">DESKRIPSI</label>
            <div class="relative">
              <textarea v-model="form.description" maxlength="150" rows="3" placeholder="Deskripsi singkat slider max 150 karakter" class="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 resize-none"></textarea>
              <span class="absolute right-3 bottom-2 text-[11px] text-[var(--text-muted)]">{{ (form.description||'').length }}/150</span>
            </div>
          </div>

          <!-- Link -->
          <div>
            <label class="text-[12px] font-semibold">LINK / URL (OPTIONAL)</label>
            <div class="mt-1 flex items-center gap-2">
              <span class="text-[var(--text-muted)]">↗</span>
              <input v-model="form.linkUrl" type="text" placeholder="/berita/judul-berita" class="flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" />
              <label class="flex items-center gap-1.5 text-[12px] cursor-pointer">
                <input v-model="form.linkNewTab" type="checkbox" class="w-4 h-4" /> Tab baru
              </label>
            </div>
          </div>

          <!-- Teks tombol -->
          <div>
            <label class="text-[12px] font-semibold">TEKS TOMBOL</label>
            <select v-model="form.buttonText" class="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
              <option v-for="b in btnOptions" :key="b" :value="b">{{ b }}</option>
            </select>
          </div>

          <!-- Urutan + status -->
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="text-[12px] font-semibold">URUTAN</label>
              <input v-model.number="form.order" type="number" min="1" max="20" class="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" />
            </div>
            <div>
              <label class="text-[12px] font-semibold">STATUS</label>
              <button type="button" @click="form.active = !form.active"
                :class="['mt-1 w-full px-3 py-2.5 rounded-xl border text-[13px] font-semibold flex items-center justify-between', form.active ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-[var(--surface-2)] text-[var(--text-secondary)] border-[var(--border)]']">
                <span>{{ form.active ? 'Aktif' : 'Nonaktif' }}</span>
                <span class="w-9 h-5 rounded-full relative" :class="form.active ? 'bg-emerald-500' : 'bg-[var(--border)]'">
                  <span class="absolute top-0.5 w-4 h-4 bg-white rounded-full transition-all" :class="form.active ? 'left-[18px]' : 'left-0.5'"></span>
                </span>
              </button>
            </div>
          </div>

          <!-- Jadwal -->
          <div>
            <label class="text-[12px] font-semibold">JADWAL TAMPIL</label>
            <label class="mt-1 flex items-center gap-2 text-[12.5px] cursor-pointer">
              <input v-model="form.scheduleAlways" type="checkbox" class="w-4 h-4" /> Tampilkan selamanya
            </label>
            <div v-if="!form.scheduleAlways" class="mt-2 grid grid-cols-2 gap-3">
              <div>
                <label class="text-[11px] text-[var(--text-muted)]">Mulai</label>
                <input v-model="form.scheduleStart" type="datetime-local" class="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" />
              </div>
              <div>
                <label class="text-[11px] text-[var(--text-muted)]">Sampai</label>
                <input v-model="form.scheduleEnd" type="datetime-local" class="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" />
              </div>
            </div>
          </div>
        </div>

        <div class="px-6 py-4 border-t border-[var(--border)] flex items-center justify-end gap-2">
          <button type="button" class="h-9 px-4 rounded-xl border border-[var(--border)] text-[13px] font-medium hover:bg-[var(--surface-2)]" :data-hs-overlay="`#${overlayId}`">Batal</button>
          <button type="button" @click="save" :disabled="saving" class="h-9 px-4 rounded-xl bg-blue-600 text-white text-[13px] font-semibold hover:bg-blue-700 disabled:opacity-60 inline-flex items-center gap-2">
            <svg v-if="saving" class="w-4 h-4 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path>
            </svg>
            {{ saving ? 'Menyimpan...' : 'Simpan Slider' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

const props = defineProps<{ overlayId?: string }>()
const emit = defineEmits<{ saved: [] }>()
const overlayId = props.overlayId || 'slider-modal'

const triggerBtn = ref<HTMLButtonElement | null>(null)
const closeBtn = ref<HTMLButtonElement | null>(null)
const fileInput = ref<HTMLInputElement | null>(null)
const dragOver = ref(false)
const uploading = ref(false)
const saving = ref(false)
const error = ref('')
const editId = ref<number | null>(null)

const form = ref<any>({
  title: '', description: '', imageId: null, altText: '',
  badge: '', metaDate: '', metaLocation: '', secondaryText: '', secondaryUrl: '',
  overlay: 40, textPosition: 'left', animationType: 'fade', animationDuration: 600, linkUrl: '', linkNewTab: false,
  buttonText: 'Lihat Selengkapnya', order: 1, active: true,
  scheduleAlways: true, scheduleStart: '', scheduleEnd: '',
})

const posOptions = [
  { value: 'left', label: '↖ Kiri' },
  { value: 'center', label: '⬆ Tengah' },
  { value: 'right', label: '↗ Kanan' },
]
const btnOptions = ['Lihat Selengkapnya', 'Baca Selengkapnya', 'Daftar Sekarang', 'Daftar', 'Lihat Detail', 'Ikuti Kegiatan']

const alignClass = computed(() => {
  if (form.value.textPosition === 'center') return 'justify-center text-center'
  if (form.value.textPosition === 'right') return 'justify-end text-right'
  return 'justify-start text-left'
})

function open(row?: any) {
  editId.value = row?.id || null
  form.value = {
    title: row?.title || '',
    description: row?.description || '',
    imageId: row?.imageId || null,
    altText: row?.altText || '',
    badge: row?.badge || '',
    metaDate: row?.metaDate || '',
    metaLocation: row?.metaLocation || '',
    secondaryText: row?.secondaryText || '',
    secondaryUrl: row?.secondaryUrl || '',
    overlay: row?.overlay ?? 40,
    textPosition: row?.textPosition || 'left',
    animationType: row?.animationType || 'fade',
    animationDuration: row?.animationDuration ?? 600,
    linkUrl: row?.linkUrl || '',
    linkNewTab: !!row?.linkNewTab,
    buttonText: row?.buttonText || 'Lihat Selengkapnya',
    order: row?.order ?? 1,
    active: row?.active ?? true,
    scheduleAlways: row?.scheduleAlways ?? true,
    scheduleStart: row?.scheduleStart ? row.scheduleStart.slice(0, 16) : '',
    scheduleEnd: row?.scheduleEnd ? row.scheduleEnd.slice(0, 16) : '',
  }
  error.value = ''
  ;(window as any).HSStaticMethods?.autoInit?.()
  triggerBtn.value?.click()
}

async function uploadFile(file: File) {
  if (!file) return
  if (file.size > 5 * 1024 * 1024) { error.value = 'File melebihi 5MB'; return }
  uploading.value = true
  error.value = ''
  try {
    const fd = new FormData()
    fd.append('file', file)
    fd.append('maxMB', '5')
    const res: any = await $fetch('/api/upload', { method: 'POST', body: fd })
    form.value.imageId = res.id
  } catch (e: any) {
    error.value = e?.data?.statusMessage || e?.message || 'Gagal upload'
  } finally {
    uploading.value = false
  }
}

function onFile(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (file) uploadFile(file)
  input.value = ''
}
function onDrop(e: DragEvent) {
  dragOver.value = false
  const file = e.dataTransfer?.files?.[0]
  if (file) uploadFile(file)
}

async function save() {
  if (!form.value.title?.trim()) { error.value = 'Judul wajib diisi'; return }
  if (!form.value.imageId) { error.value = 'Gambar wajib diupload'; return }
  saving.value = true
  error.value = ''
  const payload = {
    title: form.value.title.trim(),
    description: form.value.description?.trim() || null,
    imageId: form.value.imageId,
    altText: form.value.altText?.trim() || null,
    badge: form.value.badge?.trim() || null,
    metaDate: form.value.metaDate?.trim() || null,
    metaLocation: form.value.metaLocation?.trim() || null,
    secondaryText: form.value.secondaryText?.trim() || null,
    secondaryUrl: form.value.secondaryUrl?.trim() || null,
    overlay: form.value.overlay,
    textPosition: form.value.textPosition,
    animationType: form.value.animationType,
    animationDuration: form.value.animationDuration,
    linkUrl: form.value.linkUrl?.trim() || null,
    linkNewTab: form.value.linkNewTab,
    buttonText: form.value.buttonText,
    order: form.value.order,
    active: form.value.active,
    scheduleAlways: form.value.scheduleAlways,
    scheduleStart: form.value.scheduleAlways ? null : (form.value.scheduleStart ? new Date(form.value.scheduleStart).toISOString() : null),
    scheduleEnd: form.value.scheduleAlways ? null : (form.value.scheduleEnd ? new Date(form.value.scheduleEnd).toISOString() : null),
  }
  try {
    if (editId.value) await $fetch(`/api/slider/${editId.value}`, { method: 'PUT', body: payload })
    else await $fetch('/api/slider', { method: 'POST', body: payload })
    closeBtn.value?.click()
    emit('saved')
  } catch (e: any) {
    error.value = e?.data?.statusMessage || e?.message || 'Gagal menyimpan'
  } finally {
    saving.value = false
  }
}

defineExpose({ open })
</script>