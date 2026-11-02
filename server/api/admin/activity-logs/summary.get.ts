import { useDb } from '../../../utils/db'
import { activityLogs } from '../../../db/schema'
import { requireRoles } from '../../../utils/auth'
import { gte, count } from 'drizzle-orm'

function dayStart(offsetDays = 0) {
  const d = new Date()
  d.setDate(d.getDate() - offsetDays)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} 00:00:00`
}

export default defineEventHandler(async (event) => {
  await requireRoles(event, ['superadmin', 'admin'])
  const db = useDb()
  const today = dayStart(0)
  const week = dayStart(7)
  const [totalRows, todayRows, loginRows] = await Promise.all([
    db.select({ total: count() }).from(activityLogs),
    db.select({ total: count() }).from(activityLogs).where(gte(activityLogs.createdAt, today)),
    db
      .select({ aksi: activityLogs.aksi, total: count() })
      .from(activityLogs)
      .where(gte(activityLogs.createdAt, week))
      .groupBy(activityLogs.aksi),
  ])
  const byAksi: Record<string, number> = {}
  for (const r of loginRows) byAksi[r.aksi] = Number(r.total)
  return {
    total: Number(totalRows[0]?.total ?? 0),
    today: Number(todayRows[0]?.total ?? 0),
    login7d: byAksi.login || 0,
    changes7d: (byAksi.create || 0) + (byAksi.update || 0) + (byAksi.delete || 0),
  }
})
