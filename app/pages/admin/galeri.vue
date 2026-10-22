<template>
  <div>
    <div class="flex flex-wrap items-center justify-between gap-3 mb-6">
      <div>
        <h1 class="text-[22px] lg:text-[26px] font-bold tracking-tight leading-tight">Galeri</h1>
        <p class="text-[12.5px] text-[var(--text-muted)] mt-0.5">{{ photos.length }} foto &middot; {{ albums.length }} album</p>
      </div>
      <div class="flex items-center gap-2">
        <button type="button" class="h-9 px-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[13px] font-semibold flex items-center gap-1.5 hover:bg-[var(--surface-2)] transition-colors" @click="albumModal?.open()">
          + Album
        </button>
        <button type="button" class="h-9 px-4 rounded-xl bg-blue-600 text-white text-[13px] font-semibold flex items-center gap-1.5 hover:bg-blue-700 shadow-[0_4px_12px_-4px_rgba(37,99,235,0.5)]" @click="uploadModal?.open()">
          + Upload Foto
        </button>
      </div>
    </div>

    <!-- Albums -->
    <div v-if="albums.length" class="mb-6">
      <div class="flex items-center justify-between mb-3">
        <h3 class="text-[14px] font-semibold">Album</h3>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div v-for="a in albums" :key="a.id" class="group relative rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
          <div class="aspect-[16/10] bg-[var(--surface-2)]">
            <img v-if="a.coverImageId" :src="`/api/media/${a.coverImageId}`" alt="" class="w-full h-full object-cover" loading="lazy" />
            <div v-else class="w-full h-full flex items-center justify-center text-[var(--text-muted)]">
              <svg class="w-8 h-8" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" /></svg>
            </div>
          </div>
          <div class="p-3">
            <p class="text-[13.5px] font-semibold truncate">{{ a.title }}</p>
            <p class="text-[12px] text-[var(--text-muted)] mt-0.5">{{ a.photoCount }} foto</p>
          </div>
          <div class="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button type="button" class="w-8 h-8 rounded-lg bg-black/60 text-white flex items-center justify-center hover:bg-black/80" @click="albumModal?.open(a)" aria-label="Edit album">
              <svg class="w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9" /><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z" /></svg>
            </button>
            <button type="button" class="w-8 h-8 rounded-lg bg-black/60 text-white flex items-center justify-center hover:bg-red-600" @click="askDeleteAlbum(a)" aria-label="Hapus album">
              <svg class="w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /></svg>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Photos -->
    <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
      <div class="p-5 border-b border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 class="text-[14px] font-semibold">Foto</h3>
          <p class="text-[12.5px] text-[var(--text-muted)] mt-0.5">{{ filtered.length }} foto ditemukan</p>
        </div>
        <div class="flex items-center gap-2 w-full sm:w-auto">
          <button v-if="selected.size" type="button" class="h-9 px-3 rounded-xl bg-red-50 text-red-600 border border-red-200 text-[13px] font-medium flex items-center gap-1.5 hover:bg-red-100 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20 transition-colors shrink-0" @click="askDeleteSelected">
            Hapus ({{ selected.size }})
          </button>
          <select v-model="albumFilter" class="h-9 px-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all">
            <option value="">Semua Album</option>
            <option v-for="a in albums" :key="a.id" :value="String(a.id)">{{ a.title }}</option>
          </select>
          <div class="relative flex-1 sm:flex-none">
            <input v-model="search" type="text" placeholder="Cari caption..." class="h-9 pl-3 pr-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all w-full sm:w-56" />
          </div>
        </div>
      </div>

      <div class="p-5">
        <div v-if="pending" class="py-10 text-center text-[13px] text-[var(--text-muted)]">Memuat...</div>
        <div v-else-if="!filtered.length" class="py-12 text-center">
          <p class="text-[13px] text-[var(--text-muted)]">Belum ada foto. Klik "Upload Foto" untuk menambahkan.</p>
        </div>
        <div v-else class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
          <div v-for="p in filtered" :key="p.id" class="group relative aspect-square rounded-xl overflow-hidden border border-[var(--border)] bg-[var(--surface-2)]">
            <img :src="`/api/media/${p.driveFileId}`" :alt="p.caption || ''" class="w-full h-full object-cover" loading="lazy" />
            <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <label class="absolute top-2 left-2 w-6 h-6 rounded-md bg-black/50 flex items-center justify-center cursor-pointer">
              <input type="checkbox" class="w-3.5 h-3.5 accent-blue-600" :checked="selected.has(p.id)" @change="toggleSelect(p.id)" />
            </label>
            <div class="absolute bottom-2 left-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <p class="text-[11.5px] text-white truncate">{{ p.caption || 'Tanpa caption' }}</p>
              <p class="text-[10.5px] text-white/70 truncate">{{ p.albumTitle || 'Tanpa album' }}</p>
            </div>
            <div class="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button type="button" class="w-7 h-7 rounded-lg bg-black/60 text-white flex items-center justify-center hover:bg-black/80" @click="photoModal?.open(p)" aria-label="Edit foto">
                <svg class="w-3 h-3" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9" /><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z" /></svg>
              </button>
              <button type="button" class="w-7 h-7 rounded-lg bg-black/60 text-white flex items-center justify-center hover:bg-red-600" @click="askDeletePhoto(p)" aria-label="Hapus foto">
                <svg class="w-3 h-3" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /></svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <AdminGaleriUploadModal ref="uploadModal" :albums="albums" @saved="reload" />
    <AdminGaleriAlbumModal ref="albumModal" @saved="reload" />
    <AdminGaleriPhotoModal ref="photoModal" :albums="albums" @saved="reload" />

    <ConfirmDeleteModal
      v-model:open="confirm.open"
      :title="confirm.title"
      :message="confirm.message"
      :loading="deleting"
      @confirm="runDelete"
    />
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'auth' })

