<template>
  <div class="min-h-screen bg-[var(--bg)]">
    <!-- ================= Kunci password ================= -->
    <section v-if="item?.locked" class="max-w-xl mx-auto px-4 py-16">
      <div class="bg-[var(--surface)] rounded-[18px] border border-[var(--border)] shadow-[0_16px_40px_-24px_rgba(15,23,42,0.35)] overflow-hidden">
        <img v-if="item.coverImageId" :src="`/api/media/${item.coverImageId}`" :alt="item.title" class="w-full h-40 object-cover" />
        <div class="p-6">
          <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-[10.5px] font-bold tracking-widest uppercase">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            Berita Terkunci
          </span>
          <h1 class="mt-3 font-display font-black text-[22px] leading-tight tracking-tight text-[var(--text)]">{{ item.title }}</h1>
          <p v-if="item.excerpt" class="mt-2 text-[13px] leading-6 text-[var(--text-secondary)]">{{ item.excerpt }}</p>
          <form class="mt-5 space-y-2" @submit.prevent="unlock">
            <label for="berita-password" class="block text-[11px] font-semibold uppercase tracking-wide text-[var(--text-secondary)]">Password</label>
            <input
              id="berita-password"
              v-model="passwordInput"
              type="password"
              autocomplete="current-password"
              placeholder="Masukkan password dari redaksi"
              class="w-full h-11 px-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] text-[13.5px] outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-50"
            />
            <p v-if="unlockError" class="text-[12px] text-red-600">{{ unlockError }}</p>
            <button
              type="submit"
              :disabled="unlocking"
              class="w-full h-11 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-[13.5px] disabled:opacity-60"
            >
              {{ unlocking ? 'Memeriksa...' : 'Buka Berita' }}
            </button>
          </form>
        </div>
      </div>
    </section>

    <!-- ================= Loading ================= -->
    <div v-else-if="pending" class="container-page py-16">
      <div class="h-8 w-2/3 rounded-lg bg-[var(--surface-2)] animate-pulse"></div>
      <div class="mt-4 h-4 w-1/3 rounded bg-[var(--surface-2)] animate-pulse"></div>
      <div class="mt-6 h-64 rounded-2xl bg-[var(--surface-2)] animate-pulse"></div>
    </div>

    <!-- ================= Artikel ================= -->
    <article v-else-if="item" :class="containerClass">
      <!-- Breadcrumb -->
      <nav class="flex flex-wrap items-center gap-1.5 text-[12px] font-medium text-[var(--text-secondary)]">
        <NuxtLink :to="localePath('/')" class="hover:text-blue-600">Beranda</NuxtLink>
        <span class="text-[var(--text-muted)]">/</span>
        <NuxtLink :to="localePath('/berita')" class="hover:text-blue-600">Berita</NuxtLink>
        <template v-if="item.categoryName">
          <span class="text-[var(--text-muted)]">/</span>
          <NuxtLink :to="localePath('/berita?kategori=' + encodeURIComponent(item.categoryName))" class="hover:text-blue-600">{{ item.categoryName }}</NuxtLink>
        </template>
        <span v-if="updatedLabel" class="ml-auto hidden sm:inline-flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
          <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
          {{ updatedLabel }}
        </span>
      </nav>

      <!-- Badge -->
      <div class="mt-4 flex flex-wrap items-center gap-2">
        <span
          v-if="item.breakingNews"
          class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-500 text-white text-[10px] font-black tracking-widest uppercase"
        >
          <span class="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>
          Breaking News
        </span>
        <span v-if="item.categoryName" class="px-2.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-[10.5px] font-bold uppercase tracking-wide text-blue-700">
          {{ item.categoryName }}
        </span>
        <span v-if="isNew" class="px-2.5 py-1 rounded-full bg-emerald-500 text-white text-[10.5px] font-black tracking-wide">
          BARU
        </span>
        <span v-if="isPopular" class="px-2.5 py-1 rounded-full bg-[#0F172A] text-white text-[10.5px] font-black tracking-wide">
          POPULER
        </span>
      </div>

      <h1 :class="titleClass">{{ item.title }}</h1>

      <!-- Meta penulis -->
      <div class="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-[12.5px] text-[var(--text-secondary)]">
        <span class="inline-flex items-center gap-1.5">
          <span class="w-7 h-7 rounded-full bg-gradient-to-br from-[#0F4C75] to-[#2563EB] text-white grid place-items-center text-[10px] font-black">{{ initials(item.authorName) }}</span>
          <span class="min-w-0">
            <span class="block font-bold text-[var(--text)] leading-tight">{{ item.authorName || 'Redaksi' }}</span>
            <span v-if="item.authorJabatan" class="block text-[11px] text-[var(--text-muted)] leading-tight">{{ item.authorJabatan }}</span>
          </span>
        </span>
        <span class="text-[var(--text-muted)]">•</span>
        <span class="inline-flex items-center gap-1">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
          {{ formatDateTime(item.publishedAt) }}
        </span>
        <span class="text-[var(--text-muted)]">•</span>
        <span class="inline-flex items-center gap-1">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>
          {{ formatViews(item.views) }} dibaca
        </span>
        <span class="text-[var(--text-muted)]">•</span>
        <span class="inline-flex items-center gap-1">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
          {{ item.komentarCount || 0 }} komentar
        </span>
        <span class="text-[var(--text-muted)]">•</span>
        <span class="inline-flex items-center gap-1">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          {{ readingMinutes }} mnt baca
        </span>
      </div>

      <!-- Aksi: share + skala teks -->
      <div class="no-print mt-4 flex flex-wrap items-center gap-2">
        <ShareBar :title="item.title" @notify="notify" />
        <div class="ml-auto flex items-center gap-1">
          <span class="text-[11px] font-bold text-[var(--text-muted)] mr-1 hidden sm:inline">Ukuran teks</span>
          <button type="button" aria-label="Perkecil teks artikel" class="w-7 h-7 rounded-full bg-[var(--surface)] border border-[var(--border)] text-[12px] font-bold text-[var(--text-secondary)] hover:bg-[var(--surface-2)]" @click="changeScale(-5)">A-</button>
          <button type="button" aria-label="Perbesar teks artikel" class="w-7 h-7 rounded-full bg-[var(--surface)] border border-[var(--border)] text-[12px] font-bold text-[var(--text-secondary)] hover:bg-[var(--surface-2)]" @click="changeScale(5)">A+</button>
        </div>
      </div>

      <!-- Tag -->
      <div v-if="tagList.length" class="mt-4 flex flex-wrap items-center gap-1.5">
        <NuxtLink
          v-for="t in tagList"
          :key="t"
          :to="localePath('/berita?search=' + encodeURIComponent(t))"
          class="px-2.5 py-1 rounded-full bg-[var(--surface-2)] text-[11.5px] font-semibold text-[var(--text-secondary)] hover:bg-[var(--border)] hover:text-[var(--text)] transition"
        >
          #{{ t }}
        </NuxtLink>
      </div>

      <!-- Cover -->
      <figure v-if="item.coverImageId" class="mt-6 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface-2)]">
        <img :src="`/api/media/${item.coverImageId}`" :alt="item.title" :class="coverClass" />
        <figcaption v-if="coverCaption" class="px-4 py-2.5 bg-[var(--surface)] text-[11.5px] text-[var(--text-secondary)] border-t border-[var(--border)]">
          {{ coverCaption }}
        </figcaption>
      </figure>

      <!-- Grid: konten (+ sidebar untuk template default) -->
      <div class="mt-6" :class="withSidebar ? 'grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6 items-start' : ''">
        <div class="min-w-0">
          <p v-if="item.excerpt" class="text-[15px] leading-7 font-medium text-[var(--text)] border-l-4 border-blue-500 pl-4">
            {{ item.excerpt }}
          </p>

          <div
            :class="['prose-content text-[var(--text)]', wide ? 'prose-wide' : '']"
            :style="{ fontSize: `${articleScale}%` }"
            v-html="item.content"
          ></div>

          <!-- Sumber -->
          <p v-if="item.source" class="mt-4 text-[12px] text-[var(--text-secondary)]">
            <span class="font-semibold text-[var(--text-secondary)]">Sumber:</span> {{ item.source }}
          </p>

          <!-- Lampiran dokumen -->
          <section v-if="item.attachments && item.attachments.length" class="mt-8 pt-6 border-t border-[var(--border)]">
            <h2 class="text-[15px] font-bold mb-3 flex items-center gap-2 text-[var(--text)]">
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
                    <span class="block text-sm font-medium truncate text-[var(--text)]">{{ a.name || 'Dokumen' }}</span>
                    <span v-if="a.size" class="block text-xs text-[var(--text-secondary)]">{{ formatSize(a.size) }}</span>
                  </span>
                  <span class="shrink-0 text-xs font-medium text-blue-600 flex items-center gap-1">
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

          <!-- Galeri foto kegiatan -->
          <section v-if="item.gallery && item.gallery.length" class="mt-8 pt-6 border-t border-[var(--border)]">
            <h2 class="text-[15px] font-bold mb-3 flex items-center gap-2 text-[var(--text)]">
              <svg class="w-5 h-5 text-[var(--text-secondary)]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
                <circle cx="9" cy="9" r="2" />
                <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
              </svg>
              Galeri Kegiatan
            </h2>
            <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <a
                v-for="g in item.gallery"
                :key="g.id || g.fileId"
                :href="`/api/media/${g.fileId}`"
                target="_blank"
                rel="noopener"
                class="block overflow-hidden rounded-xl border border-[var(--border)] hover:opacity-90 transition"
              >
                <img :src="`/api/media/${g.fileId}`" :alt="g.name || 'Foto kegiatan'" class="w-full h-36 sm:h-44 object-cover" loading="lazy" />
              </a>
            </div>
          </section>

          <!-- Penulis -->
          <div class="mt-10">
            <AuthorCard
              :name="item.authorName"
              :jabatan="item.authorJabatan"
              :bidang="item.authorBidang"
              :is-redaksi="isRedaksi"
              :article-count="item.authorArticleCount || 0"
            />
          </div>

          <!-- Sebelum / berikut -->
          <div v-if="item.prev || item.next" class="no-print mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <NuxtLink
              v-if="item.prev"
              :to="localePath('/berita/' + item.prev.slug)"
              class="group rounded-[16px] border border-[var(--border)] bg-[var(--surface)] p-4 flex gap-3 hover:border-[var(--text-muted)] hover:shadow-sm transition min-w-0"
            >
              <div v-if="item.prev.coverImageId" class="w-14 h-14 rounded-xl overflow-hidden bg-[var(--surface-2)] shrink-0">
                <img :src="`/api/media/${item.prev.coverImageId}`" :alt="item.prev.title" class="w-full h-full object-cover" loading="lazy" />
              </div>
              <div class="min-w-0">
                <div class="text-[10.5px] font-black tracking-widest text-[var(--text-muted)]">◀ SEBELUMNYA</div>
                <div class="text-[13.5px] font-bold text-[var(--text)] leading-snug mt-1 line-clamp-2 group-hover:text-blue-600 transition">{{ item.prev.title }}</div>
              </div>
            </NuxtLink>
            <div v-else class="hidden sm:block"></div>
            <NuxtLink
              v-if="item.next"
              :to="localePath('/berita/' + item.next.slug)"
              class="group rounded-[16px] border border-[var(--border)] bg-[var(--surface)] p-4 flex gap-3 hover:border-[var(--text-muted)] hover:shadow-sm transition min-w-0 sm:text-right sm:flex-row-reverse"
            >
              <div v-if="item.next.coverImageId" class="w-14 h-14 rounded-xl overflow-hidden bg-[var(--surface-2)] shrink-0">
                <img :src="`/api/media/${item.next.coverImageId}`" :alt="item.next.title" class="w-full h-full object-cover" loading="lazy" />
              </div>
              <div class="min-w-0 flex-1">
                <div class="text-[10.5px] font-black tracking-widest text-[var(--text-muted)]">SELANJUTNYA ▶</div>
                <div class="text-[13.5px] font-bold text-[var(--text)] leading-snug mt-1 line-clamp-2 group-hover:text-blue-600 transition">{{ item.next.title }}</div>
              </div>
            </NuxtLink>
          </div>

          <!-- Berita terkait -->
          <div v-if="relatedCards.length" class="mt-10">
            <div class="flex items-center justify-between mb-4">
              <h2 class="font-display font-black text-[20px] text-[var(--text)]">Berita Terkait</h2>
              <NuxtLink :to="localePath('/berita')" class="text-[12px] font-bold text-blue-600 hover:underline">Lihat Semua →</NuxtLink>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <NuxtLink
                v-for="r in relatedCards"
                :key="r.id"
                :to="localePath('/berita/' + r.slug)"
                class="group rounded-[18px] border border-[var(--border)] bg-[var(--surface)] overflow-hidden hover:shadow-[0_16px_40px_-24px_rgba(15,23,42,0.35)] hover:border-[var(--text-muted)] transition text-left min-w-0"
              >
                <div class="relative h-32 overflow-hidden bg-[var(--surface-2)]">
                  <img
                    v-if="r.coverImageId"
                    :src="`/api/media/${r.coverImageId}`"
                    :alt="r.title"
                    class="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                    loading="lazy"
                  />
                  <div v-else class="w-full h-full grid place-items-center text-[var(--text-muted)] text-[22px] font-black">
                    {{ (r.categoryName || 'B').charAt(0) }}
                  </div>
                  <span v-if="r.categoryName" class="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-white/95 text-[10px] font-bold text-[#0F172A] shadow-sm">
                    {{ r.categoryName }}
                  </span>
                </div>
                <div class="p-3.5">
                  <h3 class="text-[13px] font-bold leading-snug text-[var(--text)] line-clamp-2 group-hover:text-blue-600 transition">{{ r.title }}</h3>
                  <div class="mt-1.5 flex items-center gap-1.5 text-[10.5px] text-[var(--text-secondary)]">
                    <span>{{ formatDate(r.publishedAt) }}</span>
                    <span>•</span>
                    <span>{{ formatViews(r.views) }} dibaca</span>
                  </div>
                </div>
              </NuxtLink>
            </div>
          </div>

          <!-- Komentar -->
          <BeritaKomentar
            :berita-id="item.id"
            :allow-comments="item.allowComments"
            :slug="route.params.slug as string"
            @new-comment="refreshCommentCount"
          />
        </div>

        <!-- Sidebar (template default) -->
        <aside v-if="withSidebar" class="min-w-0">
          <div class="lg:sticky lg:top-[calc(var(--header-h)+16px)]">
            <BeritaSidebar
              :title="item.title"
              :popular="popular"
              :tags="popularTags"
              @notify="notify"
            />
            <NuxtLink
              :to="localePath('/berita')"
              class="mt-4 flex items-center justify-center gap-1.5 h-10 rounded-xl bg-[#0F172A] text-white text-[12.5px] font-semibold hover:bg-slate-800 transition"
            >
              Lihat Semua Berita
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
            </NuxtLink>
          </div>
        </aside>
      </div>
    </article>

    <!-- ================= Tidak ditemukan ================= -->
    <div v-else class="max-w-3xl mx-auto px-4 py-20 text-center">
      <p class="text-[14px] font-semibold text-[var(--text)]">{{ $t('common.noData') }}</p>
      <NuxtLink :to="localePath('/berita')" class="mt-4 inline-block text-[13px] font-semibold text-blue-600 hover:underline">Kembali ke daftar berita</NuxtLink>
    </div>

    <!-- Toast -->
    <Transition name="berita-toast">
      <div
        v-if="toast"
        class="no-print fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#0F172A] text-white pl-4 pr-5 py-3 rounded-full text-[13px] font-semibold shadow-2xl flex items-center gap-2 max-w-[calc(100vw-2rem)]"
      >
        <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0"></span>
        <span class="truncate">{{ toast }}</span>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import ShareBar from '~/components/publik/ShareBar.vue'
