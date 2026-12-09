<template>
  <section class="mt-10 pt-8 border-t border-slate-200">
    <h2 class="font-display font-black text-[20px] text-[#0F172A]">
      {{ $t('comments.title') }}
      <span v-if="total" class="text-slate-400 font-bold text-[15px]">({{ total }})</span>
    </h2>

    <p v-if="!allowComments" class="mt-3 text-slate-500 text-[13px]">
      {{ $t('comments.disabled') }}
    </p>

    <template v-else>
      <!-- Form komentar -->
      <form
        ref="formEl"
        @submit.prevent="submitComment"
        class="mt-5 rounded-[16px] bg-slate-50 border border-slate-200 p-4 sm:p-5 space-y-3 no-print"
      >
        <div
          v-if="replyTarget"
          class="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-blue-50 border border-blue-200 text-[12px]"
        >
          <span class="text-slate-600">
            {{ $t('comments.form.replyingTo', { name: replyTarget.authorName }) }}
          </span>
          <button type="button" class="font-bold text-blue-600 hover:text-blue-800 shrink-0" @click="replyTarget = null">
            {{ $t('comments.form.cancel') }}
          </button>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block text-[12px] font-bold text-slate-600 mb-1">{{ $t('comments.form.name') }} *</label>
            <input
              v-model="form.name"
              type="text"
              required
              minlength="3"
              autocomplete="name"
              placeholder="Nama lengkap"
              class="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-[13.5px] outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 transition"
            />
          </div>
          <div>
            <label class="block text-[12px] font-bold text-slate-600 mb-1">{{ $t('comments.form.email') }}</label>
            <input
              v-model="form.email"
              type="email"
              autocomplete="email"
              placeholder="email@contoh.com"
              class="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-[13.5px] outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 transition"
            />
          </div>
        </div>
        <div>
          <label class="block text-[12px] font-bold text-slate-600 mb-1">{{ $t('comments.form.comment') }} *</label>
          <textarea
            ref="contentEl"
            v-model="form.content"
            required
            minlength="5"
            rows="3"
            placeholder="Tulis komentar Anda..."
            class="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-[13.5px] outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 transition resize-y"
          ></textarea>
        </div>
        <!-- Honeypot anti-bot: disembunyikan dari manusia, diisi oleh bot. -->
        <input
          v-model="form.website"
          type="text"
          name="website"
          tabindex="-1"
          autocomplete="off"
          aria-hidden="true"
          class="absolute -left-[9999px] top-auto w-px h-px opacity-0"
        />
        <div class="flex flex-wrap items-center gap-3">
          <label class="flex items-center gap-2 cursor-pointer">
            <input
              id="remember-comment"
              type="checkbox"
              v-model="form.saveInfo"
              class="rounded border-slate-300 text-blue-600 focus:ring-blue-600"
            />
            <span class="text-[12px] text-slate-500">{{ $t('comments.form.saveInfo') }}</span>
          </label>
          <button
            type="submit"
            :disabled="submitting"
            class="ml-auto h-10 px-5 rounded-full bg-blue-600 text-white text-[13px] font-bold hover:bg-blue-700 disabled:opacity-50 transition"
          >
            {{ submitting ? $t('common.loading') : $t('comments.form.submit') }}
          </button>
        </div>
        <p v-if="error" class="text-[12.5px] text-red-600">{{ error }}</p>
        <p v-if="success" class="text-[12.5px] text-emerald-600">{{ success }}</p>
      </form>

      <!-- List komentar -->
      <div v-if="pending" class="mt-6 space-y-3">
        <div class="h-16 rounded-2xl bg-slate-100 animate-pulse"></div>
        <div class="h-16 rounded-2xl bg-slate-100 animate-pulse"></div>
      </div>

      <div v-else class="mt-6">
        <div
          v-if="!comments.length"
          class="text-slate-500 text-[13px] py-6 text-center border border-dashed border-slate-200 rounded-2xl"
        >
          {{ $t('comments.noComments') }}
        </div>

        <ul v-else class="space-y-4">
          <li
            v-for="c in comments"
            :key="c.id"
            class="rounded-[16px] border border-slate-200 bg-white p-4"
          >
            <div class="flex items-start gap-3">
              <div
                class="w-9 h-9 rounded-full grid place-items-center shrink-0 text-[12px] font-black"
                :class="c.isAdmin ? 'bg-[#0F172A] text-white' : 'bg-gradient-to-br from-slate-200 to-slate-300 text-slate-600'"
              >
                {{ (c.authorName || '?').trim().charAt(0).toUpperCase() }}
              </div>
              <div class="flex-1 min-w-0">
                <div class="flex flex-wrap items-center gap-1.5">
                  <span class="font-bold text-[13px] text-[#0F172A]">{{ c.authorName }}</span>
                  <span v-if="c.isAdmin" class="px-1.5 py-0.5 rounded-full bg-blue-600 text-white text-[9px] font-black tracking-wide">ADMIN</span>
                  <span class="text-[11px] text-slate-400">• {{ formatDate(c.createdAt) }}</span>
                </div>
                <p class="mt-1 text-[13.5px] leading-relaxed text-slate-700 whitespace-pre-wrap break-words">
                  {{ c.content }}
                </p>
                <button
                  type="button"
                  @click="replyTo(c)"
                  class="mt-1.5 text-[12px] text-blue-600 hover:text-blue-800 font-semibold"
                >
                  {{ $t('comments.form.reply') }}
                </button>

                <!-- Balasan -->
                <div v-if="c.replies && c.replies.length" class="mt-3 space-y-2.5">
                  <div
                    v-for="r in c.replies"
                    :key="r.id"
                    class="flex items-start gap-2.5 ml-2 sm:ml-4 pl-3 border-l-2 border-blue-200"
                  >
                    <div
                      class="w-7 h-7 rounded-full grid place-items-center shrink-0 text-[11px] font-black"
                      :class="r.isAdmin ? 'bg-[#0F172A] text-white' : 'bg-slate-100 text-slate-500'"
                    >
                      {{ (r.authorName || '?').trim().charAt(0).toUpperCase() }}
                    </div>
                    <div class="flex-1 min-w-0">
                      <div class="flex flex-wrap items-center gap-1.5">
                        <span class="font-bold text-[12.5px] text-[#0F172A]">{{ r.authorName }}</span>
                        <span v-if="r.isAdmin" class="px-1.5 py-0.5 rounded-full bg-blue-600 text-white text-[9px] font-black tracking-wide">ADMIN</span>
                        <span class="text-[11px] text-slate-400">• {{ formatDate(r.createdAt) }}</span>
                      </div>
                      <p class="mt-0.5 text-[13px] leading-relaxed text-slate-600 whitespace-pre-wrap break-words">
                        {{ r.content }}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </li>
        </ul>
      </div>
    </template>
  </section>
