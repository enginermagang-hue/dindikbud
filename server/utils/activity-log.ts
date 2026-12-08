import { useDb } from './db'
import { activityLogs } from '../db/schema'

export const ACTIVITY_AKSI = ['login', 'logout', 'create', 'update', 'delete', 'publish', 'lainnya'] as const
export const ACTIVITY_MODUL = ['berita', 'galeri', 'layanan', 'pengumuman', 'agenda', 'unduhan', 'komentar', 'ppid', 'pengguna', 'pengaturan', 'auth', 'sistem'] as const

export interface LogActivityInput {
  userId?: number | null
  userName: string
  userRole?: string | null
  aksi: string
  modul: string
  description?: string | null
  entityType?: string | null
  entityId?: string | number | null
}

export async function logActivity(event: any, input: LogActivityInput) {
  try {
    const db = useDb()
    await db.insert(activityLogs).values({
      userId: input.userId ?? null,
      userName: input.userName,
      userRole: input.userRole ?? null,
      aksi: input.aksi,
      modul: input.modul,
      description: input.description ?? null,
      entityType: input.entityType ?? null,
      entityId: input.entityId != null ? String(input.entityId) : null,
      ip: getRequestIP(event, { xForwardedFor: true }) ?? null,
      userAgent: getHeader(event, 'user-agent') ?? null,
    })
  } catch {
    // fire-and-forget: jangan gagalkan request utama bila logging gagal
  }
}
