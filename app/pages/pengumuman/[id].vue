<template>
  <div class="min-h-screen bg-[var(--bg)]">
    <PublikPageHero
      :title="item?.title || $t('nav.announcements')"
      :crumbs="[
        { label: 'Beranda', to: '/' },
        { label: $t('nav.announcements'), to: '/pengumuman' },
        { label: item?.nomor || 'Detail' },
      ]"
      content-width="max-w-[820px]"
      height="compact"
    >
      <template #badge>
        <span
          v-if="item && item.prioritas !== 'BIASA'"
          class="ml-1 text-[10px] font-bold px-2 py-0.5 rounded-full"
          :class="item.prioritas === 'MENDESAK' ? 'bg-red-500 text-white' : 'bg-amber-400 text-[#0F172A]'"
        >{{ item.prioritas }}</span>
        <span v-if="item?.jenis" class="text-[10px] px-2 py-0.5 rounded-full bg-white/15 border border-white/20 text-white">{{ item.jenis }}</span>
      </template>

      <div v-if="item" class="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-blue-100/90">
        <span v-if="item.nomor">Nomor: {{ item.nomor }}</span>
        <span>{{ formatDate(item.publishedAt || item.createdAt) }}</span>
      </div>
    </PublikPageHero>

    <article class="container-page py-10 md:py-14">
      <div class="max-w-3xl mx-auto">
        <div v-if="pending" class="text-[var(--text-secondary)]">{{ $t('common.loading') }}</div>

        <template v-else-if="item">
          <div class="bg-[var(--surface)] rounded-2xl border border-[var(--border)] shadow-sm p-5 md:p-8">
            <div class="prose-content" v-html="item.content"></div>

            <p v-if="item.penandatangan" class="mt-8 text-[13px] text-[var(--text-secondary)] text-right">
              <span class="font-medium">{{ item.penandatangan }}</span><template v-if="item.jabatan"><br />{{ item.jabatan }}</template>
            </p>
          </div>

          <section v-if="item.attachments && item.attachments.length" class="mt-6">
            <h2 class="text-[15px] font-bold text-[var(--text)] mb-3 flex items-center gap-2">
              <svg class="w-5 h-5 text-[var(--text-secondary)]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
              </svg>
              Lampiran
            </h2>
            <ul class="space-y-2">
              <li v-for="a in item.attachments" :key="a.id || a.fileId">
                <a
                  :href="`/api/media/${a.fileId}?download=1`"
                  target="_blank"
                  rel="noopener"
                  class="flex items-center gap-3 p-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-2)] transition"
                >
                  <span class="shrink-0 w-9 h-9 flex items-center justify-center rounded-lg bg-red-50 text-red-600">
                    <svg class="w-5 h-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                      <line x1="16" x2="8" y1="13" y2="13" />
                      <line x1="16" x2="8" y1="17" y2="17" />
                    </svg>
                  </span>
                  <span class="min-w-0 flex-1">
                    <span class="block text-[13.5px] font-medium text-[var(--text)] truncate">{{ a.name || 'Dokumen' }}</span>
                    <span v-if="a.size" class="block text-[11.5px] text-[var(--text-secondary)]">{{ formatSize(a.size) }}</span>
                  </span>
                  <span class="shrink-0 text-[11.5px] font-semibold text-brand-700 flex items-center gap-1">
                    Unduh
                    <svg class="w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="17 8 12 3 7 8" />
                      <line x1="12" x2="12" y1="3" y2="15" />
                    </svg>
                  </span>
                </a>
              </li>
            </ul>
          </section>

          <NuxtLink
            :to="localePath('/pengumuman')"
            class="mt-8 inline-flex items-center gap-2 text-[13px] font-semibold text-brand-700 hover:text-brand-800 transition"
          >
            ← {{ $t('pengumuman.backToList') }}
          </NuxtLink>
        </template>

        <p v-else class="text-[var(--text-secondary)]">{{ $t('common.noData') }}</p>
      </div>
    </article>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const localePath = useLocalePath()
const { data: item, pending } = await useFetch<any>(() => `/api/pengumuman/${route.params.id}`)

function formatDate(input: any) {
  if (!input) return ''
  const d = new Date(input)
  if (Number.isNaN(d.getTime())) return input
  return d.toLocaleString(dateLocaleTag(), { day: '2-digit', month: 'long', year: 'numeric' })
}
function formatSize(bytes: number) {
  if (!bytes) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

onMounted(() => {
  if (route.params.id) $fetch(`/api/pengumuman/${route.params.id}/view`, { method: 'POST' }).catch(() => {})
})
</script>
