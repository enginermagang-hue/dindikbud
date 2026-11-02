import { useDb } from '../../../utils/db'
import { users } from '../../../db/schema'
import { asc } from 'drizzle-orm'
import { requireRoles } from '../../../utils/auth'

export default defineEventHandler(async (event) => {
  await requireRoles(event, ['superadmin', 'admin'])
  const db = useDb()
  const rows = await db
    .select({ id: users.id, email: users.email, name: users.name, role: users.role, bidang: users.bidang, status: users.status, hp: users.hp, jabatan: users.jabatan, createdAt: users.createdAt, updatedAt: users.updatedAt })
    .from(users)
    .orderBy(asc(users.name))
  return rows
})
