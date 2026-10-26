<template>
  <div class="min-h-screen">
    <!-- 1. Hero / Banner Profil Umum -->
    <section
      class="relative bg-gradient-to-r from-blue-900 to-blue-700 text-white py-12 sm:py-20"
    >
      <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <img
          v-if="umum.logo_url"
          :src="umum.logo_url"
          :alt="t('profil.labels.logo')"
          class="w-24 h-24 mx-auto mb-4 object-contain"
        />
        <div v-if="umum.singkatan" class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[13px] font-medium text-blue-100 mb-3">
          {{ umum.singkatan }}
        </div>
        <h1 class="text-3xl sm:text-4xl font-bold mb-2">
          {{ umum.nama_resmi || umum.nama_dinas || 'Dinas Pendidikan' }}
        </h1>
        <p v-if="umum.tagline" class="text-lg text-blue-200 mb-4">
          {{ umum.tagline }}
        </p>
        <p v-else class="text-lg text-blue-200 mb-4">
          {{ t('site.tagline') }}
        </p>
        <p
          v-if="umum.deskripsi_pendek"
          class="text-blue-100 max-w-3xl mx-auto leading-relaxed"
        >
          {{ umum.deskripsi_pendek }}
        </p>
        <p v-else class="text-blue-100 max-w-3xl mx-auto leading-relaxed">
          {{ t('profil.public.hero_subtitle') }}
        </p>
        <div v-if="misiList.length || strukturList.length" class="flex items-center justify-center gap-6 mt-6 text-[13px] text-blue-200">
          <span v-if="misiList.length"><span class="font-semibold text-white">{{ misiList.length }}</span> Misi</span>
          <span v-if="strukturList.length"><span class="font-semibold text-white">{{ strukturList.length }}</span> Pejabat</span>
        </div>
      </div>

      <!-- Branding accent: red/orange wave -->
      <div
        class="absolute bottom-0 left-0 right-0 h-3 bg-gradient-to-r from-red-600 via-amber-500 to-blue-900"
      ></div>
    </section>

    <!-- 2. Visi & Misi -->
    <section
      v-if="profil.visi || misiList.length"
      class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12"
    >
      <div class="grid lg:grid-cols-2 gap-8">
        <div
          v-if="profil.visi"
          class="bg-white dark:bg-gray-800 rounded-xl shadow p-6 text-center"
        >
          <h2 class="text-xl font-bold text-blue-900 dark:text-white mb-3">
            {{ t('profil.public.visi_title') }}
          </h2>
          <div v-html="profil.visi" class="prose dark:prose-invert mx-auto"></div>
        </div>

        <div v-if="misiList.length">
          <h2 class="text-xl font-bold text-blue-900 dark:text-white mb-4">
            {{ t('profil.public.misi_title') }}
          </h2>
          <ul class="space-y-3">
            <li
              v-for="(item, idx) of misiList"
              :key="idx"
              class="flex gap-3 bg-white dark:bg-gray-800 rounded-xl shadow p-4"
            >
              <span
                class="flex-shrink-0 flex items-center justify-center w-6 h-6 rounded-full bg-red-600 text-white text-xs font-bold"
              >
                {{ idx + 1 }}
              </span>
              <span class="text-gray-700 dark:text-gray-200">{{ item }}</span>
            </li>
          </ul>
        </div>
      </div>
    </section>

    <!-- 3. Sejarah Timeline -->
    <section
      v-if="sejarahList.length"
      class="bg-gray-50 dark:bg-gray-900 py-12"
    >
      <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 class="text-2xl font-bold text-center text-blue-900 dark:text-white mb-10">
          {{ t('profil.public.sejarah_title') }}
        </h2>
        <div class="relative border-l-4 border-blue-600 pl-6 ml-2 space-y-10">
          <div
            v-for="(item, idx) of sejarahList"
            :key="idx"
            class="relative pl-6"
          >
            <div
              class="absolute -left-7 mt-0.5 w-14 h-14 rounded-full bg-blue-100 dark:bg-blue-900/30 border-4 border-white dark:border-gray-800 flex items-center justify-center text-sm font-bold text-blue-700"
            >
              {{ item.tahun }}
            </div>
            <h3 class="text-base font-semibold text-blue-900 dark:text-white">
              {{ item.judul }}
            </h3>
            <p class="text-gray-600 dark:text-gray-300 text-sm mt-1">
              {{ item.deskripsi }}
            </p>
            <div v-if="idx !== sejarahList.length - 1" class="mt-4 h-px bg-gray-300 dark:bg-gray-700"></div>
          </div>
        </div>
      </div>
    </section>

    <!-- 4. Struktur Organisasi -->
    <section
      v-if="strukturList.length"
      class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12"
    >
      <h2 class="text-2xl font-bold text-center text-blue-900 dark:text-white mb-2">
        {{ t('profil.public.struktur_title') }}
      </h2>
      <p class="text-center text-sm text-gray-500 dark:text-gray-400 mb-8">
        Struktur Organisasi Dinas Pendidikan
      </p>
      <div
        class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
      >
        <div
          v-for="(item, idx) of strukturList"
          :key="idx"
          class="bg-white dark:bg-gray-800 rounded-xl shadow p-4 text-center"
        >
          <img
            v-if="item.foto_url"
            :src="item.foto_url"
            :alt="item.nama"
            class="w-20 h-20 mx-auto mb-3 rounded-full object-cover"
          />
          <h3 class="font-semibold text-gray-900 dark:text-white text-sm">
            {{ item.nama }}
          </h3>
          <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">
            {{ item.jabatan }}
          </p>
        </div>
      </div>
    </section>

    <!-- 5. Tugas & Fungsi -->
    <section
      v-if="tugasList.length"
      class="bg-blue-50 dark:bg-gray-900 py-12"
    >
      <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 class="text-2xl font-bold text-center text-blue-900 dark:text-white mb-8">
          {{ t('profil.public.tugas_title') }}
        </h2>
        <ul class="space-y-4">
          <li
            v-for="(item, idx) of tugasList"
            :key="idx"
            class="flex gap-4 bg-white dark:bg-gray-800 rounded-xl shadow p-5"
          >
            <span
              class="flex-shrink-0 flex items-center justify-center w-7 h-7 rounded-full bg-blue-600 text-white text-sm font-bold"
            >
              {{ idx + 1 }}
            </span>
            <span class="text-gray-700 dark:text-gray-200">{{ item }}</span>
          </li>
        </ul>
      </div>
    </section>

    <!-- 6. Kontak & Alamat -->
    <section
      v-if="umum.nama_resmi || umum.nama_dinas || kontak.alamat"
      class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12"
    >
      <h2 class="text-2xl font-bold text-center text-blue-900 dark:text-white mb-2">
        {{ t('profil.public.kontak_title') }}
      </h2>

      <div class="grid lg:grid-cols-2 gap-10 mt-8">
        <div class="space-y-4 text-sm">
          <div v-if="umum.nama_resmi || umum.nama_dinas">
            <h3 class="text-xl font-semibold text-blue-900 dark:text-white">
              {{ umum.nama_resmi || umum.nama_dinas }}
            </h3>
            <p v-if="umum.singkatan" class="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{{ umum.singkatan }}</p>
          </div>
          <div v-if="kontak.alamat">
            <span class="font-medium text-gray-900 dark:text-white">Alamat:</span>
            <p class="text-gray-600 dark:text-gray-300 mt-1">
              {{ kontak.alamat }}
            </p>
          </div>
          <div v-if="kontak.telepon">
            <span class="font-medium text-gray-900 dark:text-white">Telepon:</span>
            <a
              :href="`tel:${kontak.telepon}`"
              class="text-blue-700 dark:text-blue-300 hover:underline"
            >
              {{ kontak.telepon }}
            </a>
          </div>
          <div v-if="kontak.whatsapp">
            <span class="font-medium text-gray-900 dark:text-white">WhatsApp:</span>
            <a
              :href="`https://wa.me/${kontak.whatsapp.replace(/^0/, '62')}`"
              target="_blank"
              rel="noopener"
              class="text-blue-700 dark:text-blue-300 hover:underline"
            >
              {{ kontak.whatsapp }}
            </a>
          </div>
          <div v-if="kontak.jam_operasional">
            <span class="font-medium text-gray-900 dark:text-white">Jam Operasional:</span>
            <p class="text-gray-600 dark:text-gray-300 whitespace-pre-line">
              {{ kontak.jam_operasional }}
            </p>
          </div>
        </div>

        <div v-if="kontak.maps_embed_url">
          <div v-html="kontak.maps_embed_url" class="rounded-xl overflow-hidden h-64 w-full"></div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
