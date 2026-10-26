import { useDb } from '../../utils/db'
import { profilHistory } from '../../db/schema'
import { desc } from 'drizzle-orm'

export default defineEventHandler(async () => {
  const db = useDb()
  const rows = await db.select().from(profilHistory).orderBy(desc(profilHistory.createdAt)).limit(20)
  return rows.map((r) => ({
    id: r.id,
    initials: r.userInitials,
    name: r.userName,
    action: r.action,
    date: new Date(r.createdAt).toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).replace(',', ' •'),
  }))
})