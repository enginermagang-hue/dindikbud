<template>
  <div class="min-h-screen">
    <section class="relative h-full overflow-hidden bg-gradient-to-br from-[#0F4C75] via-[#164B8A] to-[#1E3A8A] text-white py-14 sm:py-20">
      <svg class="absolute inset-0 w-full h-full opacity-[0.08]" xmlns="http://www.w3.org/2000/svg"><defs><pattern id="tenun" width="120" height="120" patternUnits="userSpaceOnUse" patternTransform="rotate(0)"><path d="M0 60 Q30 0 60 60 T120 60" stroke="white" stroke-width="1.2" fill="none"></path><path d="M0 30 Q30 90 60 30 T120 30" stroke="white" stroke-width="0.8" fill="none"></path><circle cx="60" cy="60" r="3" fill="white"></circle><path d="M60 10 L66 22 L54 22 Z" fill="white"></path><path d="M30 60 L36 72 L24 72 Z" fill="white" opacity="0.7"></path><rect x="55" y="85" width="10" height="10" fill="white" opacity="0.5" transform="rotate(45 60 90)"></rect></pattern></defs><rect width="100%" height="100%" fill="url(#tenun)"></rect></svg>

      <div class="absolute -right-[120px] -top-[80px] w-[520px] h-[520px] rounded-full bg-white/10 blur-[1px]"></div>

      <div class="absolute -left-[100px] -bottom-[100px] w-[400px] h-[400px] rounded-full bg-[#F59E0B]/20 blur-[40px]"></div>

      <div class="relative max-w-[1280px] mx-auto px-6 pt-[32px] pb-[84px]">
        <div class="flex items-center gap-2 text-[12.5px] text-white/70 mb-4"><a href="#" class="hover:text-white">Beranda</a><span class="opacity-40">/</span><a href="#" class="hover:text-white">Profil</a><span class="opacity-40">/</span><span class="text-white font-medium px-2.5 py-1 rounded-full bg-white/15 border border-white/10">Sturuktur Organisasi</span></div>
        <div class="flex flex-wrap items-start justify-between gap-6">
          <div class="max-w-[760px]">
            <h1 class="font-display text-white text-[32px] md:text-[40px] font-black leading-[0.95] tracking-tight">
              {{ $t('profil.public.struktur_title') }}
            </h1>
            <p class="mt-3 text-[14px] md:text-[16px] leading-relaxed text-blue-100/90 max-w-[640px]">
              Susunan organisasi Dinas Pendidikan dan Kebudayaan Provinsi Nusa Tenggara Timur — 8 Bidang, 3 Subbag, 12 UPTD, 8 Cabang Dinas
            </p>
            <div class="mt-5 flex flex-wrap items-center gap-3">
              <span class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/15 text-white text-[12px] font-semibold backdrop-blur">
                <span class="w-2 h-2 rounded-full bg-[#F59E0B]"></span>
                Periode 2024-2029 — Perda No. 4 Tahun 2023
              </span>
              <span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F59E0B] text-[#0F172A] text-[11px] font-bold">
                <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 6 9 17l-5-5"/></svg>
                Terverifikasi BKD NTT
              </span>
            </div>
          </div>
          <div class="hidden md:flex items-center gap-3 self-end"><div class="px-4 py-3 rounded-2xl bg-white/10 border border-white/15 backdrop-blur text-white"><div class="text-[11px] uppercase tracking-widest opacity-70 font-bold">Total ASN</div><div class="text-[22px] font-extrabold leading-none mt-1">412</div><div class="text-[11px] opacity-80">Pegawai Aktif</div></div><div class="px-4 py-3 rounded-2xl bg-white text-[#0F172A] shadow-xl"><div class="text-[11px] uppercase tracking-widest opacity-60 font-bold">Unit Kerja</div><div class="text-[22px] font-extrabold leading-none mt-1">23</div><div class="text-[11px] opacity-70">Bidang + UPTD + Cabdin</div></div></div>
        </div>
      </div>
    </section>

    <ProfilTabs active="struktur" />

    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <!-- Bagan Organisasi -->
      <section>
        <div class="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div>
            <h2 class="text-2xl font-bold text-blue-900 dark:text-white">Bagan Organisasi</h2>
            <p class="text-sm text-gray-500">Struktur hirarki Disdikbud NTT • Klik kotak untuk detail</p>
          </div>
          <div class="flex gap-2">
            <button v-if="baganUrl" class="px-3 py-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-sm" @click="zoomBagan = true">Download/Zoom</button>
          </div>
        </div>

        <div v-if="baganUrl" class="rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow">
          <img :src="baganUrl" alt="Bagan Struktur Organisasi" class="w-full h-auto object-contain max-h-[600px] cursor-zoom-in" @click="zoomBagan = true" />
        </div>
        <div v-else class="text-center text-gray-500 py-8">Belum ada bagan organisasi.</div>
      </section>

      <!-- Pejabat Struktural -->
      <section>
        <h2 class="text-2xl font-bold text-blue-900 dark:text-white mb-2">Pejabat Struktural</h2>
        <p class="text-sm text-gray-500 mb-6">Daftar pejabat eselon II, III, dan IV di lingkungan Disdikbud NTT periode 2024-2029.</p>

        <input v-model="search" type="text" placeholder="Cari pejabat, jabatan, bidang..." class="w-full mb-6 px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800" />

        <div v-if="pending" class="text-center text-gray-500 py-8">Memuat...</div>
        <div v-else-if="!filteredPejabat.length" class="text-center text-gray-500 py-8">Tidak ada data.</div>
        <div v-else class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          <div v-for="(item, idx) in filteredPejabat" :key="idx" class="bg-white dark:bg-gray-800 rounded-xl shadow p-4">
            <div class="w-16 h-16 mx-auto mb-3 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-xl font-bold text-blue-700">
              {{ getInitials(item.nama) }}
            </div>
            <h3 class="font-semibold text-gray-900 dark:text-white text-sm text-center">{{ item.nama }}</h3>
            <p v-if="item.eselon" class="text-xs text-center text-blue-600 mt-1">Eselon {{ item.eselon }}</p>
            <p class="text-xs text-gray-500 dark:text-gray-400 mt-1 text-center">{{ item.jabatan }}</p>
            <p v-if="item.nip" class="text-[11px] text-gray-400 mt-1 text-center">NIP: {{ item.nip }}</p>
            <p v-if="item.unit" class="text-[11px] text-gray-400 text-center">{{ item.unit }}</p>
            <p v-if="item.email" class="text-[11px] text-gray-400 text-center truncate">{{ item.email }}</p>
            <p v-if="item.telepon" class="text-[11px] text-gray-400 text-center">{{ item.telepon }}</p>
          </div>
        </div>
      </section>

      <!-- Rincian Bidang -->
      <section v-if="bidangList.length">
        <h2 class="text-2xl font-bold text-blue-900 dark:text-white mb-2">Rincian Bidang & Seksi</h2>
        <p class="text-sm text-gray-500 mb-6">Klik untuk melihat deskripsi, seksi, staf dan program unggulan tiap bidang</p>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div v-for="(b, idx) in bidangList" :key="idx" class="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
            <div class="flex items-center justify-between mb-2">
              <h3 class="font-semibold text-gray-900 dark:text-white">{{ b.nama }}</h3>
              <span class="text-xs text-gray-500">{{ b.staf }} Staf • {{ (b.seksi || []).length }} Seksi</span>
            </div>
            <p v-if="b.deskripsi" class="text-sm text-gray-600 dark:text-gray-300 mb-2">{{ b.deskripsi }}</p>
            <ul v-if="b.seksi?.length" class="text-xs text-gray-500 list-disc pl-5 mb-2">
              <li v-for="(s, i) in b.seksi" :key="i">{{ s }}</li>
            </ul>
            <ul v-if="b.program?.length" class="text-xs text-gray-500 list-disc pl-5">
              <li v-for="(p, i) in b.program" :key="i">{{ p }}</li>
            </ul>
            <p v-if="b.email" class="text-xs text-blue-600 mt-2">{{ b.email }}</p>
          </div>
        </div>
      </section>

      <!-- Cabang Dinas -->
      <section v-if="cabangList.length">
        <h2 class="text-2xl font-bold text-blue-900 dark:text-white mb-2">Cabang Dinas 8 Wilayah</h2>
        <p class="text-sm text-gray-500 mb-6">Koordinator wilayah untuk SMA/SMK/SLB se-NTT.</p>
        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <div v-for="(c, idx) in cabangList" :key="idx" class="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
            <div class="text-xs font-bold text-blue-600">{{ c.wilayah }}</div>
            <h3 class="font-semibold text-gray-900 dark:text-white">{{ c.nama }}</h3>
            <p class="text-xs text-gray-500">{{ c.kabupaten }}</p>
            <p v-if="c.koordinator" class="text-xs text-gray-500 mt-1">Koordinator: {{ c.koordinator }}</p>
            <p v-if="c.alamat" class="text-xs text-gray-500">{{ c.alamat }}</p>
            <p v-if="c.sekolah" class="text-xs font-medium text-gray-700 dark:text-gray-200 mt-1">{{ c.sekolah }} sekolah</p>
          </div>
        </div>
      </section>
    </div>

    <div v-if="zoomBagan" class="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4" @click="zoomBagan = false">
      <img v-if="baganUrl" :src="baganUrl" alt="Bagan Struktur Organisasi" class="max-w-full max-h-full object-contain" />
    </div>
  </div>
</template>

<script setup lang="ts">
const localePath = useLocalePath()

const { data: settingsData, pending } = await useFetch<any>('/api/settings')

const baganUrl = computed(() => settingsData.value?.bagan_struktur_url || '')

const stats = computed(() => {
  const raw = settingsData.value?.struktur_stats_json
  let parsed: any = {}
  try { parsed = raw ? JSON.parse(raw) : {} } catch {}
  return {
    total_asn: parsed.total_asn ?? 412,
    unit_kerja: parsed.unit_kerja ?? 23,
    periode: parsed.periode ?? '2024-2029',
    perda: parsed.perda ?? 'Perda No. 4 Tahun 2023',
  }
})

const pejabatList = computed(() => {
  const raw = settingsData.value?.struktur_json
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
      .map((item: any) => ({
        nama: item?.nama ?? '',
        jabatan: item?.jabatan ?? '',
        foto_url: item?.foto_url ?? '',
        nip: item?.nip ?? '',
        periode: item?.periode ?? '',
        status: item?.status ?? 'Aktif',
        tampil: item?.tampil ?? true,
        eselon: item?.eselon ?? '',
        unit: item?.unit ?? '',
        email: item?.email ?? '',
        telepon: item?.telepon ?? '',
      }))
      .filter((item: any) => item.tampil !== false)
  } catch {
    return []
  }
})

const bidangList = computed(() => {
  const raw = settingsData.value?.bidang_json
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch { return [] }
})

const cabangList = computed(() => {
  const raw = settingsData.value?.cabang_dinas_json
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch { return [] }
})

const search = ref('')
const filteredPejabat = computed(() => {
  const q = search.value.toLowerCase()
  if (!q) return pejabatList.value
  return pejabatList.value.filter((p: any) =>
    (p.nama || '').toLowerCase().includes(q) ||
    (p.jabatan || '').toLowerCase().includes(q) ||
    (p.unit || '').toLowerCase().includes(q)
  )
})

const zoomBagan = ref(false)

function getInitials(name: string): string {
  if (!name) return '?'
  const parts = name.trim().split(/\s+/)
  if (parts.length === 1) return parts[0]!.charAt(0).toUpperCase()
  return (parts[0]!.charAt(0) + parts[parts.length - 1]!.charAt(0)).toUpperCase()
}
</script>