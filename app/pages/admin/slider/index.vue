<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="text-[22px] lg:text-[26px] font-bold tracking-tight leading-tight">Slider & Banner</h1>
        <p class="text-[13px] text-[var(--text-muted)] mt-1">Kelola slider utama yang tampil di halaman depan website.</p>
      </div>
      <div class="flex items-center gap-2">
        <button type="button" class="h-9 px-4 rounded-xl border border-[var(--border)] text-[13px] font-semibold flex items-center gap-1.5 hover:bg-[var(--surface-2)]" @click="settingsModal?.open()">
          Setting Slider
        </button>
        <button type="button" class="h-9 px-4 rounded-xl bg-blue-600 text-white text-[13px] font-semibold flex items-center gap-1.5 hover:bg-blue-700 shadow-[0_4px_12px_-4px_rgba(37,99,235,0.5)]" @click="modal?.open()">
          + Tambah Slider Baru
        </button>
      </div>
    </div>

    <!-- Stats -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
      <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-4 shadow-sm">
        <p class="text-[11.5px] text-[var(--text-muted)] font-medium">Total Slider</p>
        <p class="text-[26px] font-bold mt-1">{{ items.length }}</p>
      </div>
      <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-4 shadow-sm">
        <p class="text-[11.5px] text-[var(--text-muted)] font-medium">Aktif</p>
        <p class="text-[26px] font-bold mt-1 text-emerald-600">{{ activeCount }}</p>
      </div>
      <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-4 shadow-sm">
        <p class="text-[11.5px] text-[var(--text-muted)] font-medium">Nonaktif</p>
        <p class="text-[26px] font-bold mt-1 text-slate-500">{{ inactiveCount }}</p>
      </div>
      <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-4 shadow-sm">
        <p class="text-[11.5px] text-[var(--text-muted)] font-medium">Total Klik</p>
        <p class="text-[26px] font-bold mt-1 text-indigo-600">{{ totalClicks }}</p>
      </div>
    </div>

    <!-- Preview live -->
    <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden mb-6">
      <div class="p-4 border-b border-[var(--border)] flex items-center justify-between">
        <h3 class="text-[14px] font-semibold">PREVIEW SLIDER LIVE — DISDIKBUD.NTTPROV.GO.ID</h3>
        <div class="text-[12px] text-[var(--text-muted)]">Auto rotate 5 detik • {{ activeSliders.length }} aktif</div>
      </div>
      <div v-if="activeSliders.length" class="slider-wrapper relative bg-slate-900 text-white overflow-hidden" :class="sliderWidthMode === 'fullwidth' ? 'w-full' : 'max-w-7xl mx-auto'" :style="{ '--slider-h-mobile': sliderHeightMobile + 'px', '--slider-h-desktop': sliderHeightDesktop + 'px', '--slider-title-mobile': titleFontMobile + 'px', '--slider-title-desktop': titleFontDesktop + 'px', '--slider-desc-mobile': descFontMobile + 'px', '--slider-desc-desktop': descFontDesktop + 'px', '--anim-duration': animDuration }">
        <Transition :name="transitionName" mode="out-in">
          <div :key="previewIndex + '-' + (currentPreview?.animationType || 'fade')" class="absolute inset-0" :style="{ transitionDuration: animDuration }">
            <img v-if="currentPreview?.imageId" :src="`/api/media/${currentPreview.imageId}`" :alt="currentPreview.altText || currentPreview.title" class="absolute inset-0 w-full h-full object-cover" :class="sliderZoomEnabled ? 'slider-kenburns' : ''" />
            <div class="absolute inset-0" :style="{ background: `rgba(0,0,0,${(currentPreview?.overlay ?? 40)/100})` }"></div>
            <div class="relative max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center" :class="alignClass(currentPreview?.textPosition)">
              <div class="max-w-2xl">
                <div class="text-[11px] font-bold tracking-widest uppercase opacity-80 mb-2">BERITA UTAMA • {{ previewIndex + 1 }}</div>
                <h4 class="slider-title font-bold mb-2 leading-tight">{{ currentPreview?.title }}</h4>
                <p v-if="currentPreview?.description" class="slider-desc opacity-90 mb-3 line-clamp-2">{{ currentPreview.description }}</p>
                <span v-if="currentPreview?.linkUrl" class="inline-block bg-white text-slate-900 font-semibold px-4 py-2 rounded-lg text-[12.5px]">{{ currentPreview.buttonText || 'Lihat Selengkapnya' }} →</span>
              </div>
            </div>
          </div>
        </Transition>
        <button v-if="activeSliders.length > 1" type="button" class="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/20 hover:bg-white/40 flex items-center justify-center z-10" @click="prevPreview">‹</button>
        <button v-if="activeSliders.length > 1" type="button" class="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/20 hover:bg-white/40 flex items-center justify-center z-10" @click="nextPreview">›</button>
        <div v-if="activeSliders.length > 1" class="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2 z-10">
          <button v-for="(s, i) in activeSliders" :key="s.id" type="button" class="h-2 rounded-full transition-all duration-300" :class="previewIndex === i ? 'w-6 bg-white' : 'w-2 bg-white/40'" @click="previewIndex = i"></button>
        </div>
      </div>
      <div v-else class="p-8 text-center text-[var(--text-muted)] text-sm">Belum ada slider aktif untuk preview.</div>
    </div>

    <!-- Search -->
    <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
      <div class="p-4 border-b border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 class="text-[14px] font-semibold">Daftar Slider ({{ filtered.length }})</h3>
          <p class="text-[12.5px] text-[var(--text-muted)] mt-0.5">Seret handle atau gunakan tombol ↑↓ untuk ubah urutan</p>
        </div>
        <div class="relative w-full sm:w-64">
          <input v-model="search" type="text" placeholder="Cari judul slider..." class="w-full h-9 pl-3 pr-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" />
        </div>
      </div>

      <div v-if="!filtered.length" class="p-10 text-center text-[var(--text-muted)] text-sm">
        {{ items.length ? 'Tidak ada hasil pencarian' : 'Belum ada slider. Klik "+ Tambah Slider Baru".' }}
      </div>

      <div v-else class="divide-y divide-[var(--border)]">
        <div v-for="(row, idx) in filtered" :key="row.id" class="p-4 flex flex-col md:flex-row gap-4 items-start">
          <!-- order handle -->
          <div class="flex items-center gap-2 shrink-0">
            <span class="w-7 h-7 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] flex items-center justify-center text-[12px] font-bold">{{ row.order ?? idx + 1 }}</span>
            <div class="flex flex-col">
              <button type="button" class="w-6 h-6 rounded-md border border-[var(--border)] text-[var(--text-muted)] hover:bg-[var(--surface-2)] disabled:opacity-40" :disabled="isFirst(row)" @click="move(row, -1)" aria-label="Naikkan">↑</button>
              <button type="button" class="w-6 h-6 rounded-md border border-[var(--border)] text-[var(--text-muted)] hover:bg-[var(--surface-2)] disabled:opacity-40" :disabled="isLast(row)" @click="move(row, 1)" aria-label="Turunkan">↓</button>
            </div>
          </div>

          <!-- thumbnail -->
          <div class="w-32 h-20 rounded-xl overflow-hidden bg-slate-200 shrink-0 relative">
            <img v-if="row.imageId" :src="`/api/media/${row.imageId}`" alt="" class="w-full h-full object-cover" />
            <div class="absolute inset-0" :style="{ background: `rgba(0,0,0,${(row.overlay ?? 40)/100})` }"></div>
          </div>

          <!-- info -->
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2 flex-wrap">
              <h4 class="text-[14px] font-semibold truncate">{{ row.title }}</h4>
              <span class="text-[10.5px] font-bold px-2 py-0.5 rounded-full" :class="row.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'">{{ row.active ? 'AKTIF' : 'NONAKTIF' }}</span>
            </div>
            <p class="text-[12.5px] text-[var(--text-muted)] mt-1 line-clamp-2">{{ row.description || '—' }}</p>
            <div class="mt-2 flex items-center gap-3 text-[11.5px] text-[var(--text-muted)] flex-wrap">
              <span v-if="row.linkUrl" class="flex items-center gap-1">↗ {{ row.linkUrl }} <span class="text-slate-400">• {{ row.buttonText }}</span></span>
              <span>{{ row.clicks || 0 }} klik</span>
            </div>
          </div>

          <!-- actions -->
          <div class="flex items-center gap-2 shrink-0">
            <button type="button" @click="toggleActive(row)" class="h-8 px-3 rounded-lg border text-[12px] font-medium transition-colors"
              :class="row.active ? 'border-amber-200 text-amber-700 hover:bg-amber-50' : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'">
              {{ row.active ? 'Nonaktifkan' : 'Aktifkan' }}
            </button>
            <button type="button" @click="modal?.open(row)" class="w-8 h-8 rounded-lg border border-[var(--border)] hover:bg-[var(--surface-2)] flex items-center justify-center" aria-label="Edit">
              <svg class="w-4 h-4 text-[var(--text-muted)]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9" /><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z" /></svg>
            </button>
            <button type="button" @click="duplicate(row)" class="w-8 h-8 rounded-lg border border-[var(--border)] hover:bg-[var(--surface-2)] flex items-center justify-center" aria-label="Duplikat" title="Duplikat">
              <svg class="w-4 h-4 text-[var(--text-muted)]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>
            </button>
            <a v-if="row.linkUrl" :href="row.linkUrl" target="_blank" class="w-8 h-8 rounded-lg border border-[var(--border)] hover:bg-[var(--surface-2)] flex items-center justify-center" aria-label="Lihat di Homepage" title="Lihat di Homepage">
              <svg class="w-4 h-4 text-[var(--text-muted)]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" /></svg>
            </a>
            <button type="button" @click="removeOne(row)" class="w-8 h-8 rounded-lg border border-red-200 text-red-500 hover:bg-red-50 flex items-center justify-center" aria-label="Hapus">
              <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
            </button>
          </div>
        </div>
      </div>
    </div>

    <AdminSliderModal ref="modal" @saved="load" />
    <AdminSliderSettingsModal ref="settingsModal" @saved="loadWrapperSettings" />

    <Transition name="toast-fade">
      <div v-if="settingsToast" class="fixed bottom-6 right-6 z-[100] px-4 py-3 rounded-xl shadow-lg text-[13px] font-medium text-white" :class="settingsToastType === 'error' ? 'bg-red-600' : 'bg-emerald-600'">
        {{ settingsToast }}
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'auth' })
const modal = ref<any>(null)
const settingsModal = ref<any>(null)
const sliderWidthMode = ref('standard')
const sliderHeightMobile = ref(360)
const sliderHeightDesktop = ref(460)
const titleFontMobile = ref(20)
const titleFontDesktop = ref(32)
const descFontMobile = ref(13)
const descFontDesktop = ref(16)
const sliderZoomEnabled = ref(true)
const savingSettings = ref(false)
const settingsToast = ref('')
const settingsToastType = ref<'success' | 'error'>('success')

