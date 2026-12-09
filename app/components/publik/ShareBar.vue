<template>
  <div class="flex items-center gap-1.5" :class="compact ? '' : 'flex-wrap'">
    <span v-if="!compact" class="text-[11px] font-black tracking-widest text-[var(--text-muted)] mr-1">{{ $t('common.share') }}</span>
    <a
      :href="waUrl"
      target="_blank"
      rel="noopener"
      :aria-label="$t('common.shareWhatsapp')"
      :class="btnClass"
      class="bg-[#25D366] text-white hover:brightness-110"
    >
      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5.1-1.3A10 10 0 1 0 12 2Zm5.5 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5s.8 1.9.8 2c.1.1.1.3 0 .5l-.3.4c-.2.2-.3.4-.1.7.2.3.9 1.5 2 2.4 1.4 1.2 2.5 1.6 2.9 1.8.3.2.5.1.7-.1l.8-1c.2-.3.4-.2.7-.1l2 1c.3.1.5.2.6.4 0 .1 0 .5-.2 1Z"/></svg>
      <span v-if="!compact" class="text-[12px] font-bold">WA</span>
    </a>
    <a
      :href="fbUrl"
      target="_blank"
      rel="noopener"
      :aria-label="$t('common.shareFacebook')"
      :class="btnClass"
      class="bg-[#1877F2] text-white hover:brightness-110"
    >
      <span class="text-[13px] font-black leading-none">f</span>
      <span v-if="!compact" class="text-[12px] font-bold">FB</span>
    </a>
    <a
      :href="xUrl"
      target="_blank"
      rel="noopener"
      :aria-label="$t('common.shareX')"
      :class="btnClass"
      class="bg-black text-white hover:opacity-85"
    >
      <span class="text-[11px] font-black leading-none">X</span>
    </a>
    <button
      type="button"
      :aria-label="$t('common.copyLink')"
      :class="btnClass"
      class="bg-[var(--surface)] border border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--surface-2)]"
      @click="copyLink"
    >
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v3"/></svg>
    </button>
    <button
      v-if="!compact"
      type="button"
      :aria-label="$t('common.printArticle')"
      :class="btnClass"
      class="no-print bg-[var(--surface)] border border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--surface-2)]"
      @click="printPage"
    >
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
    </button>
    <button
      v-if="canNativeShare && !compact"
      type="button"
      :aria-label="$t('common.shareApp')"
      :class="btnClass"
      class="bg-[var(--surface)] border border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--surface-2)]"
      @click="nativeShare"
    >
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/></svg>
    </button>
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{
  title?: string
  compact?: boolean
}>(), {
  title: '',
  compact: false,
})

const emit = defineEmits<{
  (e: 'notify', message: string): void
}>()

const { t } = useI18n()

const btnClass = computed(() =>
  props.compact
    ? 'h-9 min-w-9 px-2.5 rounded-full inline-flex items-center justify-center gap-1 transition'
    : 'h-9 px-3.5 rounded-full inline-flex items-center justify-center gap-1.5 transition',
)

function pageUrl() {
  return url.value
}

// Diisi setelah mount agar SSR dan render awal klien sama (hindari hydration mismatch).
const url = ref('')
const mounted = ref(false)
onMounted(() => {
  url.value = typeof window !== 'undefined' ? window.location.href : ''
  mounted.value = true
})

const waUrl = computed(() =>
  `https://wa.me/?text=${encodeURIComponent(`${props.title} ${pageUrl()}`.trim())}`,
)
const fbUrl = computed(() =>
  `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(pageUrl())}`,
)
const xUrl = computed(() =>
  `https://twitter.com/intent/tweet?text=${encodeURIComponent(props.title)}&url=${encodeURIComponent(pageUrl())}`,
)

const canNativeShare = computed(() =>
  mounted.value && typeof navigator !== 'undefined' && !!(navigator as any).share,
)

async function copyLink() {
  const url = pageUrl()
  try {
    await navigator.clipboard.writeText(url)
    emit('notify', t('common.linkCopied'))
  } catch {
    // Fallback untuk browser lama / izin clipboard ditolak.
    try {
      const ta = document.createElement('textarea')
      ta.value = url
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
      emit('notify', t('common.linkCopied'))
    } catch {
      emit('notify', t('common.linkCopyFailed'))
    }
  }
}

function printPage() {
  window.print()
}

async function nativeShare() {
  try {
    await (navigator as any).share({ title: props.title, url: pageUrl() })
  } catch {
    // Pengguna membatalkan — abaikan.
  }
}
</script>
