import { useDb } from '../../utils/db'
import { ppidPermohonan } from '../../db/schema'

const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']

export default defineEventHandler(async (event) => {
  const tahun = Number(getQuery(event).tahun) || new Date().getFullYear()
  const db = useDb()
  const rows = await db.select().from(ppidPermohonan)

  const inYear = rows.filter((r) => {
    const d = new Date(r.createdAt as any)
    return !Number.isNaN(d.getTime()) && d.getFullYear() === tahun
  })

  const monthly = Array(12).fill(0)
  for (const r of inYear) {
    const d = new Date(r.createdAt as any)
    monthly[d.getMonth()]++
  }

  const selesai = inYear.filter((r) => r.status === 'selesai' && r.updatedAt)
  let avgMs = 0
  if (selesai.length) {
    const total = selesai.reduce((acc, r) => {
      const a = new Date(r.createdAt as any).getTime()
      const b = new Date(r.updatedAt as any).getTime()
      return acc + Math.max(0, b - a)
    }, 0)
    avgMs = total / selesai.length
  }
  const avgDays = Math.floor(avgMs / 86400000)
  const avgHours = Math.floor((avgMs % 86400000) / 3600000)

  const byStatus: Record<string, number> = { baru: 0, diproses: 0, selesai: 0, ditolak: 0 }
  for (const r of inYear) byStatus[r.status] = (byStatus[r.status] || 0) + 1

  const years = Array.from(new Set(rows.map((r) => new Date(r.createdAt as any).getFullYear()).filter((y) => !Number.isNaN(y)))).sort((a, b) => b - a)

  return {
    tahun,
    total: inYear.length,
    avgDays,
    avgHours,
    byStatus,
    years,
    monthly: monthly.map((count, i) => ({ bulan: BULAN[i], count })),
  }
})
