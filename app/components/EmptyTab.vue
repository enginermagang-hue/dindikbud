<template>
  <div class="mt-4 rounded-xl border border-dashed border-[var(--border)] bg-[var(--surface-2)] py-10 text-center">
    <div class="mx-auto w-10 h-10 rounded-full bg-[var(--surface)] border border-[var(--border)] grid place-items-center text-[var(--text-muted)]">—</div>
    <p class="mt-2.5 text-[12.5px] text-[var(--text-secondary)]">{{ message }}</p>
  </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{ message?: string }>(), {
  message: 'Informasi ini belum tersedia untuk layanan ini.',
})
</script>
