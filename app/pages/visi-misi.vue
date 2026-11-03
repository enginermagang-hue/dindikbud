<template>
  <div class="min-h-screen">
    <!-- Hero with breadcrumb -->
    <section class="relative min-h-[480px] overflow-hidden bg-gradient-to-br flex items-center justify-center from-[#0F4C75] via-[#144d7a] to-[#1E3A8A] text-white">
      <div class="absolute inset-0 tenun-pattern"></div>
      <div class="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,rgba(37,99,235,0.35),transparent_60%)]"></div>
      <div class="absolute -right-24 -bottom-24 w-[520px] h-[520px] rounded-full bg-white/[0.06]"></div>
      <div class="absolute -left-20 -top-12 w-72 h-72 rounded-full border border-white/10"></div>

      <div class="relative w-full max-w-[1280px] px-4 md:px-6 py-7">
        <!-- Breadcrumb -->
        <div class="flex items-center gap-2 text-[12px] font-medium text-blue-200/90">
          <NuxtLink :to="localePath('/')" class="hover:text-white">Beranda</NuxtLink>
          <span class="opacity-40">/</span>
          <NuxtLink :to="localePath('/visi-misi')" class="hover:text-white">Profil</NuxtLink>
          <span class="opacity-40">/</span>
          <span class="text-white font-medium px-2.5 py-1 rounded-full bg-white/15 border border-white/10">{{ $t('profil.public.breadcrumb') }}</span>
        </div>
        <div class="max-w-[760px]">
          <span class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur border border-white/20 text-[11px] font-bold tracking-wide mt-4">
            <svg class="w-3.5 h-3.5 text-emerald-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 6 9 17l-5-5"/></svg>
            {{ $t('profil.public.renstraDisahkan') }}
          </span>
          <h1 class="mt-3 font-display font-black text-white text-[28px] md:text-[38px] leading-[1.1] tracking-tight max-w-[620px]">{{ $t('nav.visiMisi') }}</h1>
          <p class="mt-3 max-w-[620px] text-[13.5px] md:text-[14.5px] leading-6 text-blue-100/90 font-medium">{{ $t('profil.public.subtitle') }}</p>
          <div class="mt-4 flex flex-wrap items-center gap-3">
            <div class="flex -space-x-2">
              <div v-for="n in 3" :key="n" class="w-8 h-8 rounded-full border-2 border-[#164B8A] bg-white/90 grid place-items-center text-[11px] font-bold text-[#0F4C75]">{{ n }}</div>
            </div>
            <div class="text-[12px] text-white/70 leading-tight">
              <div class="font-semibold text-white">22 Kabupaten/Kota</div>
              <div>Terlibat dalam implementasi</div>
            </div>
          </div>
        </div>
        <div class="hidden xl:block absolute right-6 top-[98px] w-[320px]"><div class="rounded-[20px] bg-white/10 backdrop-blur-xl border border-white/15 p-5 text-white"><div class="text-[11px] tracking-[0.12em] uppercase opacity-70 font-semibold mb-3">Fokus Utama</div><div class="space-y-3"><div><div class="flex justify-between text-[12px] mb-1"><span class="opacity-80">Akses 3T</span><span class="font-bold">92%</span></div><div class="h-1.5 rounded-full bg-white/15 overflow-hidden"><div class="h-full bg-[#F59E0B] rounded-full" style="width: 92%;"></div></div></div><div><div class="flex justify-between text-[12px] mb-1"><span class="opacity-80">Literasi</span><span class="font-bold">68%</span></div><div class="h-1.5 rounded-full bg-white/15 overflow-hidden"><div class="h-full bg-[#F59E0B] rounded-full" style="width: 68%;"></div></div></div><div><div class="flex justify-between text-[12px] mb-1"><span class="opacity-80">Tenun Masuk Sekolah</span><span class="font-bold">76%</span></div><div class="h-1.5 rounded-full bg-white/15 overflow-hidden"><div class="h-full bg-[#F59E0B] rounded-full" style="width: 76%;"></div></div></div></div></div></div>
      </div>
    </section>

    <!-- Tab Navigation -->
    <ProfilTabs active="visi" />

    <!-- StatStrip -->
    <StatStrip />

    <!-- Fokus Utama -->
    <section class="max-w-[1280px] mx-auto px-4 sm:px-6 mt-12 md:mt-16">
      <div class="text-center mb-8">
        <div class="text-[11px] font-bold tracking-[0.22em] text-brand-700">{{ $t('profil.public.focusUtama') }}</div>
        <h2 class="mt-2 font-display text-[26px] md:text-[32px] font-black text-slate-900">{{ $t('profil.public.focusUtama') }}</h2>
      </div>

      <div class="grid lg:grid-cols-2 gap-6">
        <!-- Visi -->
        <div class="bg-white rounded-[24px] border border-slate-200 p-6 sm:p-8">
          <div class="flex items-center gap-2 mb-4">
            <span class="w-8 h-8 rounded-lg bg-brand-50 text-brand-700 grid place-items-center">
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
            </span>
            <h3 class="text-[24px] sm:text-[28px] font-extrabold tracking-tight text-[#0F172A]">{{ $t('profil.public.visiDisdikbud') }}</h3>
          </div>
          <div class="mt-2 w-[48px] h-1 rounded-full bg-[#2563EB] mb-4"></div>
          <div v-if="visi" v-html="visi" class="prose prose-sm max-w-none text-slate-700"></div>
          <p v-else class="text-slate-400 italic text-sm">{{ $t('common.noData') }}</p>
        </div>

        <!-- Misi Strategis -->
        <div class="bg-white rounded-[24px] border border-slate-200 p-6 sm:p-8">
          <div class="flex items-center gap-2 mb-4">
            <span class="w-8 h-8 rounded-lg bg-brand-50 text-brand-700 grid place-items-center">
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>
            </span>
            <h3 class="text-[24px] sm:text-[28px] font-extrabold tracking-tight text-[#0F172A]">{{ $t('profil.public.misiStrategis') }}</h3>
          </div>
          <div class="mt-2 w-[48px] h-1 rounded-full bg-[#2563EB] mb-4"></div>
          <p class="text-[12px] text-slate-400 mb-3">6 pilar utama · Renstra 2024-2029</p>
          <ul v-if="misiList.length" class="space-y-3">
            <li v-for="(item, idx) in misiList" :key="idx" class="flex gap-3">
              <span class="flex-shrink-0 flex items-center justify-center w-6 h-6 rounded-full bg-primary-600 text-white text-xs font-bold">{{ idx + 1 }}</span>
              <span class="text-slate-700 text-[14px] leading-relaxed">{{ item }}</span>
            </li>
          </ul>
          <p v-else class="text-slate-400 italic text-sm">{{ $t('common.noData') }}</p>
        </div>
      </div>

      <!-- Tujuan & Sasaran -->
      <div class="grid md:grid-cols-2 gap-6 mt-6">
        <div class="bg-white rounded-[24px] border border-slate-200 p-6 sm:p-8">
          <h3 class="text-[18px] font-bold text-[#0F172A] mb-3">{{ $t('profil.public.tujuanPembangunan') }}</h3>
          <div class="mt-2 w-[48px] h-1 rounded-full bg-[#2563EB] mb-4"></div>
          <div v-if="tujuanStrategis" class="prose prose-sm max-w-none text-slate-700" v-html="tujuanStrategis"></div>
          <p v-else class="text-slate-400 italic text-sm">{{ $t('common.noData') }}</p>
        </div>
        <!-- Sasaran Strategis 2029 - Static Dark Card -->
        <div class="bg-[#0F172A] rounded-[24px] p-8 text-white relative overflow-hidden">
          <div class="absolute top-0 right-0 w-[200px] h-[200px] bg-[#2563EB]/20 rounded-full blur-[30px]"></div>
          <div class="relative">
            <div class="flex items-center gap-3 mb-6">
              <div class="w-9 h-9 rounded-full bg-white/10 grid place-items-center">🎯</div>
              <h4 class="font-bold text-[18px]">{{ $t('profil.public.sasaranStrategis') }}</h4>
            </div>
            <div class="space-y-4">
              <div v-for="item in sasaranList" :key="item.label" class="flex items-center justify-between p-3.5 rounded-[14px] bg-white/[0.06] border border-white/10">
                <div>
                  <div class="text-[13px] font-semibold">{{ item.label }}</div>
                  <div class="text-[11px] text-white/60">{{ item.sub }}</div>
                </div>
                <div class="text-[22px] font-extrabold text-[#F59E0B]">{{ item.target }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Budaya Kerja ASN -->
      <div class="bg-white rounded-[24px] border border-slate-200 p-6 sm:p-8 mt-6">
        <h3 class="text-[18px] font-bold text-[#0F172A] mb-2">{{ $t('profil.public.budayaKerja') }}</h3>
        <div class="mt-2 w-[48px] h-1 rounded-full bg-[#F59E0B] mb-4"></div>
        <p class="text-[13px] text-slate-500 mb-4">Diilhami dari filosofi Flobamorata: kuat di adat, unggul di karya, dan tulus melayani.</p>
        <p class="text-[12px] text-slate-400 mb-4">BERAKHLAK + Lokalitas NTT</p>
        <div v-if="budayaKerja.length" class="grid sm:grid-cols-2 gap-3">
          <div v-for="(item, idx) in budayaKerja" :key="idx" class="flex gap-3 bg-slate-50 rounded-xl p-4">
            <span class="flex-shrink-0 flex items-center justify-center w-7 h-7 rounded-full bg-brand-700 text-white text-xs font-bold">{{ item.nomor || idx + 1 }}</span>
            <div>
              <div class="text-[14px] font-semibold text-slate-900">{{ item.teks }}</div>
              <div v-if="item.deskripsi" class="text-[12.5px] text-slate-600 mt-1">{{ item.deskripsi }}</div>
            </div>
          </div>
        </div>
        <p v-else class="text-slate-400 italic text-sm">{{ $t('common.noData') }}</p>
      </div>

      <!-- Peta Jalan Strategi -->
      <div class="bg-white rounded-[24px] border border-slate-200 p-6 sm:p-8 mt-6">
        <h3 class="text-[18px] font-bold text-[#0F172A] mb-3">{{ $t('profil.public.petaJalan') }}</h3>
        <div class="mt-2 w-[48px] h-1 rounded-full bg-[#F59E0B] mb-4"></div>
        <div v-if="petaJalan" v-html="petaJalan" class="prose prose-sm max-w-none text-slate-700"></div>
        <p v-else class="text-slate-400 italic text-sm">{{ $t('common.noData') }}</p>
      </div>
    </section>

    <!-- Sambutan Kepala Dinas -->
    <section class="max-w-[1280px] mx-auto px-4 sm:px-6 mt-12 md:mt-16">
      <div class="text-center mb-8">
        <div class="text-[11px] font-bold tracking-[0.22em] text-brand-700">{{ $t('profil.public.sambutan') }}</div>
        <h2 class="mt-2 font-display text-[26px] md:text-[32px] font-black text-slate-900">{{ $t('profil.public.sambutan') }}</h2>
      </div>
      <SambutanSection />
    </section>

    <!-- CTA -->
    <section class="max-w-[1280px] mx-auto px-4 sm:px-6 mt-12 md:mt-16">
      <div class="bg-gradient-to-br from-[#0F4C75] to-[#2563EB] rounded-[24px] p-8 sm:p-10 text-white text-center relative overflow-hidden">
        <div class="absolute inset-0 tenun-pattern opacity-20"></div>
        <div class="relative z-10">
          <h2 class="text-[24px] sm:text-[28px] font-extrabold tracking-tight mb-3">Ingin melihat implementasi Visi Misi?</h2>
          <p class="text-white/80 text-[13.5px] max-w-[420px] mx-auto leading-[1.6] mb-6">
            Unduh Renstra 2024-2029 lengkap (PDF 8,4 MB) atau jelajahi 47 program prioritas yang sedang berjalan di 22 kabupaten/kota.
          </p>
          <div class="flex flex-wrap items-center justify-center gap-3">
            <a
              v-if="renstraUrl"
              :href="renstraUrl"
              target="_blank"
              rel="noopener"
              class="h-11 px-6 rounded-full bg-white text-[#0F4C75] font-bold text-[13px] shadow-lg hover:bg-slate-50 transition inline-flex items-center gap-2"
            >
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>
              {{ $t('profil.public.unduhRenstra') }}
            </a>
            <NuxtLink
              :to="localePath('/visi-misi')"
              class="h-10 px-5 rounded-full bg-[#0F4C75] text-white text-[13px] font-semibold hover:bg-[#0F4C75]/80 transition inline-flex items-center gap-2"
            >
              {{ $t('profil.public.kembali') }}
            </NuxtLink>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
const localePath = useLocalePath()

const { data: profilData } = await useFetch<any>('/api/profil')
const { data: settingsData, pending } = await useFetch<any>('/api/settings')

function parseJsonArray<T = any>(raw: string | null | undefined): T[] {
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

const visi = computed(() => profilData.value?.visi || '')
const misiList = computed(() => parseJsonArray<string>(settingsData.value?.misi_json))
const tujuanStrategis = computed(() => settingsData.value?.tujuan_strategis || '')
const sasaranList = [
  { label: 'APK PAUD', target: '85%', sub: 'dari 71% (2024)' },
  { label: 'APM SD/SMP', target: '98%', sub: 'pemerataan 3T' },
  { label: 'Skor Literasi', target: '70%', sub: 'Asesmen Nasional' },
  { label: 'Sekolah Penggerak', target: '30%', sub: '1.752 sekolah' },
  { label: 'Guru Bersertifikat', target: '90%', sub: '61.5K guru' },
]
const budayaKerja = computed(() => parseJsonArray<{ nomor: number; teks: string; deskripsi?: string }>(settingsData.value?.budaya_kerja_json))
const petaJalan = computed(() => settingsData.value?.peta_jalan_strategis || '')
const renstraUrl = computed(() => settingsData.value?.renstra_url || '')
</script>