import AuthorCard from '~/components/publik/AuthorCard.vue'
import BeritaSidebar from '~/components/publik/BeritaSidebar.vue'

const route = useRoute()
const localePath = useLocalePath()
const { data: item, pending, refresh } = await useFetch<any>(() => `/api/berita/${route.params.slug}`)

// --- Template layout (dari Pengaturan Lanjutan di editor) ---
const template = computed(() => item.value?.template || 'default')
const withSidebar = computed(() => template.value === 'default')
const wide = computed(() => template.value === 'full-width')

const containerClass = computed(() =>
  template.value === 'no-sidebar'
    ? 'mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-10'
    : 'container-page py-10',
)

const titleClass = computed(() => {
  if (wide.value) return 'mt-3 font-display font-black text-[30px] md:text-[40px] leading-[1.12] tracking-tight text-[var(--text)] max-w-[900px]'
  if (template.value === 'no-sidebar') return 'mt-3 font-display font-black text-[26px] md:text-[34px] leading-[1.15] tracking-tight text-[var(--text)]'
  return 'mt-3 font-display font-black text-[26px] md:text-[36px] leading-[1.15] tracking-tight text-[var(--text)] max-w-[760px]'
})

const coverClass = computed(() => {
  const h = wide.value ? 'h-64 md:h-[440px]' : 'h-56 md:h-[360px]'
  return `w-full ${h} object-cover`
})

