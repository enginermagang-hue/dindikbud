<template>
  <AdminFormRichText v-model="model" preset="basic" :min-height="180" placeholder="Tulis konten di sini..." />
</template>

<script setup lang="ts">
/**
 * Pembungkus tipis `AdminFormRichText` untuk pemanggil lama.
 *
 * Komponen ini dulu memuat salinan konfigurasi CKEditor sendiri (salinan ketiga
 * di repo). Konfigurasi, adaptor unggah, dan fallback textarea sekarang hanya
 * ada di `AdminFormRichText`; berkas ini tinggal meneruskan `v-model` agar
 * `app/pages/admin/profil/index.vue` — yang berada di luar cakupan tiket ini —
 * tetap berjalan tanpa perubahan.
 */
const model = defineModel<string>({ default: '' })
</script>
