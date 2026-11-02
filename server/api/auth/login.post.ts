import bcrypt from 'bcryptjs'
import { useDb } from '../../utils/db'
import { users } from '../../db/schema'
import { eq } from 'drizzle-orm'
import { logActivity } from '../../utils/activity-log'

export default defineEventHandler(async (event) => {
  const body = await readBody<{ email?: string; password?: string }>(event)
  const email = body?.email?.trim().toLowerCase()
  const password = body?.password
  if (!email || !password) {
    throw createError({ statusCode: 400, statusMessage: 'Email and password required' })
  }
  const db = useDb()
  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1)
  if (!user) {
    await logActivity(event, { userName: email, aksi: 'lainnya', modul: 'auth', description: `Gagal login: email tidak ditemukan (${email})` })
    throw createError({ statusCode: 401, statusMessage: 'Invalid credentials' })
  }
  const ok = await bcrypt.compare(password, user.passwordHash)
  if (!ok) {
    await logActivity(event, { userId: user.id, userName: user.name, userRole: user.role, aksi: 'lainnya', modul: 'auth', description: `Gagal login: password salah (${email})` })
    throw createError({ statusCode: 401, statusMessage: 'Invalid credentials' })
  }
  await setUserSession(event, {
    user: { id: user.id, email: user.email, name: user.name, role: user.role, bidang: (user as any).bidang ?? null },
  })
  await logActivity(event, { userId: user.id, userName: user.name, userRole: user.role, aksi: 'login', modul: 'auth', description: `Login sebagai ${user.name}` })
  return { user: { id: user.id, email: user.email, name: user.name, role: user.role, bidang: (user as any).bidang ?? null } }
})