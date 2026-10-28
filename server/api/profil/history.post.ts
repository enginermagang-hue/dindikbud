import { useDb } from '../../utils/db'
import { profilHistory } from '../../db/schema'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })

  const body = await readBody<any>(event)
  if (!body?.action) throw createError({ statusCode: 400, statusMessage: 'Action required' })

  const db = useDb()
  const user = session.user as any
  const name = user.name || user.email || 'Admin'
  const initials = name.split(' ').map((w: string) => w.charAt(0)).join('').slice(0, 2).toUpperCase()

  const [row] = await db.insert(profilHistory).values({
    userId: user.id || null,
    userName: name,
    userInitials: initials,
    action: body.action,
  }).returning()

  return { ok: true, id: row?.id }
})