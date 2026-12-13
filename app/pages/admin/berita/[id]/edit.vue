<template>
  <div>
    <AdminToast v-model:open="showToast" :message="toastMessage" :tone="toastTone" />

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

          <!--
            Aksi destruktif milik header, bukan panel form. Ditaruh di kluster
            kiri (bukan sebelah "Terbitkan") supaya tidak berdekatan dengan CTA
            yang sering diklik cepat.
          -->
          <span class="mx-1 hidden h-4 w-px shrink-0 bg-[var(--border)] sm:block" aria-hidden="true" />
          <AdminFormButton
            v-if="canDelete"
            variant="ghost"
            size="sm"
            class="shrink-0 text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
            :disabled="loading"
            aria-label="Hapus berita"
            @click="confirmOpen = true"
          >
            <template #icon>
              <svg class="h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M3 6h18" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
              </svg>
            </template>
            <span class="hidden sm:inline">Hapus</span>
          </AdminFormButton>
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
      :initial="initial"
      :error="error"
      @submit="save"
      @update:status="statusLabel = $event"
    />

    <ConfirmDeleteModal
      :open="confirmOpen"
      title="Hapus berita?"
      :message="confirmMessage"
      confirm-text="Hapus"
      :loading="confirmLoading"
      @update:open="confirmOpen = $event"
      @confirm="remove"
    />
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'auth' })

const pageTitle = 'Edit Berita'

const route = useRoute()
const id = Number(route.params.id)
const { data } = await useFetch<any>(`/api/admin/berita/${id}`)
const initial = computed(() => savedData.value || data.value || {})

const loading = ref(false)
const error = ref('')
const formRef = ref<any>(null)
const showToast = ref(false)
const toastMessage = ref('')
const toastTone = ref<'success' | 'error'>('success')
const savedData = ref<any>(null)

const statusLabel = ref(
  String((data.value as any)?.status || 'draft'),
)

const { data: meData } = await useFetch('/api/auth/me')
const isPenulis = computed(() => (meData.value as any)?.user?.role === 'penulis')

const publishBtnLabel = computed(() => {
  const source = savedData.value || data.value
  if (source?.id && source?.status === 'published') return 'Update'
  return 'Terbitkan'
})

const saveDotClass = computed(() => {
  const tone = formRef.value?.saveState?.tone
  if (tone === 'saved') return 'bg-emerald-500'
  if (tone === 'pending') return 'bg-blue-500 animate-pulse'
  return 'bg-[var(--text-muted)]'
})

const saveLabel = computed(() => formRef.value?.saveState?.label ?? 'Belum disimpan')

// Konfirmasi hapus memakai `ConfirmDeleteModal` bersama (dialog native
// `confirm()` tidak bisa ditata dan tidak konsisten dengan halaman admin lain).
const confirmOpen = ref(false)
const confirmLoading = ref(false)
const confirmMessage = computed(
  () => `Hapus berita "${String((savedData.value || data.value)?.title || 'ini')}"? Tindakan ini tidak dapat dibatalkan.`,
)

/**
 * Penulis tidak boleh menghapus berita yang sudah terbit (ditegakkan server di
 * `server/api/berita/[id].delete.ts`). Tombol disembunyikan agar tidak
 * menawarkan aksi yang pasti gagal; server tetap menjadi penjaga terakhir.
 */
const canDelete = computed(() => !(isPenulis.value && statusLabel.value === 'published'))

async function save(payload: any) {
  if (!payload?.content || payload.contentId === '<p></p>') {
    error.value = 'Konten tidak boleh kosong'
    return
  }
  loading.value = true
  error.value = ''
  try {
    const res = await $fetch(`/api/berita/${id}`, { method: 'PUT', body: payload })
    savedData.value = res
    statusLabel.value = String((res as any)?.status || payload.status)
    formRef.value?.clearDraft?.()
    toastTone.value = 'success'
    toastMessage.value = 'Berita berhasil diperbarui'
    showToast.value = true
  } catch (e: any) {
    error.value = e?.data?.statusMessage || 'Gagal menyimpan'
  } finally {
    loading.value = false
  }
}

async function remove() {
  confirmLoading.value = true
  error.value = ''
  try {
    await $fetch(`/api/berita/${id}`, { method: 'DELETE' })
    confirmOpen.value = false
    // Snapshot autosave lokal untuk id ini tidak boleh tertinggal setelah berita
    // benar-benar hilang (kalau tidak, pemulihan draft menawarkan data hantu).
    formRef.value?.clearDraft?.()
    await navigateTo('/admin/berita')
  } catch (e: any) {
    // Sebelumnya error ditelan dan pengguna tetap diarahkan ke daftar, padahal
    // server bisa menolak (mis. 403 penulis menghapus berita terbit).
    confirmOpen.value = false
    const message = e?.data?.statusMessage || e?.statusMessage || 'Gagal menghapus berita'
    error.value = message
    toastTone.value = 'error'
    toastMessage.value = message
    showToast.value = true
  } finally {
    confirmLoading.value = false
  }
}
</script>