</template>

<script setup lang="ts">
interface Comment {
  id: number
  beritaId: number
  parentId: number | null
  authorName: string
  content: string
  status: string
  createdAt: string
  isAdmin?: boolean
  replies?: Comment[]
}

const props = withDefaults(defineProps<{
  beritaId: number
  allowComments?: boolean
  slug?: string
}>(), {
  allowComments: true,
})

const emit = defineEmits<{
  (e: 'new-comment'): void
}>()

const form = reactive({
  name: '',
  email: '',
  content: '',
  website: '',
  saveInfo: false,
})

const submitting = ref(false)
const error = ref('')
const success = ref('')
const replyTarget = ref<Comment | null>(null)
const formEl = ref<HTMLFormElement | null>(null)
const contentEl = ref<HTMLTextAreaElement | null>(null)
const formStartedAt = ref(0)

const { data, pending, refresh } = await useFetch<{
  comments: Comment[]
  allowComments: boolean
  total: number
}>('/api/berita/' + (props.slug || props.beritaId) + '/komentar')

const comments = computed(() => data.value?.comments || [])
const total = computed(() => data.value?.total ?? comments.value.length)
const allowComments = computed(() => data.value?.allowComments ?? props.allowComments)

// Restore saved info from localStorage
onMounted(() => {
  formStartedAt.value = Date.now()
  try {
    const saved = localStorage.getItem('comment_info')
    if (saved) {
      const info = JSON.parse(saved)
      form.name = info.name || ''
      form.email = info.email || ''
    }
  } catch {}
})

function formatDate(input: string) {
  if (!input) return ''
  const d = new Date(input)
  if (Number.isNaN(d.getTime())) return String(input)
  return d.toLocaleDateString(dateLocaleTag(), { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

function replyTo(c: Comment) {
  replyTarget.value = c
  success.value = ''
  error.value = ''
  nextTick(() => {
    formEl.value?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    contentEl.value?.focus()
  })
}

async function submitComment() {
  if (!form.name.trim() || !form.content.trim() || submitting.value) return

  submitting.value = true
  error.value = ''
  success.value = ''

  if (form.saveInfo) {
    try {
      localStorage.setItem('comment_info', JSON.stringify({ name: form.name, email: form.email }))
    } catch {}
  }

  try {
    const res = await $fetch<any>('/api/berita/' + (props.slug || props.beritaId) + '/komentar', {
      method: 'POST',
      body: {
        authorName: form.name.trim(),
        authorEmail: form.email.trim() || undefined,
        content: form.content.trim(),
        parentId: replyTarget.value?.id,
        website: form.website || undefined,
        formStartedAt: formStartedAt.value || undefined,
      },
    })
    form.content = ''
    form.website = ''
    if (!replyTarget.value) {
      form.name = ''
      form.email = ''
    }
    replyTarget.value = null
    formStartedAt.value = Date.now()
    emit('new-comment')
    await refresh()
    if (res?.skipped) success.value = 'Komentar berhasil dikirim'
  } catch (e: any) {
    error.value = e?.data?.statusMessage || e?.message || 'Gagal mengirim komentar'
  } finally {
    submitting.value = false
  }
}
</script>
