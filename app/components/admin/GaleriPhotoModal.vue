<template>
  <button ref="triggerBtn" type="button" class="hidden" :data-hs-overlay="`#${overlayId}`">open</button>
  <div :id="overlayId" class="hs-overlay hidden size-full fixed top-0 start-0 z-[90] overflow-x-hidden overflow-y-auto pointer-events-none hs-overlay-backdrop-open:bg-black/50">
    <div class="hs-overlay-open:mt-7 hs-overlay-open:opacity-100 hs-overlay-open:duration-500 mt-0 opacity-0 ease-out transition-all sm:max-w-lg sm:w-full m-3 sm:mx-auto min-h-[calc(100%-3.5rem)] flex items-center">
      <div class="w-full flex flex-col bg-[var(--surface)] border border-[var(--border)] shadow-[0_24px_60px_-20px_rgba(15,23,42,0.5)] rounded-[20px] pointer-events-auto overflow-hidden max-h-[92vh]">
        <div class="px-6 py-5 border-b border-[var(--border)] flex items-center justify-between shrink-0">
          <div>
            <h3 class="text-[16px] font-bold text-[var(--text)]">Edit Foto</h3>
            <p class="text-[12px] text-[var(--text-secondary)] mt-0.5">Perbarui informasi foto</p>
          </div>
          <button ref="closeBtn" type="button" class="w-8 h-8 rounded-full bg-[var(--surface-2)] flex items-center justify-center hover:bg-[var(--border)] text-[var(--text-muted)]" :data-hs-overlay="`#${overlayId}`" aria-label="Close">
            <svg class="shrink-0 w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
          </button>
        </div>

        <div class="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          <div class="rounded-xl overflow-hidden border border-[var(--border)] bg-[var(--surface-2)]">
            <img v-if="photo" :src="`/api/media/${photo.driveFileId}`" alt="" class="w-full max-h-64 object-contain" />
          </div>

          <div class="space-y-2">
            <label class="text-[12px] font-semibold tracking-wide uppercase text-[var(--text-secondary)]">Judul Foto</label>
            <input v-model="title" type="text" placeholder="Judul foto" class="w-full h-[44px] rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)] placeholder:text-[var(--text-muted)] px-3 text-[14px] outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10" />
          </div>

          <div class="space-y-2">
            <label class="text-[12px] font-semibold tracking-wide uppercase text-[var(--text-secondary)]">Album</label>
            <select v-model="albumId" class="w-full h-[44px] rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)] placeholder:text-[var(--text-muted)] px-3 text-[14px] outline-none focus:border-blue-500">
              <option :value="null">Tanpa Album</option>
              <option v-for="a in albums" :key="a.id" :value="a.id">{{ a.title }}</option>
            </select>
          </div>

          <div class="space-y-2">
            <label class="text-[12px] font-semibold tracking-wide uppercase text-[var(--text-secondary)]">Caption</label>
            <textarea v-model="caption" rows="2" placeholder="Opsional" class="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)] placeholder:text-[var(--text-muted)] text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"></textarea>
          </div>

          <div class="space-y-2">
            <label class="text-[12px] font-semibold tracking-wide uppercase text-[var(--text-secondary)]">Alt Text (SEO & Aksesibilitas)</label>
            <input v-model="altText" type="text" placeholder="Deskripsi untuk screen reader" class="w-full h-[44px] rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)] placeholder:text-[var(--text-muted)] px-3 text-[14px] outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10" />
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div class="space-y-2">
              <label class="text-[12px] font-semibold tracking-wide uppercase text-[var(--text-secondary)]">Fotografer</label>
              <input v-model="photographer" type="text" placeholder="Nama fotografer" class="w-full h-[44px] rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)] placeholder:text-[var(--text-muted)] px-3 text-[14px] outline-none focus:border-blue-500" />
            </div>
            <div class="space-y-2">
              <label class="text-[12px] font-semibold tracking-wide uppercase text-[var(--text-secondary)]">Tanggal Foto</label>
              <input v-model="photoDate" type="date" class="w-full h-[44px] rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)] placeholder:text-[var(--text-muted)] px-3 text-[14px] outline-none focus:border-blue-500" />
            </div>
          </div>

          <div class="space-y-2">
            <label class="text-[12px] font-semibold tracking-wide uppercase text-[var(--text-secondary)]">Tags</label>
            <div class="min-h-[40px] rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-2 flex flex-wrap gap-1.5 items-center">
              <span v-for="(t, i) in tags" :key="i" class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-900 text-white text-[11px] font-medium">
                {{ t }} <button type="button" @click="tags.splice(i, 1)" class="text-white/70 hover:text-white">×</button>
              </span>
              <input v-model="tagInput" type="text" @keydown.enter.prevent="addTag" placeholder="Tambah tag" class="flex-1 min-w-[100px] h-7 outline-none text-[13px] px-1 bg-transparent text-[var(--text)] placeholder:text-[var(--text-muted)]" />
            </div>
          </div>

          <div v-if="!isPenulis" class="space-y-2">
            <label class="text-[12px] font-semibold tracking-wide uppercase text-[var(--text-secondary)]">Status</label>
            <select v-model="status" class="w-full h-[44px] rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)] placeholder:text-[var(--text-muted)] px-3 text-[14px] outline-none focus:border-blue-500">
              <option value="aktif">Aktif</option>
              <option value="pending">Menunggu review</option>
              <option value="arsip">Arsip</option>
            </select>
          </div>
          <p v-else class="text-[12px] text-[var(--text-secondary)]">Foto Anda terbit setelah disetujui admin/editor.</p>

          <div v-if="!isPenulis" class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label class="flex items-center justify-between p-3 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] cursor-pointer">
              <span class="text-[13px] font-medium">Tampilkan di Galeri Publik</span>
              <input type="checkbox" v-model="showInGallery" class="w-4 h-4 accent-blue-600" />
            </label>
            <label class="flex items-center justify-between p-3 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] cursor-pointer">
              <span class="text-[13px] font-medium">Tampilkan di Slider Homepage</span>
              <input type="checkbox" v-model="showInSlider" class="w-4 h-4 accent-blue-600" />
            </label>
            <label class="flex items-center justify-between p-3 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] cursor-pointer sm:col-span-2">
              <span class="text-[13px] font-medium">Jadikan Cover Album</span>
              <input type="checkbox" v-model="isCover" class="w-4 h-4 accent-blue-600" />
            </label>
          </div>

          <p v-if="error" class="text-[12.5px] text-red-500">{{ error }}</p>
        </div>

        <div class="px-6 py-4 border-t border-[var(--border)] bg-[var(--surface-2)] flex items-center justify-end gap-2 shrink-0">
          <button type="button" class="h-10 px-5 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] text-[13px] font-semibold hover:bg-[var(--surface-2)]" :data-hs-overlay="`#${overlayId}`" :disabled="saving">Batal</button>
          <button type="button" class="h-10 px-6 rounded-xl bg-[#2563eb] hover:bg-blue-700 text-white text-[13px] font-semibold inline-flex items-center gap-2" :disabled="saving" @click="save">
            {{ saving ? 'Menyimpan...' : 'Simpan Perubahan' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ albums: Array<{ id: number; title: string }>; isPenulis?: boolean }>()
const emit = defineEmits<{ saved: [] }>()

const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
const overlayId = `hs-galeri-photo-${uid}`
const triggerBtn = ref<HTMLButtonElement | null>(null)
const closeBtn = ref<HTMLButtonElement | null>(null)
const photo = ref<any>(null)
const albumId = ref<number | null>(null)
const title = ref('')
const caption = ref('')
const description = ref('')
const altText = ref('')
const photographer = ref('')
const photoDate = ref('')
const tags = ref<string[]>([])
const tagInput = ref('')
const status = ref('aktif')
const showInGallery = ref(true)
const showInSlider = ref(false)
const isCover = ref(false)
const error = ref('')
const saving = ref(false)

function open(p: any) {
  photo.value = p
  albumId.value = p?.albumId ?? null
  title.value = p?.title || ''
  caption.value = p?.caption || ''
  description.value = p?.description || ''
  altText.value = p?.altText || ''
  photographer.value = p?.photographer || ''
  photoDate.value = p?.photoDate || ''
  tags.value = p?.tags ? String(p.tags).split(',').map((s: string) => s.trim()).filter(Boolean) : []
  status.value = p?.status || 'aktif'
  showInGallery.value = p?.showInGallery != null ? !!p.showInGallery : true
  showInSlider.value = !!p?.showInSlider
  isCover.value = !!p?.isCover
  error.value = ''
  tagInput.value = ''
  ;(window as any).HSStaticMethods?.autoInit?.()
  triggerBtn.value?.click()
}

function addTag() {
  const v = tagInput.value.trim()
  if (!v) return
  if (!tags.value.includes(v)) tags.value.push(v)
  tagInput.value = ''
}

async function save() {
  if (!photo.value?.id) return
  saving.value = true
  error.value = ''
  try {
    await $fetch(`/api/galeri/${photo.value.id}`, {
      method: 'PUT',
      body: {
        albumId: albumId.value,
        title: title.value.trim() || null,
        caption: caption.value.trim() || null,
        description: description.value.trim() || null,
        altText: altText.value.trim() || null,
        photographer: photographer.value.trim() || null,
        photoDate: photoDate.value || null,
        tags,
        status: status.value,
        showInGallery: showInGallery.value,
        showInSlider: showInSlider.value,
        isCover: isCover.value,
      },
    })
    emit('saved')
    closeBtn.value?.click()
  } catch (e: any) {
    error.value = e?.data?.statusMessage || e?.message || 'Gagal menyimpan foto'
  } finally {
    saving.value = false
  }
}

defineExpose({ open })
</script>