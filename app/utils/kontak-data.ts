export type JamOperasionalRow = { hari: string; aktif: boolean; mulai: string; selesai: string }

export type KontakBidangItem = {
  slug: string
  nama: string
  kabid: string
  email: string
  telepon: string
  whatsapp: string
  jam_tempu: string
}

export type KontakFaqItem = { pertanyaan: string; jawaban: string }

export type CabangDinasItem = {
  wilayah: string
  nama: string
  kabupaten: string
  koordinator: string
  alamat: string
  telepon: string
  email: string
  sekolah: number
}

export const KONTAK_FALLBACK = {
  alamat: 'Jl. Polisi Militer No.2, Oebobo, Kec. Oebobo, Kota Kupang, NTT 85111',
  alamatSingkat: 'Jl. Polisi Militer No.2 Oebobo, Kupang 85111',
  telepon: '(0380) 821234',
  teleponKantor: '(0380) 821234 / 821235',
  fax: '(0380) 821236',
  whatsapp: '0821-xxxx-xxxx',
  whatsappLabel: '0821-xxxx-xxxx (Humas Umum)',
  email: 'disdikbud@nttprov.go.id',
  koordinat: { lat: '-10.1772', lng: '123.6073' },
}

export const KONTAK_KATEGORI_FORM = [
  'Pertanyaan Umum',
  'Kritik & Saran',
  'Kerjasama & Kemitraan',
  'Media & Publikasi',
  'Pengaduan Umum',
  'Lainnya',
]

export const KONTAK_BIDANG_DEFAULTS: KontakBidangItem[] = [
  { slug: 'sekretariat', nama: 'Sekretariat', kabid: 'Drs. Markus B. Legu, M.Si', email: 'sekretariat@disdikbud.nttprov.go.id', telepon: '(0380) 821234 ext 101', whatsapp: '0821-1111-0001', jam_tempu: 'Senin-Kamis 08.00-14.00' },
  { slug: 'paud', nama: 'PAUD & PNF', kabid: 'Dra. Maria F. Laka, M.Pd', email: 'paudpnf@disdikbud.nttprov.go.id', telepon: '(0380) 821234 ext 102', whatsapp: '0821-1111-0002', jam_tempu: 'Senin-Kamis 08.00-14.00' },
  { slug: 'sd', nama: 'Bidang SD', kabid: 'Yohanes A. Tallo, S.Pd, M.Pd', email: 'bidang.sd@disdikbud.nttprov.go.id', telepon: '(0380) 821234 ext 103', whatsapp: '0821-1111-0003', jam_tempu: 'Senin-Kamis 08.00-14.00' },
  { slug: 'smp', nama: 'Bidang SMP', kabid: 'Dr. Agustinus P. Manu, M.Pd', email: 'bidang.smp@disdikbud.nttprov.go.id', telepon: '(0380) 821234 ext 104', whatsapp: '0821-1111-0004', jam_tempu: 'Senin-Kamis 08.00-14.00' },
  { slug: 'sma', nama: 'Bidang SMA', kabid: 'Drs. Paulus S. Koro, M.Si', email: 'bidang.sma@disdikbud.nttprov.go.id', telepon: '(0380) 821234 ext 105', whatsapp: '0821-1111-0005', jam_tempu: 'Senin-Kamis 08.00-14.00' },
  { slug: 'smk', nama: 'Bidang SMK', kabid: 'Ir. Yosef N. B. Baun, MT', email: 'bidang.smk@disdikbud.nttprov.go.id', telepon: '(0380) 821234 ext 106', whatsapp: '0821-1111-0006', jam_tempu: 'Senin-Kamis 08.00-14.00' },
  { slug: 'budaya', nama: 'Bidang Kebudayaan', kabid: 'Dra. Sofia R. Bessie, M.Hum', email: 'kebudayaan@disdikbud.nttprov.go.id', telepon: '(0380) 821234 ext 107', whatsapp: '0821-1111-0007', jam_tempu: 'Senin-Kamis 08.00-14.00' },
  { slug: 'gtk', nama: 'Bidang GTK', kabid: 'Drs. Emanuel B. Kale, M.Pd', email: 'gtk@disdikbud.nttprov.go.id', telepon: '(0380) 821234 ext 108', whatsapp: '0821-1111-0008', jam_tempu: 'Senin-Kamis 08.00-14.00' },
]

export const JAM_OPERASIONAL_DEFAULTS: JamOperasionalRow[] = [
  { hari: 'Senin', aktif: true, mulai: '07:30', selesai: '15:30' },
  { hari: 'Selasa', aktif: true, mulai: '07:30', selesai: '15:30' },
  { hari: 'Rabu', aktif: true, mulai: '07:30', selesai: '15:30' },
  { hari: 'Kamis', aktif: true, mulai: '07:30', selesai: '15:30' },
  { hari: 'Jumat', aktif: true, mulai: '07:30', selesai: '11:00' },
  { hari: 'Sabtu', aktif: false, mulai: '', selesai: '' },
  { hari: 'Minggu', aktif: false, mulai: '', selesai: '' },
]

