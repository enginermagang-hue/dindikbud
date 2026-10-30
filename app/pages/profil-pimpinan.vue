<template>
  <div class="min-h-screen">
    <!-- Hero with breadcrumb -->
    <section class="relative h-full overflow-hidden bg-gradient-to-br from-[#0F4C75] via-[#164B8A] to-[#1E3A8A] text-white py-14 sm:py-20">
      <svg class="absolute inset-0 w-full h-full opacity-[0.08]" xmlns="http://www.w3.org/2000/svg"><defs><pattern id="tenun" width="120" height="120" patternUnits="userSpaceOnUse" patternTransform="rotate(0)"><path d="M0 60 Q30 0 60 60 T120 60" stroke="white" stroke-width="1.2" fill="none"></path><path d="M0 30 Q30 90 60 30 T120 30" stroke="white" stroke-width="0.8" fill="none"></path><circle cx="60" cy="60" r="3" fill="white"></circle><path d="M60 10 L66 22 L54 22 Z" fill="white"></path><path d="M30 60 L36 72 L24 72 Z" fill="white" opacity="0.7"></path><rect x="55" y="85" width="10" height="10" fill="white" opacity="0.5" transform="rotate(45 60 90)"></rect></pattern></defs><rect width="100%" height="100%" fill="url(#tenun)"></rect></svg>
      <div class="absolute inset-0 tenun-pattern opacity-[0.08]"></div>
      <div class="absolute -right-[120px] -top-[80px] w-[520px] h-[520px] rounded-full bg-white/10 blur-[1px]"></div>
      <div class="absolute -left-[100px] -bottom-[100px] w-[400px] h-[400px] rounded-full bg-[#F59E0B]/20 blur-[40px]"></div>

      <div class="relative max-w-[1280px] mx-auto px-6 pt-[32px] pb-[84px]">
        <div class="flex items-center gap-2 text-[12.5px] text-white/70 mb-6">
          <NuxtLink :to="localePath('/')" class="hover:text-white">Beranda</NuxtLink>
          <span class="opacity-40">/</span>
          <NuxtLink :to="localePath('/visi-misi')" class="hover:text-white">Profil</NuxtLink>
          <span class="opacity-40">/</span>
          <span class="text-white font-medium px-2.5 py-1 rounded-full bg-white/15 border border-white/10">Profil Pimpinan</span>
        </div>
        <div class="flex flex-wrap items-start justify-between gap-6">
          <div class="max-w-[760px]">
            <span class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/15 backdrop-blur border border-white/20 text-[11px] font-bold tracking-wide mb-4">
              <svg class="w-3.5 h-3.5 text-emerald-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 6 9 17l-5-5"/></svg>
              Terverifikasi BKD NTT
            </span>
            <h1 class="text-[36px] sm:text-[44px] leading-[1.05] font-extrabold text-white tracking-tight mb-4">Profil Pimpinan</h1>
            <p class="mt-4 text-[16px] sm:text-[17px] leading-[1.6] text-white/85 max-w-[640px] font-medium">{{ pimpinan.jabatan || 'Kepala Dinas Pendidikan dan Kebudayaan' }} Provinsi Nusa Tenggara Timur — {{ pimpinan.periode || 'Periode 2024-2029' }}</p>
            <div class="mt-8 flex flex-wrap items-center gap-3">
              <span v-if="pimpinan.status" class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#F59E0B] text-[#0F172A] text-[11px] font-bold">
                <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 6 9 17l-5-5"/></svg>
                {{ pimpinan.status }}
              </span>
              <div class="text-[12px] text-white/70 leading-tight">
                <div class="font-semibold text-white">{{ pimpinan.nama || '—' }}</div>
                <div>{{ pimpinan.nip ? `NIP ${pimpinan.nip}` : 'Kepala Dinas' }}</div>
              </div>
            </div>
          </div>
          <div class="hidden md:flex items-center gap-3 self-end">
            <div class="px-4 py-3 rounded-2xl bg-white/10 border border-white/15 backdrop-blur text-white">
              <div class="text-[11px] uppercase tracking-widest opacity-70 font-bold">Periode</div>
              <div class="text-[22px] font-extrabold leading-none mt-1">{{ pimpinan.periode || '—' }}</div>
              <div class="text-[11px] opacity-80">Masa jabatan</div>
            </div>
            <div class="px-4 py-3 rounded-2xl bg-white text-[#0F172A] shadow-xl">
              <div class="text-[11px] uppercase tracking-widest opacity-60 font-bold">Program</div>
              <div class="text-[22px] font-extrabold leading-none mt-1">{{ pimpinan.program?.length || 0 }}</div>
              <div class="text-[11px] opacity-70">Program unggulan</div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <ProfilTabs active="pimpinan" />
    <StatStrip />

    <div class="max-w-[1280px] mx-auto px-4 sm:px-6 mt-12 md:mt-16 space-y-12">
      <!-- Biodata -->
      <section>
        <div class="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <div class="grid md:grid-cols-[280px_1fr]">
            <div class="bg-slate-50 flex items-center justify-center p-8 md:p-10 border-b md:border-b-0 md:border-r border-slate-100">
              <div class="relative">
                <div class="absolute inset-0 rounded-[28px] bg-brand-700 rotate-3"></div>
                <div class="relative w-[220px] h-[260px] rounded-[28px] overflow-hidden border-4 border-white shadow-lg bg-brand-50">
                  <img v-if="photo" :src="photo" :alt="pimpinan.nama" class="w-full h-full object-cover" />
                  <div v-else class="w-full h-full grid place-items-center bg-gradient-to-br from-brand-700 to-indigo-800 text-white text-5xl font-black">{{ initials }}</div>
                </div>
                <div v-if="pimpinan.badge || pimpinan.jabatan" class="absolute -bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-accent text-white text-[10.5px] font-bold shadow whitespace-nowrap">
                  {{ pimpinan.badge || pimpinan.jabatan }}
                </div>
              </div>
            </div>
            <div class="p-8 md:p-10">
              <div class="text-[11px] font-bold tracking-[0.22em] text-brand-700">BIODATA PIMPINAN</div>
              <h2 class="mt-2 font-display text-[24px] md:text-[30px] leading-tight font-black text-slate-900">{{ pimpinan.nama || '—' }}</h2>
              <p class="text-[13px] text-slate-500 mt-1">{{ pimpinan.jabatan || '' }}</p>
              <dl class="mt-6 grid sm:grid-cols-2 gap-x-6 gap-y-3 text-[13px]">
                <div><dt class="text-slate-400 text-[11px] uppercase tracking-widest font-semibold">NIP</dt><dd class="font-semibold text-slate-800">{{ pimpinan.nip || '—' }}</dd></div>
                <div><dt class="text-slate-400 text-[11px] uppercase tracking-widest font-semibold">Tempat, Tanggal Lahir</dt><dd class="font-semibold text-slate-800">{{ ttl || '—' }}</dd></div>
                <div><dt class="text-slate-400 text-[11px] uppercase tracking-widest font-semibold">Pangkat / Golongan</dt><dd class="font-semibold text-slate-800">{{ pangkat || '—' }}</dd></div>
                <div><dt class="text-slate-400 text-[11px] uppercase tracking-widest font-semibold">Periode</dt><dd class="font-semibold text-slate-800">{{ pimpinan.periode || '—' }}</dd></div>
              </dl>
              <div v-if="kontakAda" class="mt-6 pt-5 border-t border-slate-100 flex flex-wrap gap-x-6 gap-y-2 text-[12.5px] text-slate-600">
                <span v-if="pimpinan.kontak?.telepon">☎ {{ pimpinan.kontak.telepon }}</span>
                <span v-if="pimpinan.kontak?.email">✉ {{ pimpinan.kontak.email }}</span>
                <span v-if="pimpinan.kontak?.alamat">📍 {{ pimpinan.kontak.alamat }}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Sambutan -->
      <section v-if="pimpinan.sambutan?.length || pimpinan.sambutan_judul">
        <div class="bg-white rounded-[24px] border border-slate-200 p-6 sm:p-8 relative overflow-hidden">
          <svg class="absolute right-6 top-6 w-24 h-24 text-brand-100" viewBox="0 0 24 24" fill="currentColor"><path d="M10 7H6a3 3 0 0 0-3 3v7h7v-7H6.5A1.5 1.5 0 0 1 8 8.5V7h2zm11 0h-4a3 3 0 0 0-3 3v7h7v-7h-3.5A1.5 1.5 0 0 1 19 8.5V7h2z"/></svg>
          <div class="text-[11px] font-bold tracking-[0.22em] text-brand-700">SAMBUTAN PIMPINAN</div>
          <h2 class="mt-2 font-display text-[24px] md:text-[30px] font-black text-slate-900">{{ pimpinan.sambutan_judul || `Sambutan ${pimpinan.jabatan || 'Kepala Dinas'}` }}</h2>
          <div class="mt-4 space-y-3">
            <p v-for="(p, i) in pimpinan.sambutan" :key="i" class="font-merri italic text-[16px] leading-[1.6] text-slate-700">{{ p }}</p>
          </div>
          <div class="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-end justify-between gap-3">
            <div>
              <div class="font-display text-[17px] font-black text-slate-900">{{ pimpinan.nama }}</div>
              <div class="text-[12px] text-slate-500">{{ pimpinan.jabatan }}</div>
            </div>
            <div v-if="pimpinan.ttd_kota || pimpinan.ttd_tanggal" class="text-right text-[11.5px] text-slate-400">
              <div v-if="pimpinan.ttd_kota">{{ pimpinan.ttd_kota }},</div>
              <div>{{ pimpinan.ttd_tanggal }}</div>
            </div>
          </div>
        </div>
      </section>

      <!-- Visi & Misi singkat -->
      <section v-if="pimpinan.visi_singkat || pimpinan.misi_list?.length">
        <div class="grid lg:grid-cols-2 gap-6">
          <div v-if="pimpinan.visi_singkat" class="bg-white rounded-[24px] border border-slate-200 p-6 sm:p-8">
            <h3 class="text-[18px] font-bold text-[#0F172A] mb-3">Visi Pimpinan</h3>
            <div class="mt-2 w-[48px] h-1 rounded-full bg-[#2563EB] mb-4"></div>
            <div v-html="pimpinan.visi_singkat" class="prose prose-sm max-w-none text-slate-700"></div>
          </div>
          <div v-if="pimpinan.misi_list?.length" class="bg-white rounded-[24px] border border-slate-200 p-6 sm:p-8">
            <h3 class="text-[18px] font-bold text-[#0F172A] mb-3">Misi Pimpinan</h3>
            <div class="mt-2 w-[48px] h-1 rounded-full bg-[#2563EB] mb-4"></div>
            <ul class="space-y-3">
              <li v-for="(m, i) in pimpinan.misi_list" :key="i" class="flex gap-3">
                <span class="flex-shrink-0 flex items-center justify-center w-6 h-6 rounded-full bg-primary-600 text-white text-xs font-bold">{{ Number(i) + 1 }}</span>
                <span class="text-slate-700 text-[14px] leading-relaxed">{{ m }}</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <!-- Karier -->
      <section v-if="pimpinan.karier?.length">
        <div class="text-center mb-8">
          <div class="text-[11px] font-bold tracking-[0.22em] text-brand-700">JEJAK KARIER</div>
          <h2 class="mt-2 font-display text-[26px] md:text-[32px] font-black text-slate-900">Perjalanan Karier</h2>
        </div>
        <div class="relative pl-20">
          <div class="absolute left-7 top-2 bottom-2 w-0.5 bg-gradient-to-b from-[#2563EB] via-[#0F4C75] to-[#F59E0B]"></div>
          <div v-for="(k, i) in pimpinan.karier" :key="i" class="relative mb-8 last:mb-0">
            <div class="absolute -left-20 top-0 w-14 h-14 rounded-full bg-white border-4 border-blue-600 flex items-center justify-center text-[11px] font-bold text-blue-600 shadow">{{ (k.periode || '').slice(-2) || (Number(i) + 1) }}</div>
            <div class="bg-white rounded-[20px] border border-slate-200 p-5 sm:p-6">
              <div class="flex flex-wrap items-center gap-2 mb-2">
                <span class="inline-flex items-center gap-1.5 bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-[11px] font-bold">{{ k.periode }}</span>
                <span v-if="k.unit" class="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-[11px] font-medium">{{ k.unit }}</span>
              </div>
              <h3 class="text-base sm:text-lg font-semibold text-[#0F172A]">{{ k.jabatan }}</h3>
              <p v-if="k.deskripsi" class="text-slate-600 text-sm mt-2 leading-relaxed">{{ k.deskripsi }}</p>
            </div>
          </div>
        </div>
      </section>

      <!-- Pendidikan -->
      <section v-if="pimpinan.pendidikan?.length">
        <div class="bg-white rounded-[24px] border border-slate-200 p-6 sm:p-8">
          <h3 class="text-[18px] font-bold text-[#0F172A] mb-2">Riwayat Pendidikan</h3>
          <div class="mt-2 w-[48px] h-1 rounded-full bg-[#F59E0B] mb-4"></div>
          <div class="grid sm:grid-cols-2 gap-3">
            <div v-for="(e, i) in pimpinan.pendidikan" :key="i" class="flex gap-3 bg-slate-50 rounded-xl p-4">
              <span class="flex-shrink-0 flex items-center justify-center w-7 h-7 rounded-full bg-brand-700 text-white text-xs font-bold">{{ Number(i) + 1 }}</span>
              <div>
                <div class="text-[14px] font-semibold text-slate-900">{{ e.jenjang }} — {{ e.institusi }}</div>
                <div v-if="e.gelar || e.tahun" class="text-[12.5px] text-slate-600 mt-1">{{ [e.gelar, e.tahun].filter(Boolean).join(' • ') }}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Penghargaan -->
      <section v-if="pimpinan.penghargaan?.length">
        <div class="bg-white rounded-[24px] border border-slate-200 p-6 sm:p-8">
          <h3 class="text-[18px] font-bold text-[#0F172A] mb-2">Penghargaan</h3>
          <div class="mt-2 w-[48px] h-1 rounded-full bg-[#F59E0B] mb-4"></div>
          <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div v-for="(a, i) in pimpinan.penghargaan" :key="i" class="bg-slate-50 rounded-xl p-4 text-center">
              <div class="text-[15px] font-bold text-[#0F4C75]">{{ a.nama }}</div>
              <div v-if="a.tahun || a.pemberi" class="text-[11px] text-slate-500 mt-1">{{ [a.tahun, a.pemberi].filter(Boolean).join(' • ') }}</div>
            </div>
          </div>
        </div>
      </section>

      <!-- Program unggulan -->
      <section v-if="pimpinan.program?.length">
        <div class="bg-[#0F172A] rounded-[24px] p-8 text-white relative overflow-hidden">
          <div class="absolute top-0 right-0 w-[200px] h-[200px] bg-[#2563EB]/20 rounded-full blur-[30px]"></div>
          <div class="relative">
            <h3 class="font-bold text-[18px] mb-6">Program Unggulan</h3>
            <div class="space-y-4">
              <div v-for="(p, i) in pimpinan.program" :key="i" class="flex items-center justify-between p-3.5 rounded-[14px] bg-white/[0.06] border border-white/10">
                <div>
                  <div class="text-[13px] font-semibold">{{ p.nama }}</div>
                  <div v-if="p.capaian" class="text-[11px] text-white/60">{{ p.capaian }}</div>
                </div>
                <div v-if="p.target" class="text-[22px] font-extrabold text-[#F59E0B]">{{ p.target }}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- CTA -->
      <section>
        <div class="bg-gradient-to-br from-[#0F4C75] to-[#2563EB] rounded-[24px] p-8 sm:p-10 text-white text-center relative overflow-hidden">
          <div class="absolute inset-0 tenun-pattern opacity-20"></div>
          <div class="relative z-10">
            <h2 class="text-[24px] sm:text-[28px] font-extrabold tracking-tight mb-3">Jelajahi Profil Dinas</h2>
            <p class="text-white/80 text-[13.5px] max-w-[420px] mx-auto leading-[1.6] mb-6">Kenali struktur organisasi, sejarah, dan layanan Dinas Pendidikan dan Kebudayaan NTT.</p>
            <div class="flex flex-wrap items-center justify-center gap-3">
              <NuxtLink :to="localePath('/struktur-organisasi')" class="h-11 px-6 rounded-full bg-white text-[#0F4C75] font-bold text-[13px] shadow-lg hover:bg-slate-50 transition inline-flex items-center gap-2">Struktur Organisasi</NuxtLink>
              <NuxtLink :to="localePath('/sejarah')" class="h-10 px-5 rounded-full bg-[#0F4C75] text-white text-[13px] font-semibold hover:bg-[#0F4C75]/80 transition inline-flex items-center gap-2">Sejarah Dinas</NuxtLink>
            </div>
          </div>
        </div>
      </section>

      <div v-if="pending" class="text-center text-slate-500 py-8">{{ $t('common.loading') }}</div>
      <div v-else-if="!hasData" class="text-center text-slate-500 py-8">{{ $t('common.noData') }}</div>
    </div>
  </div>