const coverCaption = computed(() => {
  if (!item.value?.coverImageId) return ''
  return item.value?.source
    ? `Foto: ${item.value.source}`
    : 'Dokumentasi Disdikbud NTT'
})

const related = computed<any[]>(() => item.value?.related || [])
const popular = computed<any[]>(() => item.value?.popular || [])
const popularTags = computed<string[]>(() => item.value?.popularTags || [])

const relatedCards = computed<any[]>(() => {
  const cards = [...related.value]
  if (cards.length < 3) {
    for (const p of popular.value) {
      if (cards.length >= 3) break
      if (!cards.some((c) => c.id === p.id)) cards.push(p)
    }
  }
  return cards.slice(0, 3)
})

// Badge BARU: terbit ≤ 7 hari. POPULER: masuk 3 teratas daftar populer.
const isNew = computed(() => {
  const d = new Date(item.value?.publishedAt || 0).getTime()
  if (!d) return false
  return Date.now() - d <= 7 * 86400000
})
const isPopular = computed(() => {
  const id = item.value?.id
  if (!id || !popular.value.length) return false
  return popular.value.slice(0, 3).some((p: any) => p.id === id)
    || (Number(item.value?.views) || 0) >= Number(popular.value[0]?.views || Infinity)
})

const isRedaksi = computed(() => {
  const role = String(item.value?.authorRole || '')
  return role === 'superadmin' || role === 'admin' || role === 'editor'
})

