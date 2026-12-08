<template>
  <div>
    <!-- HERO -->
    <section class="relative overflow-hidden bg-gradient-to-br from-[#0F4C75] via-[#144d7a] to-[#1E3A8A]">
      <div class="absolute inset-0 tenun-pattern"></div>
      <div class="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,rgba(37,99,235,0.35),transparent_60%)]"></div>
      <div class="relative max-w-[1160px] mx-auto px-4 md:px-6 py-10 md:py-12">
        <div class="flex items-center gap-2 text-[12px] font-medium text-blue-200/90">
          <NuxtLink :to="localePath('/')" class="hover:text-white">Beranda</NuxtLink>
          <span class="opacity-50">/</span>
          <NuxtLink :to="localePath('/ppid')" class="hover:text-white">PPID</NuxtLink>
          <span class="opacity-50">/</span>
          <span class="text-white">{{ kategoriMeta.label }}</span>
        </div>
        <h1 class="mt-3 font-display font-black text-white text-[26px] md:text-[36px] leading-[1.1] tracking-tight max-w-[720px]">{{ kategoriMeta.label }}</h1>
        <p class="mt-3 max-w-[640px] text-[13.5px] md:text-[14.5px] leading-6 text-blue-100/90 font-medium">{{ kategoriMeta.desc }}</p>
      </div>
    </section>

    <!-- CONTENT -->
    <div class="max-w-[1160px] mx-auto px-4 md:px-6 py-10 md:py-14">
      <div class="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div class="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5 text-[12px] font-semibold text-slate-600">
          {{ filtered.length }} dokumen
        </div>
        <input v-model="search" type="text" placeholder="Cari dokumen..." class="h-9 px-3 rounded-xl bg-white border border-slate-200 text-[13px] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 w-full sm:w-72" />
      </div>

      <div v-if="pending" class="space-y-2">
        <div v-for="i in 4" :key="i" class="h-14 rounded-xl bg-slate-100 animate-pulse"></div>
      </div>

      <template v-else>
        <div v-if="!filtered.length" class="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p class="text-[14px] font-medium text-slate-700">Belum ada dokumen di kategori ini.</p>
          <p class="text-[12.5px] text-slate-500 mt-1">Dokumen akan ditampilkan setelah ditambahkan oleh admin.</p>
        </div>

        <div v-for="grup in grouped" :key="grup.name" class="mb-8">
          <h2 class="text-[13px] font-bold uppercase tracking-widest text-brand-700 border-b border-slate-200 pb-2 mb-3">{{ grup.name }}</h2>
          <div class="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table class="min-w-full w-full divide-y divide-slate-200">
              <thead>
                <tr class="bg-slate-50">
                  <th class="px-4 py-2.5 text-left text-[11px] font-semibold tracking-wider text-slate-500 uppercase">Dokumen</th>
                  <th class="px-4 py-2.5 text-left text-[11px] font-semibold tracking-wider text-slate-500 uppercase">Sub Grup</th>
                  <th class="px-4 py-2.5 text-center text-[11px] font-semibold tracking-wider text-slate-500 uppercase">Tahun</th>
                  <th class="px-4 py-2.5 text-right text-[11px] font-semibold tracking-wider text-slate-500 uppercase">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                <tr v-for="row in grup.rows" :key="row.id" class="hover:bg-slate-50">
                  <td class="px-4 py-3">
                    <div class="text-[13.5px] font-medium text-slate-900">{{ row.title }}</div>
                    <div v-if="row.description" class="text-[11.5px] text-slate-500 mt-0.5">{{ row.description }}</div>
                  </td>
                  <td class="px-4 py-3 text-[12.5px] text-slate-600">{{ row.subGrup || '—' }}</td>
                  <td class="px-4 py-3 text-center text-[12.5px] text-slate-600">{{ row.tahun || '—' }}</td>
                  <td class="px-4 py-3">
                    <div class="flex items-center justify-end gap-2">
                      <button v-if="hasFile(row)" type="button" class="inline-flex items-center gap-1 text-[12px] font-semibold text-brand-700 hover:underline" :disabled="downloadingId === row.id" @click="unduh(row)">
                        <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
                        Unduh
                      </button>
                      <span v-else class="text-[12px] text-slate-400">—</span>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const localePath = useLocalePath()

const KATEGORI_META: Record<string, { label: string; desc: string }> = {
  berkala: { label: 'Informasi Berkala', desc: 'Informasi yang wajib disediakan dan diumumkan secara rutin oleh badan publik.' },
  'serta-merta': { label: 'Informasi Serta Merta', desc: 'Informasi yang wajib diumumkan secara cepat dan tepat waktu.' },
  'setiap-saat': { label: 'Informasi Setiap Saat', desc: 'Informasi yang tersedia setiap saat dan dapat diminta oleh publik.' },
  pengadaan: { label: 'Pengadaan Barang dan Jasa', desc: 'Informasi terkait pengadaan barang dan jasa pemerintah.' },
}

const kategori = computed(() => String(route.params.kategori || 'berkala'))
const kategoriMeta = computed(() => KATEGORI_META[kategori.value] || { label: 'Daftar Informasi', desc: '' })

const { data, pending } = useFetch<any[]>('/api/ppid/dokumen', {
  query: computed(() => ({ status: 'published', kategori: kategori.value, limit: 500 })),
})

const search = ref('')
const filtered = computed(() => {
  const q = search.value.trim().toLowerCase()
  const rows = data.value || []
  if (!q) return rows
  return rows.filter((r: any) => [r.title, r.description, r.grup, r.subGrup, r.tahun].some((v) => String(v ?? '').toLowerCase().includes(q)))
})

const grouped = computed(() => {
  const map = new Map<string, any[]>()
  for (const r of filtered.value) {
    const key = r.grup || 'Umum'
    if (!map.has(key)) map.set(key, [])
    map.get(key)!.push(r)
  }
  return Array.from(map.entries()).map(([name, rows]) => ({ name, rows }))
})

function hasFile(row: any) {
  return !!(row.driveFileId || row.externalUrl)
}

const downloadingId = ref<number | null>(null)
async function unduh(row: any) {
  downloadingId.value = row.id
  try {
    const res: any = await $fetch(`/api/ppid/dokumen/${row.id}/download`, { method: 'POST' })
    if (res?.url) window.open(res.url, '_blank')
  } finally {
    downloadingId.value = null
  }
}

useSeoMeta({
  title: () => `${kategoriMeta.value.label} - PPID Disdikbud NTT`,
  description: () => kategoriMeta.value.desc,
})
</script>
