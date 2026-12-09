<template>
  <section id="sambutan" v-if="show" class="container-page mt-12 md:mt-16 scroll-mt-24">
    <div class="relative bg-[var(--surface)] rounded-3xl border border-[var(--border)] shadow-sm p-6 md:p-10 overflow-hidden">
      <div class="absolute -right-10 -top-10 w-52 h-52 rounded-full bg-brand-50"></div>
      <svg class="absolute right-6 top-6 w-24 h-24 text-brand-100" viewBox="0 0 24 24" fill="currentColor"><path d="M7.2 6C4.9 6 3 7.9 3 10.2c0 2 1.4 3.6 3.3 4-.2 1.6-1.3 3-2.9 3.6L4.6 20c3.2-1 5.4-3.7 5.4-7.2V9.9C10 7.7 8.9 6 7.2 6Zm10 0C14.9 6 13 7.9 13 10.2c0 2 1.4 3.6 3.3 4-.2 1.6-1.3 3-2.9 3.6l1.2 2.2c3.2-1 5.4-3.7 5.4-7.2V9.9C20 7.7 18.9 6 17.2 6Z"/></svg>

      <div class="relative grid md:grid-cols-[260px_1fr] gap-8">
        <div class="flex flex-col items-center md:items-start">
          <div class="relative">
            <div class="absolute inset-0 rounded-[28px] bg-brand-700 rotate-3"></div>
            <div class="relative w-[220px] h-[260px] rounded-[28px] overflow-hidden border-4 border-[var(--surface)] shadow-lg bg-brand-50">
              <img v-if="photo" :src="photo" :alt="nama" class="w-full h-full object-cover" />
              <div v-else class="w-full h-full grid place-items-center bg-gradient-to-br from-brand-700 to-indigo-800 text-white text-5xl font-black">
                {{ initials }}
              </div>
            </div>
            <div v-if="badge" class="absolute -bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-accent text-white text-[10.5px] font-bold shadow whitespace-nowrap">
              {{ badge }}
            </div>
          </div>
        </div>

        <div class="min-w-0 flex flex-col justify-center">
          <div class="text-[11px] font-bold tracking-[0.22em] text-brand-700">{{ $t('home.welcomeEyebrow') }}</div>
          <h2 class="mt-2 font-display text-[24px] md:text-[30px] leading-tight font-black text-[var(--text)]">{{ judul }}</h2>
          <div class="mt-4 space-y-3">
            <p v-for="(p, i) in paragraphs" :key="i" class="text-[13.5px] md:text-[14px] leading-relaxed text-[var(--text-secondary)]">{{ p }}</p>
          </div>

          <div class="mt-6 pt-5 border-t border-[var(--border)] flex flex-wrap items-end justify-between gap-3">
            <div>
              <div class="font-display text-[17px] font-black text-[var(--text)]">{{ nama }}</div>
              <div class="text-[12px] text-[var(--text-secondary)]">{{ jabatan }}</div>
            </div>
            <div v-if="ttdKota || ttdTanggal" class="text-right text-[11.5px] text-[var(--text-muted)]">
              <div v-if="ttdKota">{{ ttdKota }},</div>
              <div>{{ ttdTanggal }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
const { data: settingsData } = await useFetch<any>('/api/settings')
const settings = computed(() => settingsData.value || {})

const sambutan = computed<any>(() => {
  try {
    return JSON.parse(settings.value.home_sambutan_json || '{}') || {}
  } catch {
    return {}
  }
})

const pejabat = computed<any>(() => {
  try {
    const list = JSON.parse(settings.value.struktur_json || '[]')
    if (!Array.isArray(list)) return {}
    return list.find((p: any) => /kepala dinas/i.test(p?.jabatan || '')) || list[0] || {}
  } catch {
    return {}
  }
})

const nama = computed(() => sambutan.value.nama || pejabat.value.nama || '')
const jabatan = computed(() => sambutan.value.jabatan || pejabat.value.jabatan || '')
const badge = computed(() => sambutan.value.badge || settings.value.singkatan || '')
const judul = computed(() => sambutan.value.judul || (nama.value ? `Sambutan ${jabatan.value || 'Kepala Dinas'}` : ''))

const photo = computed(() => {
  const raw = sambutan.value.foto_url || pejabat.value.foto_url || ''
  if (!raw) return ''
  if (/^\d+$/.test(raw)) return `/api/media/${raw}`
  return raw
})

const paragraphs = computed<string[]>(() => {
  const v = sambutan.value
  if (Array.isArray(v.paragraf)) return v.paragraf.filter(Boolean)
  if (typeof v.paragraf === 'string' && v.paragraf.trim()) {
    return v.paragraf.split(/\n{2,}/).map((p: string) => p.trim()).filter(Boolean)
  }
  return [v.paragraf_1, v.paragraf_2, v.paragraf_3].filter(Boolean)
})

const ttdKota = computed(() => sambutan.value.ttd_kota || settings.value.kota || '')
const ttdTanggal = computed(() => sambutan.value.ttd_tanggal || '')

const initials = computed(() =>
  (nama.value || 'D')
    .split(/\s+/)
    .map((w: string) => w.charAt(0))
    .slice(0, 2)
    .join('')
    .toUpperCase()
)

const show = computed(() => Boolean(nama.value && (judul.value || paragraphs.value.length)))
</script>
