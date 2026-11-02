import { useDb } from '../../../utils/db'
import { activityLogs } from '../../../db/schema'
import { requireRoles } from '../../../utils/auth'
import { sql, asc } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  await requireRoles(event, ['superadmin', 'admin'])
  const db = useDb()
  const rows = await db
    .select({
      userId: activityLogs.userId,
      userName: activityLogs.userName,
      userRole: activityLogs.userRole,
      total: sql<number>`COUNT(*)`,
    })
    .from(activityLogs)
    .groupBy(activityLogs.userId, activityLogs.userName, activityLogs.userRole)
    .orderBy(asc(activityLogs.userName))
  return rows.filter((r) => r.userId != null)
})
