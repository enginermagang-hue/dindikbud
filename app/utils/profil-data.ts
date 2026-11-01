export type FungsiItem = { judul: string; deskripsi: string }
export type SeksiItem = { nama: string; deskripsi: string }
export type PilarItem = { judul: string; deskripsi: string; icon: string }
export type DasarHukumItem = {
  nama: string
  tahun: string
  deskripsi: string
  jenis: string
  file_url: string
  file_name: string
  ukuran: string
}

export type BidangItem = {
  nama: string
  staf: number
  peg: string
  email: string
  kontak: string
  tugas: string
  deskripsi: string
  fungsi: string[]
  seksi: SeksiItem[]
  program: string[]
}

export function parseJsonArray<T = any>(raw: string | null | undefined): T[] {
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function splitLines(raw: unknown): string[] {
  if (Array.isArray(raw)) return raw.map((item) => String(item).trim()).filter(Boolean)
  if (typeof raw !== 'string') return []
  return raw
    .split(/\r?\n|,/)
    .map((item) => item.trim())
    .filter(Boolean)
}

export function normalizeFungsi(raw: string | null | undefined): FungsiItem[] {
  return parseJsonArray<any>(raw)
    .map((item) => {
      if (typeof item === 'string') return { judul: item, deskripsi: '' }
      return {
        judul: item?.judul ?? item?.nama ?? '',
        deskripsi: item?.deskripsi ?? '',
      }
    })
    .filter((item) => item.judul || item.deskripsi)
}

export function normalizeSeksi(raw: unknown): SeksiItem[] {
  const list = Array.isArray(raw) ? raw : parseJsonArray<any>(String(raw ?? ''))
  return list
    .map((item) => {
      if (typeof item === 'string') return { nama: item, deskripsi: '' }
      return {
        nama: item?.nama ?? item?.judul ?? '',
        deskripsi: item?.deskripsi ?? '',
      }
    })
    .filter((item) => item.nama)
}

export function normalizeBidang(item: any): BidangItem {
  return {
    nama: item?.nama ?? '',
    staf: Number(item?.staf) || 0,
    peg: item?.peg ?? '',
    email: item?.email ?? '',
    kontak: item?.kontak ?? item?.email ?? '',
    tugas: item?.tugas ?? item?.deskripsi ?? '',
    deskripsi: item?.deskripsi ?? '',
    fungsi: splitLines(item?.fungsi),
    seksi: normalizeSeksi(item?.seksi),
    program: Array.isArray(item?.program) ? item.program : splitLines(item?.program),
  }
}

export const TUPOKSI_DEFAULTS = {
  meta: {
    nomor: '60/2022',
    mulai: '12 Agustus 2022',
    fungsiCatatan: 'Pergub No 60/2022 Pasal 4',
  },
  tugasPokok:
    'Membantu Gubernur melaksanakan urusan pemerintahan di bidang pendidikan dan kebudayaan yang menjadi kewenangan Provinsi serta tugas pembantuan yang ditugaskan kepada Daerah',
  fungsi: [
    {
      judul: 'Perumusan Kebijakan Teknis',
      deskripsi: 'Perumusan kebijakan teknis bidang PAUD, Dikdas, Dikmen, Kebudayaan dan GTK sesuai RPJMD NTT.',
    },
    {
      judul: 'Pelaksanaan & Koordinasi',
      deskripsi: 'Pelaksanaan kebijakan, koordinasi, pembinaan 5.842 sekolah & 22 kab/kota se-NTT.',
    },
    {
      judul: 'Pengelolaan Kewenangan Provinsi',
      deskripsi: 'Pengelolaan SMA (80), SMK (120), SLB dan kebudayaan provinsi termasuk museum & taman budaya.',
    },
    {
      judul: 'Bimbingan Teknis & Fasilitasi',
      deskripsi: 'Pemberian bimbingan teknis, supervisi, fasilitasi sarana, kurikulum, dan peningkatan mutu.',
    },
    {
      judul: 'Pemantauan & Evaluasi',
      deskripsi: 'Pemantauan, evaluasi, pelaporan pendidikan & kebudayaan, Dapodik, asesmen dan rapor pendidikan.',
    },
    {
      judul: 'Administrasi & Tugas Lain',
      deskripsi: 'Pelaksanaan administrasi dinas dan fungsi lain yang diberikan Gubernur sesuai peraturan.',
    },
  ] as FungsiItem[],
  dasarHukum: [
    {
      nama: 'UU No 23/2014',
      tahun: '2014',
      deskripsi: 'Pemerintahan Daerah - Kewenangan provinsi di bidang pendidikan menengah & kebudayaan',
      jenis: 'Undang-Undang',
      file_url: '',
      file_name: '',
      ukuran: '2.4 MB',
    },
    {
      nama: 'UU No 20/2003',
      tahun: '2003',
      deskripsi: 'Sistem Pendidikan Nasional - Standar pengelolaan pendidikan nasional',
      jenis: 'Undang-Undang',
      file_url: '',
      file_name: '',
      ukuran: '2.4 MB',
    },
    {
      nama: 'PP No 18/2016',
      tahun: '2016',
      deskripsi: 'Perangkat Daerah - Pembentukan dan susunan perangkat daerah',
      jenis: 'Peraturan Pemerintah',
      file_url: '',
      file_name: '',
      ukuran: '2.4 MB',
    },
    {
      nama: 'Pergub NTT No 60/2022',
      tahun: '2022',
      deskripsi: 'SOTK Disdikbud NTT - Tugas, fungsi, rincian tupoksi dan tata kerja',
      jenis: 'Peraturan Gubernur',
      file_url: '',
      file_name: '',
      ukuran: '2.4 MB',
    },
    {
      nama: 'Permendikbud No 3/2024',
      tahun: '2024',
      deskripsi: 'Standar Pengelolaan Pendidikan - SPM, kurikulum, sarana prasarana',
      jenis: 'Permendikbudristek',
      file_url: '',
      file_name: '',
      ukuran: '2.4 MB',
    },
  ] as DasarHukumItem[],
  pilar: [
    {
      judul: 'Pendidikan',
      deskripsi: 'PAUD s.d. Dikmen 200 Sekolah',
      icon: 'pendidikan',
    },
    {
      judul: 'Kebudayaan',
      deskripsi: '1.342 Cagar Budaya & WBTB',
      icon: 'kebudayaan',
    },
    {
      judul: 'Tata Kelola',
      deskripsi: '5.842 Sekolah 68K GTK',
      icon: 'tata-kelola',
    },
  ] as PilarItem[],
  wewenangProvinsi: [
    'Pengelolaan SMA, SMK, SLB Negeri/Swasta (200 sekolah)',
    'Kebudayaan provinsi: cagar budaya, museum, WBTB',
    'Kurikulum muatan lokal provinsi (Tenun Ikat, Bahasa Daerah)',
    'Pengelolaan GTK SMA/SMK/SLB 68.432 orang',
    'Penetapan kalender pendidikan & SPM pendidikan menengah',
    'BOSDA dan bantuan sarana prasarana SMA/SMK',
  ],
  wewenangBukan: [
    'SD & SMP - Kewenangan Kabupaten/Kota (5.642 sekolah)',
    'Perguruan Tinggi - Kewenangan Pemerintah Pusat',
    'PAUD Dikdas formal - Koordinasi saja, kelola kab/kota',
    'Perizinan pendidikan dasar - Diterbitkan Bupati/Walikota',
    'Kurikulum nasional - Ditetapkan Kemendikbudristek',
  ],
  wewenangCatatan:
    'Disdikbud Provinsi tetap melakukan koordinasi, supervisi, dan sinkronisasi data untuk jenjang SD/SMP dalam kerangka SPM.',
  uptd: ['Museum NTT', 'Taman Budaya', 'BPMP', 'Balai Bahasa'],
  cta: {
    judul: 'Download Dokumen Resmi Tupoksi',
    deskripsi:
      'Dokumen resmi Peraturan Gubernur dan Bagan Struktur Organisasi dan Tata Kerja Disdikbud NTT dalam format PDF.',
    badge: 'PDF Resmi • 12 halaman',
    update: 'Update Agustus 2022',
    primaryLabel: 'Pergub 60/2022',
    primaryUrl: '',
    secondaryLabel: 'Bagan SOTK',
    secondaryUrl: '',
  },
}

export function cloneTupoksiDefaults() {
  return JSON.parse(JSON.stringify(TUPOKSI_DEFAULTS)) as typeof TUPOKSI_DEFAULTS
}
