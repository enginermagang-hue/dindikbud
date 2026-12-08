<template>
  <div>
    <!-- HERO -->
    <section class="relative overflow-hidden bg-gradient-to-br from-[#0F4C75] via-[#144d7a] to-[#1E3A8A]">
      <div class="absolute inset-0 tenun-pattern"></div>
      <div class="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,rgba(37,99,235,0.35),transparent_60%)]"></div>
      <div class="absolute -right-24 -bottom-24 w-[520px] h-[520px] rounded-full bg-white/[0.06]"></div>
      <div class="absolute -left-20 -top-12 w-72 h-72 rounded-full border border-white/10"></div>

      <div class="relative max-w-[1160px] mx-auto px-4 md:px-6 py-12 md:py-16 grid lg:grid-cols-[1.2fr_0.8fr] gap-8 items-center">
        <div>
          <div class="flex items-center gap-2 text-[12px] font-medium text-blue-200/90">
            <NuxtLink :to="localePath('/')" class="hover:text-white">Beranda</NuxtLink>
            <span class="opacity-50">/</span>
            <span class="text-white">PPID</span>
            <span class="ml-1 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-300/40 text-[10px] font-bold tracking-widest uppercase text-emerald-100">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              Keterbukaan Informasi
            </span>
          </div>
          <h1 class="mt-4 font-display font-black text-white text-[30px] md:text-[42px] leading-[1.05] tracking-tight max-w-[640px]">
            Layanan Informasi Publik
          </h1>
          <p class="mt-1 text-[16px] md:text-[20px] font-semibold text-accent">Dinas Pendidikan dan Kebudayaan NTT</p>
          <p class="mt-4 max-w-[560px] text-[13.5px] md:text-[14.5px] leading-6 text-blue-100/90 font-medium">
            Pejabat Pengelola Informasi dan Dokumentasi (PPID) melayani permohonan informasi publik secara mudah, cepat, transparan, dan akuntabel.
          </p>
          <div class="mt-6 flex flex-wrap items-center gap-3">
            <button type="button" @click="permohonanModal?.open('permohonan')" class="h-11 px-6 rounded-full bg-accent text-white text-[13.5px] font-bold shadow-lg hover:brightness-110 transition">
              Ajukan Permohonan
            </button>
            <button type="button" @click="cekOpen = !cekOpen" class="h-11 px-6 rounded-full border border-white/40 text-white text-[13.5px] font-semibold hover:bg-white/10 transition">
              Cek Status Tiket
            </button>
          </div>

          <div v-if="cekOpen" class="mt-4 flex gap-2 max-w-[440px]">
            <input v-model="cekTicket" type="text" placeholder="Masukkan nomor tiket (PPID-...)" class="flex-1 h-10 px-3 rounded-xl bg-white/95 text-[13px] text-slate-800 focus:outline-none" @keyup.enter="cekStatus" />
            <button type="button" class="h-10 px-4 rounded-xl bg-brand-700 text-white text-[13px] font-semibold hover:bg-brand-800" @click="cekStatus">Cek</button>
          </div>
          <div v-if="cekResult" class="mt-3 max-w-[440px] rounded-xl bg-white/95 text-slate-800 p-3 text-[12.5px]">
            <div class="font-semibold">{{ cekResult.ticketNo }} · <span class="capitalize">{{ cekResult.status }}</span></div>
            <div class="text-slate-500 mt-0.5">{{ cekResult.note || 'Permohonan sedang diproses.' }}</div>
          </div>
          <p v-if="cekError" class="mt-2 text-[12.5px] text-rose-200">{{ cekError }}</p>
        </div>

        <div class="hidden lg:flex justify-center">
          <div class="w-64 h-64 rounded-3xl bg-white/10 border border-white/20 backdrop-blur flex items-center justify-center">
            <svg class="w-28 h-28 text-white/80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/></svg>
          </div>
        </div>
      </div>
    </section>

    <!-- TENTANG -->
    <section class="max-w-[1160px] mx-auto px-4 md:px-6 py-12 md:py-16 grid lg:grid-cols-2 gap-10 items-center">
      <div>
        <span class="text-[11px] font-bold tracking-[0.2em] uppercase text-brand-700">Tentang PPID</span>
        <h2 class="mt-2 font-display text-[24px] md:text-[30px] font-black text-slate-900 leading-tight">Pejabat Pengelola Informasi dan Dokumentasi</h2>
        <p class="mt-4 text-[14px] leading-relaxed text-slate-600 whitespace-pre-wrap">{{ tentangText }}</p>
      </div>
      <div class="space-y-3">
        <div v-for="(k, i) in kelebihan" :key="i" class="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4">
          <span class="w-8 h-8 shrink-0 rounded-full bg-brand-50 text-brand-700 grid place-items-center">
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 6 9 17l-5-5"/></svg>
          </span>
          <p class="text-[13px] leading-relaxed text-slate-700">{{ k }}</p>
        </div>
      </div>
    </section>

    <!-- LAYANAN -->
    <section class="bg-[#F8FAFC] border-y border-slate-200">
      <div class="max-w-[1160px] mx-auto px-4 md:px-6 py-12 md:py-16">
        <div class="text-center max-w-[620px] mx-auto">
          <h2 class="font-display text-[24px] md:text-[30px] font-black text-slate-900">Layanan Kami</h2>
          <p class="mt-2 text-[14px] text-slate-600">Pilih layanan sesuai kebutuhan Anda.</p>
        </div>
        <div class="mt-8 grid md:grid-cols-3 gap-5">
          <div v-for="(s, i) in layananCards" :key="i" class="group rounded-3xl border border-slate-200 bg-white p-6 hover:shadow-xl hover:-translate-y-1 transition">
            <div class="w-12 h-12 rounded-2xl bg-brand-700/10 text-brand-700 grid place-items-center text-[18px] font-black">{{ i + 1 }}</div>
            <h3 class="mt-4 text-[16px] font-bold text-slate-900">{{ s.title }}</h3>
            <p class="mt-2 text-[13px] leading-relaxed text-slate-600">{{ s.desc }}</p>
            <button type="button" @click="permohonanModal?.open(s.jenis)" class="mt-4 inline-flex items-center gap-1.5 text-[13px] font-bold text-brand-700 hover:gap-2.5 transition-all">
              Ajukan Layanan
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- DIP -->
    <section id="dip" class="max-w-[1160px] mx-auto px-4 md:px-6 py-12 md:py-16">
      <div class="max-w-[720px]">
        <h2 class="font-display text-[24px] md:text-[30px] font-black text-slate-900">Daftar Informasi Publik</h2>
        <p class="mt-3 text-[14px] leading-relaxed text-slate-600">
          Sebagaimana diamanatkan Undang-Undang Nomor 14 Tahun 2008, badan publik wajib menyediakan Daftar Informasi Publik (DIP).
          Melalui PPID, masyarakat dapat mengakses informasi publik secara mudah dan terstruktur.
        </p>
      </div>
      <div class="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <NuxtLink v-for="k in kategoriList" :key="k.slug" :to="localePath({ name: 'ppid-informasi-kategori', params: { kategori: k.slug } })"
          class="group rounded-2xl border border-slate-200 bg-white p-5 hover:border-brand-300 hover:shadow-lg transition flex flex-col">
          <div class="w-10 h-10 rounded-xl bg-slate-100 text-brand-700 grid place-items-center">
            <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
          </div>
          <h3 class="mt-3 text-[14.5px] font-bold text-slate-900">{{ k.label }}</h3>
          <p class="mt-1 text-[12px] text-slate-500 flex-1">{{ k.desc }}</p>
          <span class="mt-3 inline-flex items-center gap-1 text-[12.5px] font-bold text-brand-700 group-hover:gap-2 transition-all">
            Lihat Daftar
            <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
          </span>
        </NuxtLink>
      </div>
    </section>

    <!-- STATISTIK -->
    <section class="bg-[#0F172A] text-white">
      <div class="max-w-[1160px] mx-auto px-4 md:px-6 py-12 md:py-16">
        <div class="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 class="font-display text-[24px] md:text-[30px] font-black">Statistik Layanan</h2>
            <p class="mt-2 text-[13.5px] text-slate-300">Ringkasan permohonan informasi publik.</p>
          </div>
          <select v-model="statTahun" class="h-9 px-3 rounded-xl bg-white/10 border border-white/20 text-[13px] text-white" @change="loadStat">
            <option v-for="y in statYears" :key="y" :value="y" class="text-slate-900">{{ y }}</option>
          </select>
        </div>

        <div class="mt-8 grid sm:grid-cols-3 gap-4">
          <div class="rounded-2xl bg-white/5 border border-white/10 p-5">
            <div class="text-[11px] uppercase tracking-widest text-slate-400">Total Permohonan {{ statTahun }}</div>
            <div class="text-[34px] font-black mt-1">{{ stat.total }}</div>
          </div>
          <div class="rounded-2xl bg-white/5 border border-white/10 p-5">
            <div class="text-[11px] uppercase tracking-widest text-slate-400">Rata-rata Waktu Selesai</div>
            <div class="text-[26px] font-black mt-1">{{ stat.avgDays }} hari {{ stat.avgHours }} jam</div>
          </div>
          <div class="rounded-2xl bg-white/5 border border-white/10 p-5">
            <div class="text-[11px] uppercase tracking-widest text-slate-400">Selesai / Diproses</div>
            <div class="text-[26px] font-black mt-1">{{ stat.byStatus?.selesai || 0 }} / {{ stat.byStatus?.diproses || 0 }}</div>
          </div>
        </div>

        <div class="mt-6 rounded-2xl bg-white/5 border border-white/10 p-5">
          <div class="text-[12.5px] font-semibold text-slate-300 mb-4">Tren Permohonan per Bulan</div>
          <div class="flex items-end gap-1.5 h-40">
            <div v-for="m in stat.monthly" :key="m.bulan" class="flex-1 flex flex-col items-center gap-1">
              <div class="w-full bg-accent/80 rounded-t transition-all" :style="{ height: barHeight(m.count) }" :title="`${m.bulan}: ${m.count}`"></div>
              <span class="text-[9px] text-slate-400">{{ m.bulan }}</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- KONTAK + FAQ -->
    <section class="max-w-[1160px] mx-auto px-4 md:px-6 py-12 md:py-16 grid lg:grid-cols-[0.9fr_1.1fr] gap-10">
      <div>
        <h2 class="font-display text-[24px] md:text-[30px] font-black text-slate-900">Kontak Kami</h2>
        <ul class="mt-5 space-y-4 text-[13.5px] text-slate-700">
          <li class="flex gap-3">
            <span class="w-8 h-8 shrink-0 rounded-full bg-brand-50 text-brand-700 grid place-items-center"><svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 6-9 12-9 12S3 16 3 10a9 9 0 0 1 18 0Z"/><circle cx="12" cy="10" r="3"/></svg></span>
            <span>{{ kontak.alamat || 'Jl. Polisi Militer No.2 Oebobo, Kupang 85111' }}</span>
          </li>
          <li class="flex gap-3">
            <span class="w-8 h-8 shrink-0 rounded-full bg-brand-50 text-brand-700 grid place-items-center"><svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></svg></span>
            <span>{{ kontak.email || 'disdikbud@nttprov.go.id' }}</span>
          </li>
          <li class="flex gap-3">
            <span class="w-8 h-8 shrink-0 rounded-full bg-brand-50 text-brand-700 grid place-items-center"><svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2 4.2 2 2 0 0 1 4 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.8 2Z"/></svg></span>
            <span>{{ kontak.telepon || '—' }}</span>
          </li>
          <li class="flex gap-3">
            <span class="w-8 h-8 shrink-0 rounded-full bg-brand-50 text-brand-700 grid place-items-center"><svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg></span>
            <span>{{ kontak.jamLayanan || 'Senin-Jumat: 08.00 - 15.00 WITA' }}</span>
          </li>
        </ul>
        <div class="mt-6 rounded-2xl bg-brand-700 text-white p-5">
          <h3 class="text-[14px] font-bold">Butuh informasi cepat?</h3>
          <p class="mt-1.5 text-[12.5px] text-white/80">Ajukan permohonan dan pantau status lewat nomor tiket.</p>
          <button type="button" class="mt-3 h-9 px-4 rounded-full bg-accent text-white text-[12.5px] font-bold" @click="permohonanModal?.open('permohonan')">Ajukan Sekarang</button>
        </div>
      </div>

      <div>
        <h2 class="font-display text-[24px] md:text-[30px] font-black text-slate-900">Pertanyaan Umum</h2>
        <div class="mt-5 space-y-3">
          <div v-for="(row, idx) in faqItems" :key="row.id" class="border border-slate-200 rounded-xl overflow-hidden bg-white">
            <button class="w-full text-left px-5 py-4 font-semibold text-[13.5px] flex justify-between items-center gap-4 hover:bg-slate-50 transition-colors" @click="openFaq = openFaq === idx ? -1 : idx">
              <span>{{ row.question }}</span>
              <svg class="w-4 h-4 shrink-0 transition-transform" :class="openFaq === idx ? 'rotate-180' : ''" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" /></svg>
            </button>
            <div v-show="openFaq === idx" class="px-5 pb-4 text-[13px] text-slate-600 whitespace-pre-wrap">{{ row.answer }}</div>
          </div>
          <p v-if="!faqItems.length" class="text-[13px] text-slate-500">Belum ada FAQ.</p>
        </div>
      </div>
    </section>

    <PpidPermohonanModal ref="permohonanModal" @submitted="onSubmitted" />
  </div>
