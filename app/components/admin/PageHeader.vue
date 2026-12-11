<template>
  <div class="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
    <div class="min-w-0">
      <AdminBreadcrumb v-if="showCrumbs" :crumbs="resolvedCrumbs" class="mb-1 hidden md:block" />

      <h1 class="text-[22px] font-bold tracking-tight text-[var(--text)] lg:text-[26px]">{{ title }}</h1>

      <p v-if="description || $slots.description" class="mt-1 text-[13.5px] text-[var(--text-muted)]">
        <slot name="description">{{ description }}</slot>
      </p>

      <div v-if="$slots.meta" class="mt-3 flex flex-wrap items-center gap-3 text-[12px]">
        <slot name="meta" />
      </div>
    </div>

    <div v-if="$slots.actions" class="flex shrink-0 flex-wrap items-center gap-2">
      <slot name="actions" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { adminNavGroups, resolveBreadcrumb, type Crumb } from '~/composables/useAdminNav'

/**
 * Header halaman admin: breadcrumb, judul, deskripsi, baris meta, dan aksi.
 *
 * Bila `crumbs` tidak diisi, breadcrumb diturunkan dari struktur menu lewat
 * `resolveBreadcrumb()` — sebelumnya fungsi itu tidak dipakai sama sekali dan
 * setiap halaman menulis breadcrumb-nya sendiri secara hardcoded.
 */
const props = withDefaults(defineProps<{
  title: string
  description?: string
  /** Override breadcrumb. Kosong = diturunkan dari `useAdminNav`. */
  crumbs?: Crumb[]
  /** Matikan breadcrumb (mis. dashboard). */
  showCrumbs?: boolean
}>(), {
  description: '',
  crumbs: undefined,
  showCrumbs: true,
})

const route = useRoute()
const resolvedCrumbs = computed(() => props.crumbs ?? resolveBreadcrumb(adminNavGroups, route.path))
</script>
