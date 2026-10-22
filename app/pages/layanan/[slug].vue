<template>
  <div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
    <NuxtLink :to="localePath('/layanan')" class="text-primary-600 text-sm mb-4 inline-block">← {{ $t('layanan.back') }}</NuxtLink>

    <div v-if="pending" class="text-gray-500">{{ $t('common.loading') }}</div>

    <article v-else-if="item">
      <div class="flex items-start gap-4 mb-4">
        <div class="w-14 h-14 rounded-xl bg-primary-100 text-primary-600 flex items-center justify-center overflow-hidden shrink-0 dark:bg-primary-500/10 dark:text-primary-400">
          <img v-if="item.iconImageId" :src="`/api/media/${item.iconImageId}`" alt="" class="w-full h-full object-cover" />
          <LayananIcon v-else :name="item.icon" class="w-7 h-7" />
        </div>
        <div class="min-w-0">
          <h1 class="text-3xl font-bold leading-tight">{{ item.title }}</h1>
          <p v-if="item.description" class="text-gray-600 dark:text-gray-400 mt-1">{{ item.description }}</p>
        </div>
      </div>

      <div v-if="meta.length" class="flex flex-wrap gap-2 mb-6">
        <span v-for="m in meta" :key="m.label" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-100 text-gray-700 text-[12.5px] dark:bg-gray-800 dark:text-gray-300">
          <LayananIcon :name="m.icon" class="w-4 h-4 text-gray-500" />
          <span class="font-medium">{{ m.label }}:</span> {{ m.value }}
        </span>
      </div>

      <div v-if="item.content" class="prose-content" v-html="item.content"></div>

      <section v-if="requirements.length" class="mt-8">
        <h2 class="text-lg font-semibold mb-3">{{ $t('layanan.requirements') }}</h2>
        <ul class="space-y-2">
          <li v-for="(r, i) in requirements" :key="i" class="flex items-start gap-2.5 text-[14px] text-gray-700 dark:text-gray-300">
            <span class="mt-0.5 w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-[11px] font-bold shrink-0 dark:bg-emerald-500/10 dark:text-emerald-400">✓</span>
            <span>{{ r }}</span>
          </li>
        </ul>
      </section>

      <section v-if="steps.length" class="mt-8">
        <h2 class="text-lg font-semibold mb-3">{{ $t('layanan.procedure') }}</h2>
        <ol class="space-y-3">
          <li v-for="(s, i) in steps" :key="i" class="flex items-start gap-3">
            <span class="w-7 h-7 rounded-full bg-primary-600 text-white text-[12px] font-bold flex items-center justify-center shrink-0 mt-0.5">{{ i + 1 }}</span>
            <div class="min-w-0">
              <p class="font-medium text-gray-800 dark:text-gray-100">{{ s.title }}</p>
              <p v-if="s.description" class="text-sm text-gray-600 dark:text-gray-400">{{ s.description }}</p>
            </div>
          </li>
        </ol>
      </section>

      <section v-if="item.attachments && item.attachments.length" class="mt-8 pt-6 border-t border-gray-200 dark:border-neutral-800">
        <h2 class="text-lg font-semibold mb-3">{{ $t('layanan.attachments') }}</h2>
        <ul class="space-y-2">
          <li v-for="a in item.attachments" :key="a.id || a.fileId">
            <a
              :href="`/api/media/${a.fileId}?download=1`"
              target="_blank"
              rel="noopener"
              class="flex items-center gap-3 p-3 rounded-xl border border-gray-200 dark:border-neutral-800 hover:bg-gray-50 dark:hover:bg-neutral-800 transition"
            >
              <span class="shrink-0 w-9 h-9 flex items-center justify-center rounded-lg bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400">
                <svg class="w-5 h-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                </svg>
              </span>
              <span class="flex-1 min-w-0">
                <span class="block text-sm font-medium truncate">{{ a.name || a.fileId }}</span>
                <span v-if="a.size" class="block text-xs text-gray-500">{{ formatSize(a.size) }}</span>
              </span>
              <span class="text-primary-600 text-sm font-medium shrink-0">{{ $t('layanan.download') }}</span>
            </a>
          </li>
        </ul>
      </section>

      <section v-if="item.contact" class="mt-8 p-5 rounded-xl bg-gray-50 border border-gray-200 dark:bg-gray-800/60 dark:border-gray-700">
        <h2 class="text-sm font-semibold mb-1">{{ $t('layanan.contact') }}</h2>
        <p class="text-sm text-gray-700 dark:text-gray-300">{{ item.contact }}</p>
      </section>

      <div class="mt-8 flex flex-wrap gap-3">
        <NuxtLink :to="localePath('/kontak')" class="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-primary-600 text-white text-sm font-semibold hover:bg-primary-700 transition">
          {{ $t('layanan.ask') }}
        </NuxtLink>
        <NuxtLink :to="localePath('/layanan')" class="inline-flex items-center gap-2 h-10 px-4 rounded-xl border border-gray-200 text-sm font-medium hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800 transition">
          {{ $t('layanan.back') }}
        </NuxtLink>
      </div>
    </article>
  </div>
</template>

<script setup lang="ts">
const localePath = useLocalePath()
const route = useRoute()
const { t } = useI18n()

const slug = computed(() => String(route.params.slug || ''))
const { data, pending, error } = await useFetch<any>(() => `/api/layanan/slug/${encodeURIComponent(slug.value)}`)

if (error.value) {
  throw createError({ statusCode: 404, statusMessage: 'Layanan not found', fatal: true })
}

const item = computed(() => data.value || null)

const requirements = computed<string[]>(() =>
  String(item.value?.requirements || '')
    .split('\n')
    .map((r: string) => r.trim())
    .filter(Boolean),
)

const steps = computed<{ title: string; description?: string }[]>(() => {
  const raw = item.value?.procedure
  return Array.isArray(raw) ? raw.filter((s: any) => s?.title) : []
})

const meta = computed(() => {
  const out: { label: string; value: string; icon: string }[] = []
  if (item.value?.serviceTime) out.push({ label: t('layanan.serviceTime'), value: item.value.serviceTime, icon: 'clock' })
  if (item.value?.cost) out.push({ label: t('layanan.cost'), value: item.value.cost, icon: 'money' })
  if (item.value?.contact) out.push({ label: t('layanan.contact'), value: item.value.contact, icon: 'building' })
  return out
})

function formatSize(bytes: number) {
  if (!bytes) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

useSeoMeta({
  title: () => (item.value?.title ? `${item.value.title} — ${t('site.name')}` : t('nav.services')),
  description: () => item.value?.description || t('layanan.subtitle'),
})
</script>
