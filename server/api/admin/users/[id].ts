import bcrypt from 'bcryptjs'
import { useDb } from '../../../utils/db'
import { users } from '../../../db/schema'
import { eq, sql } from 'drizzle-orm'
import { requireRoles } from '../../../utils/auth'
import { logActivity } from '../../../utils/activity-log'

const ALLOWED_ROLES = ['superadmin', 'admin', 'editor', 'penulis']

export default defineEventHandler(async (event) => {
  const actor = await requireRoles(event, ['superadmin', 'admin'])
  const id = Number(getRouterParam(event, 'id'))
  if (!id) throw createError({ statusCode: 400, statusMessage: 'Invalid id' })
  if (actor.id === id && event.method === 'DELETE') {
    throw createError({ statusCode: 400, statusMessage: 'Tidak dapat menghapus akun sendiri' })
  }

  const db = useDb()
  if (event.method === 'DELETE') {
    const [target] = await db.select({ role: users.role, name: users.name, email: users.email }).from(users).where(eq(users.id, id)).limit(1)
    if (!target) throw createError({ statusCode: 404, statusMessage: 'User not found' })
    if (target.role === 'superadmin') {
      const superRows = await db.select({ c: sql<number>`count(*)` }).from(users).where(eq(users.role, 'superadmin'))
      if (Number(superRows?.[0]?.c ?? 0) <= 1) throw createError({ statusCode: 400, statusMessage: 'Superadmin terakhir tidak dapat dihapus' })
    }
    await db.delete(users).where(eq(users.id, id))
    await logActivity(event, {
      userId: actor.id,
      userName: actor.name,
      userRole: actor.role,
      aksi: 'delete',
      modul: 'pengguna',
      description: `Menghapus pengguna "${target.name}" (${target.email})`,
      entityType: 'user',
      entityId: id,
    })
    return { ok: true }
  }

  const body = await readBody<any>(event)
  const patch: any = {}
  if (body?.name !== undefined) {
    const name = body.name?.trim()
    if (!name) throw createError({ statusCode: 400, statusMessage: 'Nama wajib diisi' })
    patch.name = name
  }
  if (body?.role !== undefined) {
    if (!ALLOWED_ROLES.includes(body.role)) throw createError({ statusCode: 400, statusMessage: 'Role tidak valid' })
    if (body.role === 'superadmin' && actor.role !== 'superadmin') {
      throw createError({ statusCode: 403, statusMessage: 'Hanya superadmin yang dapat memberi role superadmin' })
    }
    patch.role = body.role
  }
  if (body?.bidang !== undefined) patch.bidang = body.bidang?.trim() || null
  if (body?.status !== undefined) patch.status = body.status
  if (body?.hp !== undefined) patch.hp = body.hp?.trim() || null
  if (body?.jabatan !== undefined) patch.jabatan = body.jabatan?.trim() || null
  if (body?.password) {
    if (String(body.password).length < 6) throw createError({ statusCode: 400, statusMessage: 'Password minimal 6 karakter' })
    patch.passwordHash = await bcrypt.hash(String(body.password), 10)
  }
  const nextRole = patch.role
  const [current] = await db.select({ role: users.role, bidang: users.bidang }).from(users).where(eq(users.id, id)).limit(1)
  if (!current) throw createError({ statusCode: 404, statusMessage: 'User not found' })
  if ((nextRole ?? current.role) === 'penulis' && (patch.bidang ?? current.bidang) == null) {
    throw createError({ statusCode: 400, statusMessage: 'Bidang wajib diisi untuk penulis' })
  }
  if (!Object.keys(patch).length) throw createError({ statusCode: 400, statusMessage: 'Tidak ada perubahan' })
  patch.updatedAt = new Date().toISOString()
  const [row] = await db
    .update(users)
    .set(patch)
    .where(eq(users.id, id))
    .returning({ id: users.id, email: users.email, name: users.name, role: users.role, bidang: users.bidang, status: users.status, hp: users.hp, jabatan: users.jabatan })
  if (!row) throw createError({ statusCode: 404, statusMessage: 'User not found' })
  await logActivity(event, {
    userId: actor.id,
    userName: actor.name,
    userRole: actor.role,
    aksi: 'update',
    modul: 'pengguna',
    description: `Memperbarui pengguna "${row.name}" (${row.email})${patch.role ? `, role menjadi ${row.role}` : ''}`,
    entityType: 'user',
    entityId: row.id,
  })
  return row
})
