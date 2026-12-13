import { useDb } from '../../utils/db'
import { ajuanLayanan, komentar, layananUlasan, pengaduan, ppidPermohonan } from '../../db/schema'
import { eq, sql } from 'drizzle-orm'
import { requireUser } from '../../utils/auth'

/**
 * Angka badge untuk sidebar admin.
 * Satu request agregat (count(*)) menggantikan pola lama yang mengambil
 * seluruh baris tabel lalu menghitung panjang array di klien.
 *
 * Badge ini murni dekoratif: kalau database sedang tidak bisa dijangkau,
 * lebih baik tampil tanpa angka daripada menggagalkan seluruh layout admin.
 * Karena itu setiap hitungan dibungkus dan gagal → 0 (bukan 500).
 */
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)

  // Penulis hanya mengelola berita & galeri, jadi badge lain selalu 0.
  if (user.role === 'penulis') {
    return {
      komentarPending: 0,
      ulasanPending: 0,
      pengaduanBaru: 0,
      ppidPermohonanBaru: 0,
      ajuanBaru: 0,
    }
  }

  const db = useDb()

  const countOf = async (table: any, cond: any): Promise<number> => {
    try {
      const rows = await db.select({ c: sql<number>`count(*)` }).from(table).where(cond)
      return Number((rows as any)?.[0]?.c ?? 0)
    }
    catch (error) {
      // Turso bisa timeout sesaat (UND_ERR_CONNECT_TIMEOUT). Badge boleh kosong.
      console.warn('[sidebar-counts] gagal menghitung badge:', (error as Error)?.message)
      return 0
    }
  }

  const [komentarPending, ulasanPending, pengaduanBaru, ppidPermohonanBaru, ajuanBaru] =
    await Promise.all([
      countOf(komentar, eq(komentar.status, 'pending')),
      countOf(layananUlasan, eq(layananUlasan.status, 'pending')),
      countOf(pengaduan, eq(pengaduan.status, 'baru')),
      countOf(ppidPermohonan, eq(ppidPermohonan.status, 'baru')),
      countOf(ajuanLayanan, eq(ajuanLayanan.status, 'baru')),
    ])

  return { komentarPending, ulasanPending, pengaduanBaru, ppidPermohonanBaru, ajuanBaru }
})
