<template>
  <div>
    <label class="block text-[12.5px] font-medium mb-1.5">{{ label }}</label>
    <div class="space-y-2">
      <div v-for="(item, idx) in list" :key="idx" class="flex items-center gap-2 bg-[var(--surface-2)] rounded-xl px-2.5 py-1.5">
        <span class="text-[13px] text-[var(--text-muted)] w-5 text-right">{{ idx + 1 }}.</span>
        <input
          v-model="list[idx]"
          type="text"
          :placeholder="`Poin ${idx + 1}...`"
          class="flex-1 h-8 text-[13px] bg-transparent border border-[var(--border)] rounded-lg px-2 focus:outline-none focus:ring-1 focus:ring-blue-600"
        />
        <button
          type="button"
          @click="list.splice(idx, 1)"
          class="text-xs text-red-600 hover:text-red-700 font-medium"
        >Hapus</button>
      </div>
    </div>
    <button
      type="button"
      class="mt-2 text-[12.5px] font-medium text-blue-600 hover:text-blue-700"
      @click="list.push('')"
    >+ Tambah poin</button>
  </div>
</template>

<script setup lang="ts">
interface Props {
  modelValue: string[]
  label?: string
}
interface Emits {
  (e: 'update:modelValue', value: string[]): void
}

const props = withDefaults(defineProps<Props>(), {
  label: 'Daftar',
})
const emit = defineEmits<Emits>()

const list = computed({
  get: () => props.modelValue,
  set: (v: string[]) => emit('update:modelValue', v),
})
</script>