const tagList = computed<string[]>(() =>
  String(item.value?.tags || '')
    .split(',')
    .map((t) => t.trim().replace(/^#/, ''))
    .filter(Boolean),
)

const readingMinutes = computed(() => {
  const text = String(item.value?.excerpt || '') + ' ' + stripHtml(String(item.value?.content || ''))
  const words = text.trim().split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(words / 200))
})

// Label "Diperbarui X lalu" bila updatedAt jauh lebih baru dari publishedAt.
const updatedLabel = computed(() => {
  const pub = new Date(item.value?.publishedAt || 0).getTime()
  const upd = new Date(item.value?.updatedAt || 0).getTime()
  if (!pub || !upd || upd - pub < 3600000) return ''
  return `Diperbarui ${relativeTime(upd)}`
})

// --- SEO dari Pengaturan Lanjutan ---
useSeoMeta({
  title: () => item.value?.seoTitle || item.value?.title || 'Berita',
  description: () => item.value?.seoDescription || item.value?.excerpt || '',
  ogTitle: () => item.value?.seoTitle || item.value?.title || 'Berita',
  ogDescription: () => item.value?.seoDescription || item.value?.excerpt || '',
  ogType: 'article',
  ogImage: () => (item.value?.coverImageId ? `/api/media/${item.value.coverImageId}` : undefined),
  twitterCard: 'summary_large_image',
})
useHead(() => ({
  meta: item.value?.publishedAt
    ? [{ property: 'article:published_time', content: new Date(item.value.publishedAt).toISOString() }]
    : [],
}))

// --- Skala teks artikel (independen dari A-/A+ global karena artikel memakai px) ---
const articleScale = ref(100)
onMounted(() => {
  const saved = Number(localStorage.getItem('berita-font-scale'))
  if (saved >= 85 && saved <= 125) articleScale.value = saved
})
function changeScale(delta: number) {
  articleScale.value = Math.min(125, Math.max(85, articleScale.value + delta))
  try {
    localStorage.setItem('berita-font-scale', String(articleScale.value))
  } catch {}
}

// --- Toast ---
const toast = ref('')
let toastTimer: ReturnType<typeof setTimeout> | null = null
function notify(message: string) {
  toast.value = message
  if (toastTimer) clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { toast.value = '' }, 2800)
}