async function loadWrapperSettings() {
  try {
    const s: any = await $fetch('/api/settings')
    sliderWidthMode.value = s?.slider_wrapper_width_mode || 'standard'
    sliderHeightMobile.value = Number(s?.slider_wrapper_height_mobile) || 360
    sliderHeightDesktop.value = Number(s?.slider_wrapper_height_desktop) || 460
    titleFontMobile.value = Number(s?.slider_title_font_size_mobile) || 20
    titleFontDesktop.value = Number(s?.slider_title_font_size_desktop) || 32
    descFontMobile.value = Number(s?.slider_desc_font_size_mobile) || 13
    descFontDesktop.value = Number(s?.slider_desc_font_size_desktop) || 16
    sliderZoomEnabled.value = (s?.slider_zoom_enabled ?? 'true') !== 'false'
  } catch (e) { console.error(e) }
}
async function saveWrapperSettings() {
  savingSettings.value = true
  settingsToast.value = ''
  try {
    await $fetch('/api/settings', { method: 'PUT', body: {
      slider_wrapper_width_mode: sliderWidthMode.value,
      slider_wrapper_height_mobile: String(sliderHeightMobile.value),
      slider_wrapper_height_desktop: String(sliderHeightDesktop.value),
      slider_zoom_enabled: sliderZoomEnabled.value ? 'true' : 'false',
    } })
    settingsToastType.value = 'success'
    settingsToast.value = 'Pengaturan disimpan'
    setTimeout(() => { settingsToast.value = '' }, 3000)
  } catch (e) {
    console.error(e)
    settingsToastType.value = 'error'
    settingsToast.value = 'Gagal menyimpan pengaturan'
    setTimeout(() => { settingsToast.value = '' }, 3000)
  } finally { savingSettings.value = false }
}
const items = ref<any[]>([])
const search = ref('')