</template>

<script setup lang="ts">
const localePath = useLocalePath()

const kategoriList = [
  { slug: 'berkala', label: 'Informasi Berkala', desc: 'Informasi yang wajib disediakan dan diumumkan secara rutin.' },
  { slug: 'serta-merta', label: 'Informasi Serta Merta', desc: 'Informasi yang wajib diumumkan secara cepat dan tepat waktu.' },
  { slug: 'setiap-saat', label: 'Informasi Setiap Saat', desc: 'Informasi yang tersedia setiap saat dan dapat diminta publik.' },
  { slug: 'pengadaan', label: 'Pengadaan Barang dan Jasa', desc: 'Informasi pengadaan barang/jasa pemerintah.' },
]

const kelebihan = [
  'Pelayanan permohonan informasi dan data secara cepat dan terorganisir.',
  'Komunikasi langsung dengan petugas PPID melalui layanan resmi.',
  'Informasi terstruktur per kategori sehingga mudah ditelusuri.',
]

const layananCards = [
  { jenis: 'permohonan', title: 'Permohonan Informasi Publik', desc: 'Permohonan informasi publik atau konsultasi terkait layanan dinas.' },
  { jenis: 'pengaduan', title: 'Pelaporan / Pengaduan', desc: 'Penyampaian laporan atau pengaduan untuk ditindaklanjuti.' },
  { jenis: 'bantuan', title: 'Informasi Bantuan Pendidikan', desc: 'Informasi terkait program dan bantuan pendidikan.' },
]