// Fetch profil + settings (merged)
const { data: profilData, pending } = await useFetch<any>('/api/profil')
const { data: settingsData } = await useFetch<any>('/api/settings')

// Parse helpers
function parseJsonArray<T = any>(raw: string | null | undefined): T[] {
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

// Computed: profil table (rich text)
const profil = computed(() => profilData.value || {})

// Computed: settings table fields
const umum = computed(() => {
  const s = settingsData.value || {}
  return {
    nama_dinas: s.nama_dinas ?? null,
    nama_resmi: s.nama_resmi ?? null,
    singkatan: s.singkatan ?? null,
    tagline: s.tagline ?? null,
    deskripsi_pendek: s.deskripsi_pendek ?? null,
    logo_url: s.logo_url ?? null,
  }
})

const misiList = computed(() => parseJsonArray<string>(settingsData.value?.misi_json))
const sejarahList = computed(() => parseJsonArray<{ tahun: number; judul: string; deskripsi: string }>(settingsData.value?.sejarah_json))
const strukturList = computed(() => parseJsonArray<{ nama: string; jabatan: string; foto_url: string }>(settingsData.value?.struktur_json))
const tugasList = computed(() => parseJsonArray<string>(settingsData.value?.tugas_fungsi_json))

const kontak = computed(() => {
  const s = settingsData.value || {}
  return {
    alamat: s.alamat ?? null,
    koordinat_lat: s.koordinat_lat ?? null,
    koordinat_lng: s.koordinat_lng ?? null,
    maps_embed_url: s.maps_embed_url ?? null,
    telepon: s.telepon ?? null,
    whatsapp: s.whatsapp ?? null,
    jam_operasional: s.jam_operasional ?? null,
  }
})

// i18n helper
const { t } = useI18n()
</script>
