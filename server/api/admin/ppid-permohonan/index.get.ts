import { useDb } from '../../../utils/db'
import { ppidPermohonan } from '../../../db/schema'
import { and, eq, desc } from 'drizzle-orm'
import { requireRoles } from '../../../utils/auth'

export default defineEventHandler(async (event) => {
  await requireRoles(event, ['superadmin', 'admin', 'editor'])
  const query = getQuery(event)
  const status = (query.status as string) || ''
  const db = useDb()

  const conditions: any[] = []
  if (status) conditions.push(eq(ppidPermohonan.status, status))
  const qb = db.select().from(ppidPermohonan)
  const filtered = conditions.length ? qb.where(and(...conditions) as any) : qb
  return filtered.orderBy(desc(ppidPermohonan.createdAt)).limit(500)
})
