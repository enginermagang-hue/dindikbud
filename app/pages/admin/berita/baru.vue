<template>
  <div>
    <AdminToast v-model:open="showToast" :message="toastMessage" />

    <!-- Sticky action bar -->
    <div class="sticky top-[var(--admin-topbar-h)] z-20 bg-[var(--surface)]/80 border-b border-[var(--border)] backdrop-blur-xl -mx-4 lg:-mx-8 -mt-6 lg:-mt-8 mb-6">
      <div class="px-4 lg:px-8 h-[var(--admin-actionbar-h)] flex items-center justify-between gap-4">
        <div class="flex min-w-0 items-center gap-2 text-[13px]">
          <span class="truncate font-semibold text-[var(--text)]">{{ pageTitle }}</span>
          <AdminStatusBadge :status="statusLabel" dot class="ml-1 shrink-0" />
          <span class="hidden items-center gap-1.5 text-[11.5px] text-[var(--text-muted)] sm:flex">
            <span class="h-1.5 w-1.5 rounded-full" :class="saveDotClass" aria-hidden="true" />
            {{ saveLabel }}
          </span>
        </div>

        <div class="flex items-center gap-2">
          <span class="hidden md:block">
            <AdminFormButton
              variant="secondary"
              size="sm"
              :disabled="loading || formRef?.uploading"
              @click="formRef?.submitWith('draft')"
            >
              Simpan Draft
            </AdminFormButton>
          </span>
          <AdminFormButton variant="secondary" size="sm" :disabled="formRef?.uploading" @click="formRef?.openPreview?.()">
            <template #icon>
              <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            </template>
            Pratinjau
          </AdminFormButton>
          <AdminFormButton
            v-if="isPenulis"
            variant="warning"
            size="sm"
            :loading="loading"
            :disabled="formRef?.uploading"
            @click="formRef?.submitWith('pending')"
          >
            Ajukan Review
          </AdminFormButton>
          <AdminFormButton v-else size="sm" :loading="loading" :disabled="formRef?.uploading" @click="formRef?.submitWith('published')">
            {{ publishBtnLabel }}
          </AdminFormButton>
        </div>
      </div>
    </div>

    <AdminBeritaForm
      ref="formRef"
      :error="error"
      @submit="save"
      @update:status="statusLabel = $event"
    />
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'auth' })

const pageTitle = 'Tulis Berita Baru'

const loading = ref(false)
const error = ref('')
const formRef = ref<any>(null)
const statusLabel = ref('Draft')
const showToast = ref(false)
const toastMessage = ref('')
const savedData = ref<any>(null)

// Peran menentukan aksi utama: penulis mengajukan review, admin menerbitkan.
const { data: meData } = await useFetch('/api/auth/me')
const isPenulis = computed(() => (meData.value as any)?.user?.role === 'penulis')

const publishBtnLabel = computed(() => {
  if (savedData.value?.id && savedData.value?.status === 'published') return 'Update'
  return 'Terbitkan'
})

const saveDotClass = computed(() => {
  const tone = formRef.value?.saveState?.tone
  if (tone === 'saved') return 'bg-emerald-500'
  if (tone === 'pending') return 'bg-blue-500 animate-pulse'
  return 'bg-[var(--text-muted)]'
})

const saveLabel = computed(() => formRef.value?.saveState?.label ?? 'Belum disimpan')

async function save(payload: any) {
  if (!payload?.content || payload.contentId === '<p></p>') {
    error.value = 'Konten tidak boleh kosong'
    return
  }
  loading.value = true
  error.value = ''
  try {
    const res = await $fetch('/api/berita', { method: 'POST', body: payload })
    savedData.value = res
    statusLabel.value = res?.status === 'published' ? 'Published' : 'Draft'
    formRef.value?.clearDraft?.()
    toastMessage.value = `Berita berhasil ${res?.status === 'published' ? 'diterbitkan' : 'disimpan sebagai draft'}`
    showToast.value = true
  } catch (e: any) {
    error.value = e?.data?.statusMessage || 'Gagal menyimpan'
  } finally {
    loading.value = false
  }
}
</script>
