import { useDb } from '../../utils/db'
import { layanan } from '../../db/schema'
import { layananValues, uniqueSlug } from '../../utils/layanan'

const seeds: any[] = [
  {
    title: 'Legalisir Ijazah dan Transkrip',
    description: 'Pengesahan salinan ijazah dan transkrip nilai untuk keperluan lanjut studi atau kerja.',
    icon: 'certificate',
    requirements: 'Ijazah asli dan fotokopi 2 lembar\nTranskrip nilai asli dan fotokopi 2 lembar\nKartu identitas (KTP/Kartu Pelajar)\nSurat kuasa (jika diwakilkan)',
    procedure: [
      { title: 'Ajukan permohonan', description: 'Datang ke loket layanan atau ajukan melalui surat resmi sekolah.' },
      { title: 'Verifikasi dokumen', description: 'Petugas memeriksa keaslian dokumen yang dibawa.' },
      { title: 'Pembayaran retribusi', description: 'Lakukan pembayaran sesuai tarif yang berlaku (bila ada).' },
      { title: 'Pengambilan hasil', description: 'Legalisir selesai dalam 1-3 hari kerja.' },
    ],
    serviceTime: '1-3 hari kerja',
    cost: 'Gratis',
    contact: 'Loket Layanan Dindikbud',
  },
  {
    title: 'Pindah Sekolah Antar Daerah',
    description: 'Pengajuan perpindahan peserta didik antar sekolah atau antar daerah.',
    icon: 'transfer',
    requirements: 'Surat permohonan orang tua/wali\nFotokopi rapor terakhir\nSurat keterangan pindah dari sekolah asal\nKartu keluarga',
    procedure: [
      { title: 'Ajukan surat permohonan', description: 'Orang tua/wali mengajukan permohonan ke sekolah asal.' },
      { title: 'Rekomendasi sekolah asal', description: 'Sekolah asal menerbitkan surat keterangan pindah.' },
      { title: 'Verifikasi dinas', description: 'Dindikbud memverifikasi daya tampung sekolah tujuan.' },
      { title: 'Penerbitan surat pindah', description: 'Surat persetujuan pindah diterbitkan.' },
    ],
    serviceTime: '3-7 hari kerja',
    cost: 'Gratis',
    contact: 'Bidang Pembinaan SMP',
  },
  {
    title: 'Mutasi Peserta Didik',
    description: 'Layanan pencatatan mutasi masuk dan keluar peserta didik pada satuan pendidikan.',
    icon: 'school',
    requirements: 'Surat keterangan mutasi\nFotokopi akta kelahiran\nFotokopi kartu keluarga\nFotokopi rapor semester terakhir',
    procedure: [
      { title: 'Serahkan berkas', description: 'Berkas mutasi diserahkan ke operator sekolah.' },
      { title: 'Input data', description: 'Operator memperbarui data pada sistem pendidikan.' },
      { title: 'Validasi dinas', description: 'Dindikbud memvalidasi data mutasi.' },
    ],
    serviceTime: '2-5 hari kerja',
    cost: 'Gratis',
    contact: 'Operator Dapodik',
  },
  {
    title: 'Izin Pendirian Satuan Pendidikan',
    description: 'Pengajuan izin pendirian sekolah atau satuan pendidikan baru.',
    icon: 'building',
    requirements: 'Akta pendirian yayasan\nProposal pendirian sekolah\nBukti kepemilikan lahan\nRencana induk pengembangan\nDaftar tenaga pendidik',
    procedure: [
      { title: 'Konsultasi awal', description: 'Konsultasi kelayakan dengan Bidang terkait.' },
      { title: 'Pengajuan berkas', description: 'Berkas persyaratan diajukan secara lengkap.' },
      { title: 'Verifikasi dan visitasi', description: 'Tim melakukan verifikasi dokumen dan kunjungan lapangan.' },
      { title: 'Penerbitan izin', description: 'Izin operasional diterbitkan bila memenuhi syarat.' },
    ],
    serviceTime: '30 hari kerja',
    cost: 'Gratis',
    contact: 'Bidang Perencanaan',
  },
  {
    title: 'Pengajuan Beasiswa Pendidikan',
    description: 'Program bantuan biaya pendidikan bagi peserta didik berprestasi dan kurang mampu.',
    icon: 'scholarship',
    requirements: 'Fotokopi kartu keluarga\nSurat keterangan tidak mampu\nRapor semester terakhir\nSertifikat prestasi (bila ada)\nRekening bank aktif',
    procedure: [
      { title: 'Pendaftaran', description: 'Mengisi formulir pendaftaran beasiswa.' },
      { title: 'Seleksi administrasi', description: 'Pemeriksaan kelengkapan dan keabsahan berkas.' },
      { title: 'Seleksi kelayakan', description: 'Verifikasi kondisi ekonomi dan prestasi.' },
      { title: 'Penetapan penerima', description: 'Pengumuman penerima dan penyaluran dana.' },
    ],
    serviceTime: 'Sesuai jadwal program',
    cost: 'Gratis',
    contact: 'Bidang Kesejahteraan Sosial',
  },
  {
    title: 'Rekomendasi Studi Lanjut',
    description: 'Surat rekomendasi untuk melanjutkan studi ke jenjang pendidikan yang lebih tinggi.',
    icon: 'document',
    requirements: 'Surat permohonan\nFotokopi ijazah terakhir\nFotokopi rapor\nBukti pendaftaran perguruan tinggi',
    procedure: [
      { title: 'Ajukan permohonan', description: 'Mengajukan surat permohonan rekomendasi.' },
      { title: 'Verifikasi', description: 'Pemeriksaan kelengkapan dokumen pendukung.' },
      { title: 'Penerbitan surat', description: 'Surat rekomendasi ditandatangani pejabat berwenang.' },
    ],
    serviceTime: '2-4 hari kerja',
    cost: 'Gratis',
    contact: 'Sekretariat Dindikbud',
  },
]

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  if (session.user.role !== 'superadmin' && session.user.role !== 'admin') {
    throw createError({ statusCode: 403, statusMessage: 'Forbidden' })
  }

  const db = useDb()
  const existing = await db.select({ id: layanan.id }).from(layanan).limit(1)
  if (existing.length) {
    return { ok: true, skipped: true, message: 'Layanan sudah berisi data' }
  }

  let order = 1
  for (const seed of seeds) {
    const slug = await uniqueSlug(seed.title)
    const values = layananValues({ ...seed, status: 'published', order: order++ }, slug)
    await db.insert(layanan).values(values)
  }
  return { ok: true, inserted: seeds.length }
})
