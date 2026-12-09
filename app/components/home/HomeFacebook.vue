<template>
  <div v-if="enabled" class="h-full flex flex-col rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 md:p-6 shadow-sm">
    <div class="flex items-center gap-3">
      <div class="w-12 h-12 rounded-full bg-gradient-to-br from-blue-600 to-indigo-700 text-white grid place-items-center font-bold">
        FB
      </div>
      <div class="min-w-0 flex-1">
        <div class="font-bold text-[var(--text)] truncate">Facebook</div>
        <div class="text-[12px] text-[var(--text-secondary)]">
          {{ items.length }} posts
        </div>
      </div>
      <a
        :href="pageUrl"
        target="_blank"
        rel="noopener"
        class="shrink-0 text-[12px] font-semibold text-blue-600 hover:underline"
      >
        Halaman
      </a>
    </div>

    <div v-if="items.length" class="mt-4 flex-1 min-h-0 space-y-3 overflow-y-auto pr-1">
      <a
        v-for="post in items"
        :key="post.id"
        :href="post.permalink"
        target="_blank"
        rel="noopener"
        class="group flex gap-3 rounded-2xl p-2 -m-2 hover:bg-[var(--surface-2)] transition"
      >
        <div class="relative w-16 h-16 shrink-0 overflow-hidden rounded-xl bg-[var(--surface-2)]">
          <img
            v-if="post.picture"
            :src="post.picture"
            :alt="post.message || 'Facebook post'"
            class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
          <div v-else class="w-full h-full grid place-items-center text-blue-600 font-bold">
            FB
          </div>
        </div>
        <div class="min-w-0 flex-1">
          <p class="text-[12.5px] leading-snug text-[var(--text)] line-clamp-3">
            {{ messagePreview(post.message) }}
          </p>
          <p class="mt-1 text-[11px] text-[var(--text-secondary)]">
            {{ formatDate(post.createdTime) }}
          </p>
        </div>
      </a>
    </div>

    <p v-else class="mt-4 text-[13px] text-[var(--text-secondary)]">
      Belum ada post Facebook.
    </p>
  </div>
</template>

<script setup lang="ts">
const { data: settingsData } = await useFetch<any>('/api/settings')
const { data: fbData } = await useFetch<any>('/api/social/facebook')

const settings = computed(() => settingsData.value || {})
const enabled = computed(() => (settings.value.fb_enabled ?? 'false') !== 'false')

const postCount = computed(() => Number(settings.value.fb_post_count) || 6)

const items = computed<any[]>(() => {
  const rows = fbData.value?.items || []
  return Array.isArray(rows) ? rows.slice(0, postCount.value) : []
})

const pageId = computed(() => settings.value.fb_page_id || '')
const pageUrl = computed(() => {
  if (pageId.value) return `https://facebook.com/${pageId.value}`
  return 'https://facebook.com'
})

function messagePreview(message: any) {
  const text = String(message || '').trim()
  if (!text) return 'Tanpa pesan.'
  const words = text.split(/\s+/).filter(Boolean)
  if (words.length <= 80) return text
  return `${words.slice(0, 80).join(' ')}...`
}

function formatDate(input: any) {
  if (!input) return ''
  const d = new Date(input)
  if (Number.isNaN(d.getTime())) return String(input)
  return d.toLocaleDateString(dateLocaleTag(), { day: '2-digit', month: 'short', year: 'numeric' })
}
</script>