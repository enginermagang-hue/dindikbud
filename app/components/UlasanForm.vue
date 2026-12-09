<template>
  <div class="mt-5 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-4">
    <div class="flex items-center justify-between gap-3">
      <h4 class="text-[13.5px] font-bold text-[var(--text)]">Tulis Ulasan Anda</h4>
      <span v-if="sent" class="text-[11px] font-semibold text-emerald-600">Terkirim</span>
    </div>

    <div v-if="sent" class="mt-3 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-3 text-[12.5px] leading-5 text-emerald-700">
      Terima kasih. Ulasan Anda menunggu moderasi dan akan tampil setelah disetujui petugas.
    </div>

    <form v-else class="mt-3 space-y-3" @submit.prevent="submit">
      <div>
        <label class="block text-[12px] font-semibold text-[var(--text-secondary)] mb-1.5">Nama <span class="text-red-500">*</span></label>
        <input v-model="form.name" type="text" required placeholder="Nama Anda" class="w-full h-10 px-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] text-[13px] outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#93C5FD] transition" />
      </div>

      <div>
        <label class="block text-[12px] font-semibold text-[var(--text-secondary)] mb-1.5">Penilaian <span class="text-red-500">*</span></label>
        <div class="flex items-center gap-1.5" role="radiogroup" aria-label="Penilaian bintang">
          <button
            v-for="star in 5"
            :key="star"
            type="button"
            role="radio"
            :aria-checked="form.rating === star"
            :aria-label="`${star} bintang`"
            class="w-9 h-9 grid place-items-center rounded-lg transition"
            :class="star <= form.rating ? 'text-amber-500' : 'text-[var(--text-muted)] hover:text-amber-400'"
            @click="form.rating = star"
            @keydown.left.prevent="form.rating = Math.max(1, form.rating - 1)"
            @keydown.right.prevent="form.rating = Math.min(5, form.rating + 1)"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" :fill="star <= form.rating ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="1.8">
              <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" />
            </svg>
          </button>
          <span class="ml-1 text-[11.5px] font-semibold text-[var(--text-secondary)]">{{ ratingLabel }}</span>
        </div>
      </div>

      <div>
        <label class="block text-[12px] font-semibold text-[var(--text-secondary)] mb-1.5">Komentar <span class="text-red-500">*</span></label>
        <textarea v-model="form.comment" rows="3" required placeholder="Bagikan pengalaman Anda menggunakan layanan ini" class="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] text-[13px] leading-relaxed outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#93C5FD] transition"></textarea>
      </div>

      <p class="text-[11px] text-[var(--text-muted)]">Email tidak wajib. Ulasan ditampilkan setelah moderasi petugas.</p>
      <p v-if="error" class="px-3 py-2.5 rounded-xl bg-red-50 border border-red-200 text-[12.5px] text-red-700">{{ error }}</p>

      <button type="submit" :disabled="loading" class="h-10 px-5 rounded-xl bg-[#0F172A] text-white text-[12.5px] font-bold hover:bg-[#2563EB] transition disabled:opacity-60 inline-flex items-center gap-2">
        <svg v-if="loading" class="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 12a9 9 0 1 1-6.2-8.5" /></svg>
        {{ loading ? 'Mengirim...' : 'Kirim Ulasan' }}
      </button>
    </form>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ layananId: number | string | null }>()
const emit = defineEmits<{ (e: 'submitted'): void }>()

const form = reactive({ name: '', email: '', rating: 5, comment: '' })
const loading = ref(false)
const error = ref('')
const sent = ref(false)

const ratingLabel = computed(() => {
  const labels: Record<number, string> = { 1: 'Sangat kurang', 2: 'Kurang', 3: 'Cukup', 4: 'Baik', 5: 'Sangat baik' }
  return labels[form.rating] || ''
})

async function submit() {
  if (loading.value || !props.layananId) return
  error.value = ''
  loading.value = true
  try {
    await $fetch(`/api/layanan/${props.layananId}/ulasan`, {
      method: 'POST',
      body: { name: form.name, email: form.email, rating: form.rating, comment: form.comment },
    })
    sent.value = true
    emit('submitted')
  } catch (e: any) {
    error.value = e?.data?.statusMessage || 'Gagal mengirim ulasan. Coba lagi.'
  } finally {
    loading.value = false
  }
}
</script>