const permohonanModal = ref<any>(null)

const { data: profilData } = await useFetch<Record<string, any>>('/api/profil')
const tentangText = computed(() => profilData.value?.ppid_tentang || 'PPID Disdikbud NTT bertugas menyediakan, menyimpan, mendokumentasikan, dan melayani permohonan informasi publik sesuai Undang-Undang Nomor 14 Tahun 2008 tentang Keterbukaan Informasi Publik.')
const kontak = computed(() => {
  const raw = profilData.value?.ppid_kontak
  if (!raw) return {}
  if (typeof raw === 'object') return raw
  try { return JSON.parse(raw) } catch { return {} }
})

const { data: faqData } = await useFetch<any[]>('/api/faq')
const faqItems = computed(() => {
  const all = faqData.value || []
  const ppid = all.filter((f: any) => String(f.category || '').toLowerCase().includes('ppid'))
  return ppid.length ? ppid : all.slice(0, 6)
})
const openFaq = ref(0)

const stat = ref<any>({ total: 0, avgDays: 0, avgHours: 0, byStatus: {}, monthly: [], years: [] })
const statTahun = ref(new Date().getFullYear())
const statYears = ref<number[]>([new Date().getFullYear()])
async function loadStat() {
  const res: any = await $fetch('/api/ppid/statistik', { query: { tahun: statTahun.value } })
  stat.value = res
  if (res.years?.length) statYears.value = res.years
}
await loadStat()

function barHeight(count: number) {
  const max = Math.max(1, ...(stat.value.monthly || []).map((m: any) => m.count))
  return `${Math.max(4, (count / max) * 140)}px`
}

const cekOpen = ref(false)
const cekTicket = ref('')
const cekResult = ref<any>(null)
const cekError = ref('')
async function cekStatus() {
  cekError.value = ''
  cekResult.value = null
  if (!cekTicket.value.trim()) { cekError.value = 'Masukkan nomor tiket'; return }
  try {
    cekResult.value = await $fetch('/api/ppid/permohonan/cek', { query: { ticket: cekTicket.value.trim() } })
  } catch (e: any) {
    cekError.value = e?.data?.statusMessage || 'Tiket tidak ditemukan'
  }
}

function onSubmitted(ticketNo: string) {
  cekTicket.value = ticketNo
  cekOpen.value = true
  cekStatus()
}

useSeoMeta({
  title: 'PPID - Disdikbud NTT',
  description: 'Layanan Informasi Publik PPID Dinas Pendidikan dan Kebudayaan Provinsi Nusa Tenggara Timur.',
})
</script>