export const CABANG_DINAS_DEFAULTS: CabangDinasItem[] = [
  { wilayah: 'Wilayah I', nama: 'Kantor Cabang Dinas Wilayah I Kupang', kabupaten: 'Kupang Kota', koordinator: '', alamat: 'Jl. El Tari No.12 Kupang', telepon: '(0380) 822001', email: 'kcd1@disdikbud.nttprov.go.id', sekolah: 0 },
  { wilayah: 'Wilayah II', nama: 'Kantor Cabang Dinas Wilayah II Kupang', kabupaten: 'Kab. Kupang - TTS', koordinator: '', alamat: 'Jl. Timor Raya No.45 Oelamasi', telepon: '(0380) 822002', email: 'kcd2@disdikbud.nttprov.go.id', sekolah: 0 },
  { wilayah: 'Wilayah III', nama: 'Kantor Cabang Dinas Wilayah III Atambua', kabupaten: 'TTU - Belu - Malaka', koordinator: '', alamat: 'Jl. A. Yani No.8 Kefamenanu', telepon: '(0380) 822003', email: 'kcd3@disdikbud.nttprov.go.id', sekolah: 0 },
  { wilayah: 'Wilayah IV', nama: 'Kantor Cabang Dinas Wilayah IV Kalabahi', kabupaten: 'Alor - Lembata', koordinator: '', alamat: 'Jl. Diponegoro No.23 Kalabahi', telepon: '(0380) 822004', email: 'kcd4@disdikbud.nttprov.go.id', sekolah: 0 },
  { wilayah: 'Wilayah V', nama: 'Kantor Cabang Dinas Wilayah V Maumere', kabupaten: 'Flores Timur - Sikka', koordinator: '', alamat: 'Jl. Flores No.17 Maumere', telepon: '(0380) 822005', email: 'kcd5@disdikbud.nttprov.go.id', sekolah: 0 },
  { wilayah: 'Wilayah VI', nama: 'Kantor Cabang Dinas Wilayah VI Ende', kabupaten: 'Ende - Ngada - Nagekeo', koordinator: '', alamat: 'Jl. Soekarno No.31 Ende', telepon: '(0380) 822006', email: 'kcd6@disdikbud.nttprov.go.id', sekolah: 0 },
  { wilayah: 'Wilayah VII', nama: 'Kantor Cabang Dinas Wilayah VII Labuan Bajo', kabupaten: 'Manggarai - Manggarai Barat', koordinator: '', alamat: 'Jl. Motang Rua No.5 Labuan Bajo', telepon: '(0380) 822007', email: 'kcd7@disdikbud.nttprov.go.id', sekolah: 0 },
  { wilayah: 'Wilayah VIII', nama: 'Kantor Cabang Dinas Wilayah VIII Waingapu', kabupaten: 'Sumba Timur - Barat - Tengah', koordinator: '', alamat: 'Jl. Umbu Ndolu No.9 Waingapu', telepon: '(0380) 822008', email: 'kcd8@disdikbud.nttprov.go.id', sekolah: 0 },
]

export const KONTAK_FAQ_DEFAULTS: KontakFaqItem[] = [
  {
    pertanyaan: 'Bagaimana cara menghubungi Humas Disdikbud NTT?',
    jawaban: 'Hubungi via form Kirim Pesan di halaman ini, email disdikbud@nttprov.go.id, telepon (0380) 821234, atau WhatsApp Center Humas 0821-xxxx-xxxx pada jam kerja. Untuk respons cepat, gunakan WhatsApp Center.',
  },
  {
    pertanyaan: 'Berapa jam operasional kantor dan humas?',
    jawaban: 'Senin-Kamis 07:30-15:30 WITA, Jumat 07:30-11:00 WITA, istirahat 12:00-13:00 WITA. Sabtu-Minggu dan hari libur nasional tutup. Pantau badge Buka/Tutup di atas halaman untuk status realtime.',
  },
  {
    pertanyaan: 'Berapa lama respon pesan di form kontak umum?',
    jawaban: 'Tim Humas merespon maksimal 1x24 jam kerja (Senin-Jumat). Rata-rata aktual 2,3 jam. Pesan di luar jam kerja akan dibalas di jam kerja berikutnya. Untuk urgent media, hubungi WhatsApp Humas.',
  },
  {
    pertanyaan: 'Apakah bisa datang langsung ke kantor tanpa janji?',
    jawaban: 'Bisa. Datang ke Jl. Polisi Militer No.2 Oebobo Kupang, Gedung 3 lantai di sebelah Polres Kupang Kota. Untuk bertemu Kabid/Pejabat tertentu, hubungi bidang terkait terlebih dahulu via telepon/WA yang tertera agar terjadwal.',
  },
  {
    pertanyaan: 'Apa alamat email humas yang benar?',
    jawaban: 'Email resmi humas umum: disdikbud@nttprov.go.id. Untuk PPID gunakan ppid@nttprov.go.id. Hindari mengirim dokumen layanan seperti ijazah via email humas — ajukan lewat halaman Layanan Publik.',
  },
  {
    pertanyaan: 'Saya butuh legalisir, mutasi, beasiswa — apakah lewat sini?',
    jawaban: 'Tidak. Halaman Kontak ini hanya untuk pertanyaan umum, kritik saran, kerjasama, media, dan pengaduan umum kantor. Untuk layanan pendidikan seperti Legalisir Ijazah, Mutasi Siswa, Pendirian Sekolah, Beasiswa PIP, silakan kunjungi Layanan Publik dan ajukan permohonan online di sana.',
  },
]

