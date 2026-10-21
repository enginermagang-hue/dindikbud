import bcrypt from 'bcryptjs'
import { useDb } from '../utils/db'
import { users } from '../db/schema'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const db = useDb()
  const existing = await db.select().from(users).limit(1)
  if (existing.length > 0) {
    return { ok: false, message: 'Already initialized' }
  }
  const body = await readBody<{ email?: string; password?: string; name?: string }>(event)
  const email = body?.email || 'admin@mail.com'
  const password = body?.password || 'admin123'
  const name = body?.name || 'Administrator'
  const passwordHash = await bcrypt.hash(password, 10)
  const [user] = await db.insert(users).values({ email, passwordHash, name, role: 'superadmin' }).returning()
  if (!user) throw createError({ statusCode: 500, statusMessage: 'Failed to create user' })
  return { ok: true, user: { id: user.id, email: user.email }, note: 'Change password after first login' }
})