async function refreshCommentCount() {
  await refresh()
}

// --- Buka berita ber-password ---
const passwordInput = ref('')
const unlocking = ref(false)
const unlockError = ref('')

async function unlock() {
  if (!passwordInput.value || unlocking.value) return
  unlocking.value = true
  unlockError.value = ''
  try {
    await $fetch(`/api/berita/${route.params.slug}/unlock`, {
      method: 'POST',
      body: { password: passwordInput.value },
    })
    passwordInput.value = ''
    await refresh()
  } catch (e: any) {
    unlockError.value = e?.data?.statusMessage || 'Password salah'
  } finally {
    unlocking.value = false
  }
}

// --- Formatter ---
function formatDate(input: any) {
  if (!input) return ''
  const d = new Date(input)
  if (Number.isNaN(d.getTime())) return String(input)
  return d.toLocaleDateString(dateLocaleTag(), { day: '2-digit', month: 'long', year: 'numeric' })
}

function formatDateTime(input: any) {
  if (!input) return ''
  const d = new Date(input)
  if (Number.isNaN(d.getTime())) return String(input)
  return d.toLocaleDateString(dateLocaleTag(), { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

function relativeTime(ts: number) {
  const diff = Date.now() - ts
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'baru saja'
  if (mins < 60) return `${mins} mnt lalu`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours} jam lalu`
  const days = Math.floor(hours / 24)
  if (days < 30) return `${days} hari lalu`
  return new Date(ts).toLocaleDateString(dateLocaleTag(), { day: '2-digit', month: 'short', year: 'numeric' })
}

function stripHtml(html: string) {
  return html.replace(/<[^>]*>/g, ' ').replace(/&[a-z]+;/gi, ' ')
}

function formatViews(n: any) {
  const v = Number(n) || 0
  if (v >= 1000) return (v / 1000).toFixed(1).replace('.0', '') + 'K'
  return String(v)
}

function initials(name: string) {
  if (!name) return 'RD'
  return name.split(/\s+/).map((w) => w.charAt(0)).slice(0, 2).join('').toUpperCase()
}

function formatSize(bytes: number) {
  if (!bytes) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1048576).toFixed(1)} MB`
}
</script>

<style scoped>
/* Template full-width: tipografi sedikit lebih besar agar ruang terpakai. */
.prose-wide {
  font-size: 16.5px;
  line-height: 1.8;
  max-width: 900px;
}

.berita-toast-enter-active,
.berita-toast-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}
.berita-toast-enter-from,
.berita-toast-leave-to {
  opacity: 0;
  transform: translate(-50%, 12px);
}
</style>
