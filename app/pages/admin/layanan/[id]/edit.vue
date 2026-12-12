<template>
  <div>
    <!-- Sticky action bar -->
    <div class="sticky top-[64px] z-20 bg-[var(--surface)]/80 border-b border-[var(--border)] backdrop-blur-xl -mx-4 lg:-mx-8 -mt-6 lg:-mt-8 mb-6">
      <div class="px-4 lg:px-8 h-[64px] flex items-center justify-between gap-4">
        <div class="flex min-w-0 items-center gap-2 text-[13px]">
          <span class="truncate font-semibold text-[var(--text)]">{{ pageTitle }}</span>
          <AdminStatusBadge :status="initial?.status || 'draft'" dot class="ml-1 shrink-0" />
        </div>
        <div class="flex items-center gap-2">
          <span class="hidden md:block">
            <AdminFormButton
              variant="secondary"
              size="sm"
              :disabled="loading"
              @click="formRef?.submitWith('draft')"
            >
              Simpan Draft
            </AdminFormButton>
          </span>
          <AdminFormButton variant="secondary" size="sm" @click="formRef?.openPreview?.()">
            Pratinjau
          </AdminFormButton>
          <AdminFormButton size="sm" :loading="loading" @click="formRef?.submitWith('published')">
            Terbitkan
          </AdminFormButton>
        </div>
      </div>
    </div>
    <AdminLayananForm ref="formRef" :initial="initial" :loading="loading" :error="error" can-delete @submit="save" @delete="remove" />
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'auth' })

const pageTitle = 'Edit Layanan'

const route = useRoute()
const id = Number(route.params.id)
const { data } = await useFetch<any>(`/api/layanan/${id}`)
const initial = computed(() => data.value || {})
const loading = ref(false)
const error = ref('')
const formRef = ref<any>(null)

async function save(payload: any) {
  if (!payload?.title) { error.value = 'Judul wajib diisi'; return }
  loading.value = true
  error.value = ''
  try {
    await $fetch(`/api/layanan/${id}`, { method: 'PUT', body: payload })
    await navigateTo('/admin/layanan')
  } catch (e: any) {
    error.value = e?.data?.statusMessage || 'Gagal menyimpan'
  } finally {
    loading.value = false
  }
}
async function remove() {
  if (!confirm('Hapus layanan ini?')) return
  await $fetch(`/api/layanan/${id}`, { method: 'DELETE' }).catch(() => {})
  await navigateTo('/admin/layanan')
}
</script>