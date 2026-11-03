import { useDb } from '../../../utils/db'
import { settings } from '../../../db/schema'
import { eq } from 'drizzle-orm'
import { getDriveAuthSource, DRIVE_CONNECTED_AT_KEY, DRIVE_REFRESH_TOKEN_KEY } from '../../../utils/drive'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  // Read-only metadata (no token leak) — any logged-in admin panel user may see it.
  // Mutations (connect/disconnect) are restricted to superadmin/admin.

  const source = await getDriveAuthSource()
  const db = useDb()
  const rows = await db.select({ key: settings.key, value: settings.value, updatedAt: settings.updatedAt })
    .from(settings)
    .where(eq(settings.key, DRIVE_CONNECTED_AT_KEY))
    .limit(1)
  // Never expose the token itself — only connection metadata.
  let hasDbToken = false
  try {
    const t = await db.select({ id: settings.id }).from(settings).where(eq(settings.key, DRIVE_REFRESH_TOKEN_KEY)).limit(1)
    hasDbToken = t.length > 0
  } catch { hasDbToken = false }

  return {
    connected: source !== 'none',
    source,
    hasDbToken,
    connectedAt: rows[0]?.value || rows[0]?.updatedAt || null,
  }
})
