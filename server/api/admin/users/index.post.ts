import bcrypt from 'bcryptjs'
import { useDb } from '../../../utils/db'
import { users } from '../../../db/schema'
import { eq } from 'drizzle-orm'
import { requireRoles } from '../../../utils/auth'
import { logActivity } from '../../../utils/activity-log'

const ALLOWED_ROLES = ['superadmin', 'admin', 'editor', 'penulis']

export default defineEventHandler(async (event) => {
  const actor = await requireRoles(event, ['superadmin', 'admin'])
  const body = await readBody<any>(event)
  const email = body?.email?.trim().toLowerCase()
  const name = body?.name?.trim()
  const password = body?.password
  const role = body?.role
  const bidang = body?.bidang?.trim() || null
  const status = body?.status || 'Aktif'
  const hp = body?.hp?.trim() || null
  const jabatan = body?.jabatan?.trim() || null
  if (!email || !name || !password) {
    throw createError({ statusCode: 400, statusMessage: 'Email, nama, dan password wajib diisi' })
  }
  if (password.length < 6) {
    throw createError({ statusCode: 400, statusMessage: 'Password minimal 6 karakter' })
  }
  if (!ALLOWED_ROLES.includes(role)) {
    throw createError({ statusCode: 400, statusMessage: 'Role tidak valid' })
  }
  if (role === 'penulis' && !bidang) {
    throw createError({ statusCode: 400, statusMessage: 'Bidang wajib diisi untuk penulis' })
  }
  if (role === 'superadmin' && actor.role !== 'superadmin') {
    throw createError({ statusCode: 403, statusMessage: 'Hanya superadmin yang dapat membuat superadmin' })
  }

  const db = useDb()
  const [existing] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1)
  if (existing) throw createError({ statusCode: 409, statusMessage: 'Email sudah terdaftar' })

  const passwordHash = await bcrypt.hash(password, 10)
  const [row] = await db
    .insert(users)
    .values({ email, name, passwordHash, role, bidang, status, hp, jabatan })
    .returning({ id: users.id, email: users.email, name: users.name, role: users.role, bidang: users.bidang, status: users.status, hp: users.hp, jabatan: users.jabatan })
  if (!row) throw createError({ statusCode: 500, statusMessage: 'Gagal membuat pengguna' })
  await logActivity(event, {
    userId: actor.id,
    userName: actor.name,
    userRole: actor.role,
    aksi: 'create',
    modul: 'pengguna',
    description: `Membuat pengguna "${row.name}" (${row.email}, role: ${row.role})`,
    entityType: 'user',
    entityId: row.id,
  })
  return row
})
