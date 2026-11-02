import { logActivity } from '../../utils/activity-log'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event).catch(() => null)
  const user = (session as any)?.user
  await clearUserSession(event)
  if (user) {
    await logActivity(event, { userId: user.id, userName: user.name, userRole: user.role, aksi: 'logout', modul: 'auth', description: `Logout (${user.name})` })
  }
  return { ok: true }
})
