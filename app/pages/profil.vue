<template>
  <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
    <h1 class="text-3xl font-bold mb-8">{{ $t('nav.profile') }}</h1>
    <div v-if="pending" class="text-gray-500">{{ $t('common.loading') }}</div>
    <div v-else class="space-y-10">
      <section v-if="profil.visi || profil.misi">
        <h2 class="text-xl font-bold mb-3">Visi &amp; Misi</h2>
        <div v-if="profil.visi" class="prose dark:prose-invert max-w-none mb-5">
          <h3 class="text-base font-semibold mb-2">Visi</h3>
          <div v-html="profil.visi"></div>
        </div>
        <div v-if="profil.misi" class="prose dark:prose-invert max-w-none">
          <h3 class="text-base font-semibold mb-2">Misi</h3>
          <div v-html="profil.misi"></div>
        </div>
      </section>

      <section v-if="profil.sejarah">
        <h2 class="text-xl font-bold mb-3">Sejarah</h2>
        <div class="prose dark:prose-invert max-w-none" v-html="profil.sejarah"></div>
      </section>

      <section v-if="profil.struktur">
        <h2 class="text-xl font-bold mb-3">Struktur Organisasi</h2>
        <div class="prose dark:prose-invert max-w-none" v-html="profil.struktur"></div>
      </section>

      <section v-if="profil.tugas_fungsi">
        <h2 class="text-xl font-bold mb-3">Tugas &amp; Fungsi</h2>
        <div class="prose dark:prose-invert max-w-none" v-html="profil.tugas_fungsi"></div>
      </section>

      <p v-if="!pending && !hasContent" class="text-gray-500">{{ $t('common.noData') }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
const { data, pending } = await useFetch<any>('/api/profil')
const profil = computed(() => data.value || {})
const hasContent = computed(() => {
  const v = profil.value
  return !!(v.visi || v.misi || v.sejarah || v.struktur || v.tugas_fungsi)
})
</script>
