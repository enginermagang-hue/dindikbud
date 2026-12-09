<template>
  <AdminModal
    ref="modal"
    :title="editId ? 'Edit Slider' : 'Tambah Slider Baru'"
    subtitle="Slider homepage • disdikbud.nttprov.go.id"
    size="lg"
    body-class="space-y-5"
    @close="resetForm"
  >
    <AdminFormField label="Upload Gambar" required hint="PNG, JPG max 5MB • 16:9 • 1920×800">
      <AdminFormUpload
        ref="uploader"
        v-model="images"
        accept="image/png,image/jpeg,image/webp"
        :max-size-mb="5"
        drop-label="Drag & drop atau klik untuk upload"
        @error="error = $event"
      />
    </AdminFormField>

    <AdminFormField label="Alt Text (SEO)">
      <AdminFormInput v-model="form.altText" placeholder="Deskripsi gambar" />
    </AdminFormField>

    <AdminFormField label="Overlay Darkness">
      <div class="flex items-center gap-3">
        <input
          v-model.number="form.overlay"
          type="range"
          min="0"
          max="70"
          class="w-full accent-blue-600"
          :aria-label="`Overlay ${form.overlay}%`"
        >
        <span class="w-10 shrink-0 text-right text-[12px] font-semibold text-[var(--text-secondary)]">{{ form.overlay }}%</span>
      </div>
      <div class="flex justify-between text-[11px] text-[var(--text-muted)]">
        <span>0% terang</span><span>70% gelap</span>
      </div>
    </AdminFormField>

    <AdminFormGrid :columns="2">
      <AdminFormField label="Animasi">
        <AdminFormSelect v-model="form.animationType">
          <option value="fade">Fade</option>
          <option value="slide">Slide</option>
          <option value="none">Tanpa animasi</option>
        </AdminFormSelect>
      </AdminFormField>

      <AdminFormField label="Durasi (ms)">
        <AdminFormInput v-model.number="form.animationDuration" type="number" min="100" max="3000" step="100" />
      </AdminFormField>
    </AdminFormGrid>

    <AdminFormField label="Posisi Teks">
      <AdminFormOptionCards v-model="form.textPosition" :options="posOptions" :columns="3" />
    </AdminFormField>

    <AdminFormSection title="Elemen Tambahan" body-class="space-y-4">
      <AdminFormGrid :columns="2">
        <AdminFormField label="Label / Badge">
          <AdminFormInput v-model="form.badge" maxlength="40" placeholder="Contoh: Pendidikan" />
        </AdminFormField>

        <AdminFormField label="Tanggal Meta">
          <AdminFormInput v-model="form.metaDate" maxlength="40" placeholder="14 Februari 2026" />
        </AdminFormField>
      </AdminFormGrid>

      <AdminFormField label="Lokasi Meta">
        <AdminFormInput v-model="form.metaLocation" maxlength="60" placeholder="Kupang, NTT" />
      </AdminFormField>

      <AdminFormGrid :columns="2">
        <AdminFormField label="Teks Tombol 2">
          <AdminFormInput v-model="form.secondaryText" maxlength="40" placeholder="Tonton Video" />
        </AdminFormField>

        <AdminFormField label="URL Tombol 2">
          <AdminFormInput v-model="form.secondaryUrl" type="url" placeholder="https://youtube.com/..." />
        </AdminFormField>
      </AdminFormGrid>
    </AdminFormSection>

    <div class="overflow-hidden rounded-xl border border-[var(--border)]">
      <div class="relative h-32 bg-[var(--surface-2)]">
        <img v-if="imageId" :src="`/api/media/${imageId}`" alt="" class="absolute inset-0 h-full w-full object-cover">
        <div class="absolute inset-0" :style="{ background: `rgba(0,0,0,${form.overlay / 100})` }"></div>
        <div class="absolute inset-0 flex items-center p-3" :class="alignClass">
          <div class="text-white">
            <div class="text-[13px] font-bold leading-tight">{{ form.title || 'Judul Slider Preview' }}</div>
            <div class="mt-1 line-clamp-2 text-[11px] opacity-90">{{ form.description || 'Deskripsi preview akan muncul di sini' }}</div>
          </div>
        </div>
      </div>
    </div>

    <AdminFormField label="Judul Slider" required :maxlength="80" :length="form.title.length">
      <AdminFormInput v-model="form.title" maxlength="80" placeholder="Contoh: Festival Flobamorata 2026" />
    </AdminFormField>

    <AdminFormField label="Deskripsi" :maxlength="150" :length="form.description.length">
      <AdminFormTextarea v-model="form.description" :rows="3" maxlength="150" placeholder="Deskripsi singkat slider max 150 karakter" />
    </AdminFormField>

    <AdminFormField label="Link / URL (opsional)">
      <AdminFormInput v-model="form.linkUrl" placeholder="/berita/judul-berita" />
      <AdminFormCheckbox v-model="form.linkNewTab" label="Buka di tab baru" class="mt-2" />
    </AdminFormField>

    <AdminFormField label="Teks Tombol">
      <AdminFormSelect v-model="form.buttonText">
        <option v-for="b in btnOptions" :key="b" :value="b">{{ b }}</option>
      </AdminFormSelect>
    </AdminFormField>

    <AdminFormGrid :columns="2">
      <AdminFormField label="Urutan">
        <AdminFormInput v-model.number="form.order" type="number" min="1" max="20" />
      </AdminFormField>

      <AdminFormField label="Status">
        <AdminFormToggle v-model="form.active" :label="form.active ? 'Aktif' : 'Nonaktif'" tone="emerald" />
      </AdminFormField>
    </AdminFormGrid>

    <AdminFormField label="Jadwal Tampil">
      <AdminFormCheckbox v-model="form.scheduleAlways" label="Tampilkan selamanya" />
      <AdminFormGrid v-if="!form.scheduleAlways" :columns="2" class="mt-2">
        <AdminFormField label="Mulai">
          <AdminFormInput v-model="form.scheduleStart" type="datetime-local" />
        </AdminFormField>

        <AdminFormField label="Sampai">
          <AdminFormInput v-model="form.scheduleEnd" type="datetime-local" />
        </AdminFormField>
      </AdminFormGrid>
    </AdminFormField>

    <template #footer>
      <AdminFormActions
        :saving="saving"
        :error="error"
        save-text="Simpan Slider"
        @save="save"
        @cancel="modal?.close()"
      />
    </template>
  </AdminModal>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import type { OptionCard, UploadedFile } from '~/utils/form-styles'