</template>

<script setup lang="ts">
const localePath = useLocalePath()

useSeoMeta({ title: 'Profil Pimpinan' })

const { data: settingsData, pending } = await useFetch<any>('/api/settings')

function parseJson<T = any>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback
  try {
    const parsed = JSON.parse(raw)
    return parsed ?? fallback
  } catch {
    return fallback
  }
}

const emptyPimpinan = () => ({
  nama: '', jabatan: '', nip: '', foto_url: '', tempat_lahir: '', tanggal_lahir: '',
  pangkat: '', golongan: '', periode: '', status: '', badge: '',
  sambutan_judul: '', sambutan: [] as string[], ttd_kota: '', ttd_tanggal: '',
  visi_singkat: '', misi_list: [] as string[],
  karier: [] as any[], pendidikan: [] as any[], penghargaan: [] as any[], program: [] as any[],
  kontak: { telepon: '', email: '', alamat: '' } as any,
})

const pimpinan = computed<any>(() => {
  const p = parseJson<any>(settingsData.value?.pimpinan_json, null)
  if (p && (p.nama || p.jabatan)) return { ...emptyPimpinan(), ...p }
  // Fallback: Kepala Dinas dari struktur + sambutan beranda
  const struktur = parseJson<any[]>(settingsData.value?.struktur_json, [])
  const kadis = (Array.isArray(struktur) ? struktur : []).find((x: any) => /kepala dinas/i.test(x?.jabatan || '')) || {}
  const sambutan = parseJson<any>(settingsData.value?.home_sambutan_json, {})
  const paragraf = Array.isArray(sambutan?.paragraf)
    ? sambutan.paragraf
    : [sambutan?.paragraf_1, sambutan?.paragraf_2, sambutan?.paragraf_3].filter(Boolean)
  return {
    ...emptyPimpinan(),
    nama: kadis.nama || sambutan?.nama || '',
    jabatan: kadis.jabatan || sambutan?.jabatan || 'Kepala Dinas',
    nip: kadis.nip || '',
    foto_url: sambutan?.foto_url || kadis.foto_url || '',
    periode: kadis.periode || '',
    status: kadis.status || '',
    badge: sambutan?.badge || '',
    sambutan_judul: sambutan?.judul || '',
    sambutan: paragraf,
    ttd_kota: sambutan?.ttd_kota || '',
    ttd_tanggal: sambutan?.ttd_tanggal || '',
  }
})

const photo = computed(() => {
  const raw = pimpinan.value.foto_url || ''
  if (!raw) return ''
  if (/^\d+$/.test(raw)) return `/api/media/${raw}`
  return raw
})

const initials = computed(() =>
  (String(pimpinan.value.nama || 'D')).split(/\s+/).map((w: string) => w.charAt(0)).slice(0, 2).join('').toUpperCase()
)
const ttl = computed(() => [pimpinan.value.tempat_lahir, pimpinan.value.tanggal_lahir].filter(Boolean).join(', '))
const pangkat = computed(() => [pimpinan.value.pangkat, pimpinan.value.golongan].filter(Boolean).join(' / '))
const kontakAda = computed(() => !!(pimpinan.value.kontak?.telepon || pimpinan.value.kontak?.email || pimpinan.value.kontak?.alamat))
const hasData = computed(() => !!(pimpinan.value.nama || pimpinan.value.jabatan || pimpinan.value.sambutan?.length))
</script>