useSeoMeta({ title: 'Galeri - Admin' })

const uploadModal = ref<any>(null)
const albumModal = ref<any>(null)
const photoModal = ref<any>(null)

const albums = ref<any[]>([])
const photos = ref<any[]>([])
const pending = ref(true)
const search = ref('')
const albumFilter = ref('')
const selected = ref(new Set<number>())
const deleting = ref(false)
const confirm = reactive({
  open: false,
  title: '',
  message: '',
  action: '' as '' | 'photo' | 'photos' | 'album',
  id: 0 as number,
})

const filtered = computed(() => {
  const term = search.value.trim().toLowerCase()
  return photos.value.filter((p) => {
    if (albumFilter.value && String(p.albumId || '') !== albumFilter.value) return false
    if (term && !(p.caption || '').toLowerCase().includes(term)) return false
    return true
  })
})

async function reload() {
  pending.value = true
  try {
    const [a, p] = await Promise.all([
      $fetch<any[]>('/api/galeri/albums'),
      $fetch<any[]>('/api/galeri', { query: { limit: 200 } }),
    ])
    albums.value = a
    photos.value = p
    selected.value = new Set()
  } catch (e) {
    console.error('galeri reload', e)
  } finally {
    pending.value = false
  }
}

function toggleSelect(id: number) {
  const next = new Set(selected.value)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  selected.value = next
}

function askDeletePhoto(p: any) {
  confirm.action = 'photo'
  confirm.id = p.id
  confirm.title = 'Hapus Foto'
  confirm.message = 'Yakin ingin menghapus foto ini dari galeri?'
  confirm.open = true
}

function askDeleteSelected() {
  confirm.action = 'photos'
  confirm.title = 'Hapus Foto Terpilih'
  confirm.message = `Yakin ingin menghapus ${selected.value.size} foto terpilih?`
  confirm.open = true
}

function askDeleteAlbum(a: any) {
  confirm.action = 'album'
  confirm.id = a.id
  confirm.title = 'Hapus Album'
  confirm.message = `Album "${a.title}" beserta ${a.photoCount} fotonya akan dihapus. Lanjutkan?`
  confirm.open = true
}

async function runDelete() {
  deleting.value = true
  try {
    if (confirm.action === 'photo') {
      await $fetch(`/api/galeri/${confirm.id}`, { method: 'DELETE' })
    } else if (confirm.action === 'photos') {
      const ids = Array.from(selected.value).join(',')
      await $fetch(`/api/galeri?ids=${ids}`, { method: 'DELETE' })
    } else if (confirm.action === 'album') {
      await $fetch(`/api/galeri/albums/${confirm.id}`, { method: 'DELETE' })
    }
    confirm.open = false
    await reload()
  } catch (e: any) {
    console.error('galeri delete', e)
  } finally {
    deleting.value = false
  }
}

onMounted(reload)
</script>