const HARI_ORDER = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu']

export function parseKontakArray<T>(raw: string | null | undefined): T[] {
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as T[]) : []
  } catch {
    return []
  }
}

export function groupJamOperasional(rows: JamOperasionalRow[]): { days: string; mulai: string; selesai: string; aktif: boolean }[] {
  const byDay = new Map<string, JamOperasionalRow>()
  for (const r of rows || []) if (r && r.hari) byDay.set(r.hari, r)
  const ordered: JamOperasionalRow[] = HARI_ORDER.map((h) => byDay.get(h) || { hari: h, aktif: false, mulai: '', selesai: '' })
  const sig = (r: JamOperasionalRow) => `${r.aktif}|${r.mulai}|${r.selesai}`
  const out: { days: string; mulai: string; selesai: string; aktif: boolean }[] = []
  let start = 0
  for (let i = 1; i <= ordered.length; i++) {
    if (i === ordered.length || sig(ordered[i]) !== sig(ordered[start])) {
      const group = ordered.slice(start, i)
      const first = group[0]
      const last = group[group.length - 1]
      out.push({
        days: group.length === 1 ? first.hari : `${first.hari}-${last.hari}`,
        mulai: first.mulai,
        selesai: first.selesai,
        aktif: !!(first.aktif && first.mulai && first.selesai),
      })
      start = i
    }
  }
  return out
}

export function isJamBuka(rows: JamOperasionalRow[], now: Date = new Date()): boolean {
  try {
    const wita = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Makassar' }))
    const hari = HARI_ORDER[(wita.getDay() + 6) % 7]
    const row = (rows || []).find((r) => r && r.hari === hari)
    if (!row || !row.aktif || !row.mulai || !row.selesai) return false
    const [h1, m1] = row.mulai.split(':').map(Number)
    const [h2, m2] = row.selesai.split(':').map(Number)
    const mins = wita.getHours() * 60 + wita.getMinutes()
    return mins >= h1 * 60 + m1 && mins <= h2 * 60 + m2
  } catch {
    return false
  }
}

export function jamSummary(rows: JamOperasionalRow[]): string {
  const active = (rows || []).filter((r) => r && r.aktif && r.mulai && r.selesai)
  if (!active.length) return '07:30-15:30'
  const mulai = active.map((r) => r.mulai).sort()[0]
  const selesai = active.map((r) => r.selesai).sort().slice(-1)[0]
  return `${mulai}-${selesai}`
}

function digitsOnly(raw: string): string {
  return (raw || '').replace(/\D/g, '')
}

export function waHref(rawNumber: string, text?: string): string {
  let d = digitsOnly(rawNumber)
  if (!d) return 'https://wa.me/'
  if (d.startsWith('0')) d = '62' + d.slice(1)
  if (!d.startsWith('62')) d = '62' + d
  return `https://wa.me/${d}${text ? `?text=${encodeURIComponent(text)}` : ''}`
}

export function telHref(rawNumber: string): string {
  let d = digitsOnly(rawNumber)
  if (d.startsWith('0')) d = '62' + d.slice(1)
  return `tel:+${d}`
}

export function mapsUrl(query: string): string {
  return `https://maps.google.com/?q=${encodeURIComponent(query || '')}`
}

export function wazeUrl(query: string): string {
  return `https://waze.com/ul?q=${encodeURIComponent(query || '')}`
}

export function wilayahRoman(wilayah: string): string {
  const m = (wilayah || '').match(/([IVXLC]+)\s*$/i)
  return m ? m[1].toUpperCase() : (wilayah || '').trim()
}

export function nameInitials(name: string): string {
  const parts = (name || '').trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return ''
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[1][0]).toUpperCase()
}

export function cabangInitials(c: CabangDinasItem): string {
  const fromKoord = nameInitials(c?.koordinator || '')
  if (fromKoord) return fromKoord
  return wilayahRoman(c?.wilayah || '')
}

export function cabangTitle(c: CabangDinasItem): string {
  if (c?.nama) return c.nama
  return `Kantor Cabang Dinas ${c?.wilayah || ''}`.trim()
}
