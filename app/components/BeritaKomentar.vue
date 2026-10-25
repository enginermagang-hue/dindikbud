<template>
  <section class="mt-12 pt-8 border-t border-gray-200 dark:border-neutral-800">
    <h2 class="text-2xl font-bold mb-6">{{ $t('comments.title') }}</h2>

    <p v-if="!allowComments" class="text-gray-500 text-sm">
      {{ $t('comments.disabled') }}
    </p>

    <template v-else>
      <!-- Form komentar -->
      <form
        v-if="showForm"
        @submit.prevent="submitComment"
        class="space-y-3 mb-8"
      >
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block text-xs text-gray-600 mb-1">{{ $t('comments.form.name') }} *</label>
            <input
              v-model="form.name"
              type="text"
              required
              minlength="3"
              class="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm outline-none focus:border-blue-500 dark:bg-neutral-800 dark:border-neutral-700 dark:text-gray-200"
            />
          </div>
          <div>
            <label class="block text-xs text-gray-600 mb-1">{{ $t('comments.form.email') }}</label>
            <input
              v-model="form.email"
              type="email"
              class="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm outline-none focus:border-blue-500 dark:bg-neutral-800 dark:border-neutral-700 dark:text-gray-200"
            />
          </div>
        </div>
        <div>
          <label class="block text-xs text-gray-600 mb-1">{{ $t('comments.form.comment') }} *</label>
          <textarea
            v-model="form.content"
            required
            minlength="5"
            rows="3"
            class="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm outline-none focus:border-blue-500 dark:bg-neutral-800 dark:border-neutral-700 dark:text-gray-200 resize-y"
          ></textarea>
        </div>
        <div class="flex items-center gap-2">
          <input
            id="remember"
            type="checkbox"
            v-model="form.saveInfo"
            class="rounded border-gray-300 text-blue-600 focus:ring-blue-600"
          />
          <label for="remember" class="text-xs text-gray-600 cursor-pointer">
            {{ $t('comments.form.saveInfo') }}
          </label>
        </div>
        <button
          type="submit"
          :disabled="loading"
          class="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition"
        >
          {{ loading ? $t('common.loading') : $t('comments.form.submit') }}
        </button>
        <p v-if="error" class="text-sm text-red-600 mt-2">{{ error }}</p>
      </form>

      <!-- List komentar -->
      <div v-if="pending" class="text-gray-500 text-sm">{{ $t('common.loading') }}</div>

      <div v-else>
        <div
          v-if="!comments.length"
          class="text-gray-500 text-sm py-6 text-center border border-dashed border-gray-200 dark:border-neutral-700 rounded-lg"
        >
          {{ $t('comments.noComments') }}
        </div>

        <ul v-else class="space-y-4">
          <li
            v-for="c in comments"
            :key="c.id"
            class="border-b border-gray-200 dark:border-neutral-800 pb-3"
          >
            <div class="flex items-start gap-3">
              <div class="w-8 h-8 rounded-full bg-gray-200 dark:bg-neutral-700 flex items-center justify-center shrink-0 text-xs font-bold text-gray-600">
                {{ c.authorName?.[0]?.toUpperCase() || '?' }}
              </div>
              <div class="flex-1 min-w-0">
                <div class="flex flex-wrap items-center gap-2 text-xs text-gray-500">
                  <span class="font-medium text-gray-700 dark:text-gray-300">{{ c.authorName }}</span>
                  <span>{{ formatDate(c.createdAt) }}</span>
                </div>
                <p class="mt-1 text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap break-words">
                  {{ c.content }}
                </p>
                <button
                  type="button"
                  @click="replyTo(c)"
                  class="mt-1 text-xs text-blue-600 hover:text-blue-800 font-medium"
                >
                  {{ $t('comments.form.reply') }}
                </button>

                <!-- Reply nested -->
                <div
                  v-if="c.replies && c.replies.length"
                  class="ml-6 mt-2 space-y-2"
                >
                  <div
                    v-for="r in c.replies"
                    :key="r.id"
                    class="flex items-start gap-2"
                  >
                    <div class="w-6 h-6 rounded-full bg-gray-100 dark:bg-neutral-800 flex items-center justify-center shrink-0 text-xs font-bold text-gray-500">
                      {{ r.authorName?.[0]?.toUpperCase() || '?' }}
                    </div>
                    <div class="flex-1 min-w-0">
                      <div class="flex items-center gap-2 text-xs text-gray-500">
                        <span class="font-medium text-gray-600 dark:text-gray-400">{{ r.authorName }}</span>
                        <span>{{ formatDate(r.createdAt) }}</span>
                      </div>
                      <p class="mt-0.5 text-sm text-gray-600 dark:text-gray-400 whitespace-pre-wrap break-words">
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
  authorEmail: string | null
  content: string
  status: string
  createdAt: string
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
  saveInfo: false,
})

const loading = ref(false)
const error = ref('')
const pending = ref(false)
const showForm = ref(true)

const { data, pending: fetchPending, refresh } = await useFetch<{
  comments: Comment[]
  allowComments: boolean
}>('/api/berita/' + (props.slug || props.beritaId) + '/komentar')

const comments = computed(() => data.value?.comments || [])
const allowComments = computed(() => data.value?.allowComments ?? props.allowComments)

pending.value = fetchPending.value

// Restore saved info from localStorage
onMounted(() => {
  const saved = localStorage.getItem('comment_info')
  if (saved) {
    try {
      const info = JSON.parse(saved)
      form.name = info.name || ''
      form.email = info.email || ''
    } catch {}
  }
})

function formatDate(input: string) {
  if (!input) return ''
  const d = new Date(input)
  return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

let replyParent: Comment | null = null
let replyContent = ''

function replyTo(c: Comment) {
  replyParent = c
  replyContent = ''
}

async function submitComment() {
  if (!form.name.trim() || !form.content.trim()) return

  loading.value = true
  error.value = ''

  // Save info if checkbox checked
  if (form.saveInfo) {
    localStorage.setItem('comment_info', JSON.stringify({ name: form.name, email: form.email }))
  }

  try {
    await $fetch('/api/berita/' + (props.slug || props.beritaId) + '/komentar', {
      method: 'POST',
      body: {
        authorName: form.name.trim(),
        authorEmail: form.email.trim() || undefined,
        content: form.content.trim(),
        parentId: replyParent?.id,
      },
    })
    form.content = ''
    if (!replyParent) {
      form.name = ''
      form.email = ''
    }
    replyParent = null
    replyContent = ''
    emit('new-comment')
    await refresh()
  } catch (e: any) {
    error.value = e?.data?.statusMessage || e?.message || 'Gagal mengirim komentar'
  } finally {
    loading.value = false
  }
}
</script>
