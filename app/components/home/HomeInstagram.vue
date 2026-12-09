<template>
  <div v-if="enabled" class="h-full flex flex-col rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 md:p-6 shadow-sm">
    <div class="flex items-center gap-3">
      <img
        v-if="profile?.profilePictureUrl"
        :src="profile.profilePictureUrl"
        alt="Instagram"
        class="w-12 h-12 rounded-full object-cover ring-2 ring-pink-100"
      />
      <div
        v-else
        class="w-12 h-12 rounded-full bg-gradient-to-br from-pink-500 to-rose-600 text-white grid place-items-center font-bold"
      >
        IG
      </div>
      <div class="min-w-0 flex-1">
        <div class="font-bold text-[var(--text)] truncate">@{{ profile?.username || 'instagram' }}</div>
        <div class="text-[12px] text-[var(--text-secondary)]">
          {{ formatNumber(followers) }} followers • {{ formatNumber(posts) }} posts
        </div>
      </div>
      <a
        :href="profileUrl"
        target="_blank"
        rel="noopener"
        class="shrink-0 text-[12px] font-semibold text-pink-600 hover:underline"
      >
        Profil
      </a>
    </div>

    <div v-if="items.length" class="mt-4 flex-1 min-h-0 grid grid-cols-3 gap-2 overflow-y-auto pr-1 content-start">
      <a
        v-for="item in items"
        :key="item.id"
        :href="item.permalink"
        target="_blank"
        rel="noopener"
        class="group relative block aspect-square overflow-hidden rounded-xl bg-[var(--surface-2)]"
        :title="item.caption || ''"
      >
        <img
          :src="item.mediaUrl"
          :alt="item.caption || 'Instagram post'"
          class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
      </a>
    </div>

    <p v-else class="mt-4 text-[13px] text-[var(--text-secondary)]">
      Belum ada post Instagram.
    </p>
  </div>
</template>

<script setup lang="ts">
const { data: settingsData } = await useFetch<any>('/api/settings')
const { data: igData } = await useFetch<any>('/api/social/instagram')

const settings = computed(() => settingsData.value || {})
const enabled = computed(() => (settings.value.ig_enabled ?? 'true') !== 'false')

const postCount = computed(() => Number(settings.value.ig_post_count) || 9)

const items = computed<any[]>(() => {
  const rows = igData.value?.items || []
  return Array.isArray(rows) ? rows.slice(0, postCount.value) : []
})

const profile = computed<any>(() => igData.value?.profile || null)

const followers = computed(() => Number(profile.value?.followersCount) || 0)
const posts = computed(() => Number(profile.value?.mediaCount) || items.value.length)

const profileUrl = computed(() => {
  const username = profile.value?.username
  return username ? `https://instagram.com/${username}` : 'https://instagram.com'
})

function formatNumber(n: any) {
  const v = Number(n) || 0
  if (v >= 1_000_000) return (v / 1_000_000).toFixed(1).replace('.0', '') + 'M'
  if (v >= 1000) return (v / 1000).toFixed(1).replace('.0', '') + 'K'
  return String(v)
}
</script>