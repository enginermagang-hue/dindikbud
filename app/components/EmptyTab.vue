<template>
  <div class="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50/60 py-10 text-center">
    <div class="mx-auto w-10 h-10 rounded-full bg-white border border-slate-200 grid place-items-center text-slate-400">—</div>
    <p class="mt-2.5 text-[12.5px] text-slate-500">{{ message }}</p>
  </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{ message?: string }>(), {
  message: 'Informasi ini belum tersedia untuk layanan ini.',
})
</script>
