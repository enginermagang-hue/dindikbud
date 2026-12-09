<template>
  <div v-if="enabled" class="h-full flex flex-col rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 md:p-6 shadow-sm">
    <div class="flex items-center gap-3">
      <img
        v-if="channel?.thumbnail"
        :src="channel.thumbnail"
        alt="YouTube"
        class="w-12 h-12 rounded-full object-cover ring-2 ring-red-100"
      />
      <div
        v-else
        class="w-12 h-12 rounded-full bg-gradient-to-br from-red-500 to-rose-600 text-white grid place-items-center font-bold"
      >
        YT
      </div>
      <div class="min-w-0 flex-1">
        <div class="font-bold text-[var(--text)] truncate">{{ channel?.title || 'YouTube' }}</div>
        <div class="text-[12px] text-[var(--text-secondary)]">
          {{ formatNumber(subscribers) }} subscribers • {{ items.length }} videos
        </div>
      </div>
      <a
        :href="channelUrl"
        target="_blank"
        rel="noopener"
        class="shrink-0 text-[12px] font-semibold text-red-600 hover:underline"
      >
        Channel
      </a>
    </div>

    <div v-if="items.length" class="mt-4 flex-1 min-h-0 space-y-3 overflow-y-auto pr-1 scrollbar-hidden">
      <a
        v-for="video in items"
        :key="video.id"
        :href="video.url"
        target="_blank"
        rel="noopener"
        class="group flex gap-3 rounded-2xl p-2 -m-2 hover:bg-[var(--surface-2)] transition"
      >
        <div class="relative w-28 h-16 shrink-0 overflow-hidden rounded-xl bg-[var(--surface-2)]">
          <img
            v-if="video.thumbnail"
            :src="video.thumbnail"
            :alt="video.title"
            class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
          <div class="absolute inset-0 grid place-items-center bg-black/20">
            <span class="w-8 h-8 rounded-full bg-white/90 grid place-items-center group-hover:scale-110 transition">
              <svg class="w-3.5 h-3.5 text-red-600 ml-0.5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5v14l11-7L8 5Z" />
              </svg>
            </span>
          </div>
        </div>
        <div class="min-w-0 flex-1">
          <h4 class="text-[13px] font-semibold leading-snug text-[var(--text)] line-clamp-2 group-hover:text-red-600 transition">
            {{ video.title }}
          </h4>
          <p class="mt-1 text-[11px] text-[var(--text-secondary)]">
            {{ formatDate(video.publishedAt) }}
          </p>
        </div>
      </a>
    </div>

    <p v-else class="mt-4 text-[13px] text-[var(--text-secondary)]">
      Belum ada video YouTube.
    </p>
  </div>
</template>

<style scoped>
.scrollbar-hidden {
  scrollbar-width: none;
  -ms-overflow-style: none;
}
.scrollbar-hidden::-webkit-scrollbar {
  display: none;
}
</style>

<script setup lang="ts">
const { data: settingsData } = await useFetch<any>('/api/settings')
const { data: ytData } = await useFetch<any>('/api/social/youtube')

const settings = computed(() => settingsData.value || {})
const enabled = computed(() => (settings.value.yt_enabled ?? 'true') !== 'false')

const items = computed<any[]>(() => {
  const rows = ytData.value?.items || []
  return Array.isArray(rows) ? rows.slice(0, 4) : []
})

const channel = computed<any>(() => ytData.value?.channel || null)

const subscribers = computed(() => Number(channel.value?.subscriberCount) || 0)

const channelUrl = computed(() => {
  // API YouTube tidak mengembalikan id channel; gunakan channelId dari settings bila ada.
  const channelId = settings.value.yt_channel_id
  if (channelId) return `https://www.youtube.com/channel/${channelId}`
  return 'https://www.youtube.com'
})

function formatDate(input: any) {
  if (!input) return ''
  const d = new Date(input)
  if (Number.isNaN(d.getTime())) return String(input)
  return d.toLocaleDateString(dateLocaleTag(), { day: '2-digit', month: 'short', year: 'numeric' })
}

function formatNumber(n: any) {
  const v = Number(n) || 0
  if (v >= 1_000_000) return (v / 1_000_000).toFixed(1).replace('.0', '') + 'M'
  if (v >= 1000) return (v / 1000).toFixed(1).replace('.0', '') + 'K'
  return String(v)
}
</script>