async function load() {
  try { items.value = await $fetch<any[]>('/api/slider') } catch (e) { console.error(e) }
  await loadWrapperSettings()
}
onMounted(load)

function orderedList() {
  return [...items.value].sort((a: any, b: any) => (a.order ?? 0) - (b.order ?? 0) || (a.id - b.id))
}
const filtered = computed(() => {
  const q = search.value.trim().toLowerCase()
  const base = orderedList()
  if (!q) return base
  return base.filter((r: any) => (r.title || '').toLowerCase().includes(q) || (r.description || '').toLowerCase().includes(q))
})
function isFirst(row: any) { return orderedList()[0]?.id === row.id }
function isLast(row: any) { const list = orderedList(); return list[list.length - 1]?.id === row.id }
const activeSliders = computed(() => items.value.filter((r) => r.active))
const currentPreview = computed(() => activeSliders.value[previewIndex.value] || null)
const transitionName = computed(() => {
  let t = currentPreview.value?.animationType || 'fade'
  if (t === 'zoom') t = 'fade'
  if (t === 'none') return ''
  return `slider-${t}`
})
const animDuration = computed(() => `${currentPreview.value?.animationDuration || 600}ms`)
const previewIndex = ref(0)
const alignClass = (pos: string) => {
  if (pos === 'center') return 'justify-center text-center'
  if (pos === 'right') return 'justify-end text-right'
  return 'justify-start text-left'
}
function prevPreview() {
  if (!activeSliders.value.length) return
  previewIndex.value = (previewIndex.value - 1 + activeSliders.value.length) % activeSliders.value.length
}
function nextPreview() {
  if (!activeSliders.value.length) return
  previewIndex.value = (previewIndex.value + 1) % activeSliders.value.length
}
let previewTimer: any = null
function startPreviewTimer() {
  if (!import.meta.client) return
  if (previewTimer) clearInterval(previewTimer)
  if (activeSliders.value.length > 1) {
    previewTimer = setInterval(() => {
      previewIndex.value = (previewIndex.value + 1) % activeSliders.value.length
    }, 5000)
  }
}
watch(() => activeSliders.value.length, () => {
  previewIndex.value = 0
  startPreviewTimer()
}, { immediate: true })
onBeforeUnmount(() => {
  if (previewTimer) clearInterval(previewTimer)
})
const activeCount = computed(() => items.value.filter((r) => r.active).length)
const inactiveCount = computed(() => items.value.filter((r) => !r.active).length)
const totalClicks = computed(() => items.value.reduce((s, r) => s + (r.clicks || 0), 0))

