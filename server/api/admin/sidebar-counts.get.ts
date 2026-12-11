import { useDb } from '../../utils/db'
import { ajuanLayanan, komentar, layananUlasan, pengaduan, ppidPermohonan } from '../../db/schema'
import { eq, sql } from 'drizzle-orm'
import { requireUser } from '../../utils/auth'

/**
 * Angka badge untuk sidebar admin.
 * Satu request agregat (count(*)) menggantikan pola lama yang mengambil
 * seluruh baris tabel lalu menghitung panjang array di klien.
 * Sengaja tanpa cache agar angka selalu sesuai sesi & aksi terakhir.
 */
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const db = useDb()

  const countOf = async (table: any, cond: any): Promise<number> => {
    const rows = await db.select({ c: sql<number>`count(*)` }).from(table).where(cond)
    return Number((rows as any)?.[0]?.c ?? 0)
  }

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
