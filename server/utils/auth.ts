export type AppRole = 'superadmin' | 'admin' | 'editor' | 'penulis' | string

export interface SessionUser {
  id: number
  email: string
  name: string
  role: AppRole
  bidang?: string | null
}

export async function requireUser(event: any): Promise<SessionUser> {
  const session = await getUserSession(event)
  const user = (session as any)?.user as SessionUser | undefined
  if (!user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  return user
}

export async function requireRoles(event: any, roles: AppRole[]): Promise<SessionUser> {
  const user = await requireUser(event)
  if (!roles.includes(user.role)) {
    throw createError({ statusCode: 403, statusMessage: 'Forbidden' })
  }
  return user
}

export function isPenulis(user: SessionUser | null | undefined): boolean {
  return !!user && user.role === 'penulis'
}

export function canPublish(user: SessionUser | null | undefined): boolean {
  if (!user) return false
  return user.role === 'superadmin' || user.role === 'admin' || user.role === 'editor'
}

export function isAdmin(user: SessionUser | null | undefined): boolean {
  if (!user) return false
  return user.role === 'superadmin' || user.role === 'admin'
}

export function userBidang(user: SessionUser | null | undefined): string | null {
  const b = (user?.bidang ?? '').toString().trim()
  return b ? b : null
}

export function sameBidang(a?: string | null, b?: string | null): boolean {
  const x = (a ?? '').toString().trim().toLowerCase()
  const y = (b ?? '').toString().trim().toLowerCase()
  if (!x || !y) return false
  return x === y
}