async function move(row: any, dir: number) {
  const list = orderedList()
  const idx = list.findIndex((r: any) => r.id === row.id)
  const swap = list[idx + dir]
  if (!swap) return
  const a = idx + dir + 1
  const b = idx + 1
  try {
    await $fetch('/api/slider/reorder', { method: 'PUT', body: { items: [{ id: row.id, order: a }, { id: swap.id, order: b }] } })
    await load()
  } catch (e: any) {
    console.error(e)
  }
}

async function toggleActive(row: any) {
  await $fetch(`/api/slider/${row.id}`, { method: 'PUT', body: { ...row, active: !row.active } })
  await load()
}

async function duplicate(row: any) {
  await $fetch(`/api/slider/${row.id}/duplicate`, { method: 'POST' })
  await load()
}

async function removeOne(row: any) {
  if (!confirm('Hapus slider ini?')) return
  await $fetch(`/api/slider/${row.id}`, { method: 'DELETE' } as any)
  await load()
}
</script>

<style scoped>
.slider-fade-enter-active,
.slider-fade-leave-active,
.slider-slide-enter-active,
.slider-slide-leave-active,
.slider-zoom-enter-active,
.slider-zoom-leave-active {
  transition: opacity var(--anim-duration, 600ms) ease, transform var(--anim-duration, 600ms) ease;
}
.slider-fade-enter-from,
.slider-slide-enter-from {
  opacity: 0;
  transform: translateX(30px);
}
.slider-fade-leave-to,
.slider-slide-leave-to {
  opacity: 0;
  transform: translateX(-30px);
}
.slider-zoom-enter-from {
  opacity: 0;
  transform: scale(0.92);
}
.slider-zoom-leave-to {
  opacity: 0;
  transform: scale(1.08);
}
.slider-wrapper {
  height: var(--slider-h-mobile, 360px);
}
@media (min-width: 768px) {
  .slider-wrapper {
    height: var(--slider-h-desktop, 460px);
  }
}
.slider-title {
  font-size: var(--slider-title-mobile, 20px);
}
.slider-desc {
  font-size: var(--slider-desc-mobile, 13px);
}
@media (min-width: 768px) {
  .slider-title {
    font-size: var(--slider-title-desktop, 32px);
  }
  .slider-desc {
    font-size: var(--slider-desc-desktop, 16px);
  }
}
.toast-fade-enter-active,
.toast-fade-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}
.toast-fade-enter-from,
.toast-fade-leave-to {
  opacity: 0;
  transform: translateY(10px);
}
.slider-kenburns {
  animation: kenburns 5s ease-out forwards;
}
@keyframes kenburns {
  from { transform: scale(1); }
  to { transform: scale(1.08); }
}
@media (prefers-reduced-motion: reduce) {
  .slider-fade-enter-active,
  .slider-fade-leave-active,
  .slider-slide-enter-active,
  .slider-slide-leave-active,
  .slider-zoom-enter-active,
  .slider-zoom-leave-active,
  .slider-kenburns {
    transition: none;
    animation: none;
  }
}
</style>