const emit = defineEmits<{ saved: [] }>()

const modal = ref<{ open: (data?: unknown) => void, close: () => void } | null>(null)
const uploader = ref<{ reset: () => void } | null>(null)

const saving = ref(false)
const error = ref('')
const editId = ref<number | null>(null)
const images = ref<UploadedFile[]>([])

const posOptions: OptionCard[] = [
  { value: 'left', title: '↖ Kiri' },
  { value: 'center', title: '⬆ Tengah' },
  { value: 'right', title: '↗ Kanan' },
]
const btnOptions = ['Lihat Selengkapnya', 'Baca Selengkapnya', 'Daftar Sekarang', 'Daftar', 'Lihat Detail', 'Ikuti Kegiatan']

const form = ref({
  title: '',
  description: '',
  altText: '',
  badge: '',
  metaDate: '',
  metaLocation: '',
  secondaryText: '',
  secondaryUrl: '',
  overlay: 40,
  textPosition: 'left' as string,
  animationType: 'fade',
  animationDuration: 600,
  linkUrl: '',
  linkNewTab: false,
  buttonText: 'Lihat Selengkapnya',
  order: 1,
  active: true,
  scheduleAlways: true,
  scheduleStart: '',
  scheduleEnd: '',
})

const imageId = computed(() => images.value[0]?.id ?? null)

const alignClass = computed(() => {
  if (form.value.textPosition === 'center') return 'justify-center text-center'
  if (form.value.textPosition === 'right') return 'justify-end text-right'
  return 'justify-start text-left'
})

function resetForm() {
  error.value = ''
  images.value = []
  uploader.value?.reset()
}

function open(row?: any) {
  editId.value = row?.id || null
  form.value = {
    title: row?.title || '',
    description: row?.description || '',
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
    scheduleStart: row?.scheduleStart ? String(row.scheduleStart).slice(0, 16) : '',
    scheduleEnd: row?.scheduleEnd ? String(row.scheduleEnd).slice(0, 16) : '',
  }
  images.value = row?.imageId ? [{ id: row.imageId, name: row.altText || `Gambar ${row.imageId}` }] : []
  uploader.value?.reset()
  error.value = ''
  modal.value?.open()
}

async function save() {
  if (!form.value.title?.trim()) { error.value = 'Judul wajib diisi'; return }
  if (!imageId.value) { error.value = 'Gambar wajib diupload'; return }
  saving.value = true
  error.value = ''
  const payload = {
    title: form.value.title.trim(),
    description: form.value.description?.trim() || null,
    imageId: imageId.value,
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
    modal.value?.close()
    emit('saved')
  } catch (e: any) {
    error.value = e?.data?.statusMessage || e?.message || 'Gagal menyimpan'
  } finally {
    saving.value = false
  }
}

defineExpose({ open })
</script>
