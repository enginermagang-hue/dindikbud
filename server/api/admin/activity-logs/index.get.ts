import { useDb } from '../../../utils/db'
import { activityLogs } from '../../../db/schema'
import { requireRoles } from '../../../utils/auth'
import { eq, desc, like, or, and, gte, lt, count } from 'drizzle-orm'

function buildConditions(query: Record<string, any>) {
  const conditions: any[] = []
  const search = query.search ? String(query.search).trim() : ''
  const userId = query.userId ? Number(query.userId) : 0
  const modul = query.modul ? String(query.modul).trim() : ''
  const aksi = query.aksi ? String(query.aksi).trim() : ''
  const from = query.from ? String(query.from).trim() : ''
  const to = query.to ? String(query.to).trim() : ''
  if (search) {
    const p = `%${search}%`
    conditions.push(or(like(activityLogs.description, p), like(activityLogs.userName, p)))
  }
  if (userId) conditions.push(eq(activityLogs.userId, userId))
  if (modul) conditions.push(eq(activityLogs.modul, modul))
  if (aksi) conditions.push(eq(activityLogs.aksi, aksi))
  if (from) conditions.push(gte(activityLogs.createdAt, `${from} 00:00:00`))
  if (to) {
    const d = new Date(`${to}T00:00:00`)
    d.setDate(d.getDate() + 1)
    const next = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} 00:00:00`
    conditions.push(lt(activityLogs.createdAt, next))
  }
  return conditions.length === 1 ? conditions[0] : conditions.length ? and(...conditions) : undefined
}

function toCsvCell(v: unknown) {
  const s = (v ?? '').toString().replace(/"/g, '""')
  return `"${s}"`
}

export default defineEventHandler(async (event) => {
  await requireRoles(event, ['superadmin', 'admin'])
  const query = getQuery(event)
  const where = buildConditions(query as Record<string, any>)
  const db = useDb()

  if (query.format === 'csv') {
    const rows = await db
      .select({
        createdAt: activityLogs.createdAt,
        userName: activityLogs.userName,
        userRole: activityLogs.userRole,
        aksi: activityLogs.aksi,
        modul: activityLogs.modul,
        description: activityLogs.description,
        ip: activityLogs.ip,
      })
      .from(activityLogs)
      .where(where as any)
      .orderBy(desc(activityLogs.id))
      .limit(5000)
    const header = ['waktu', 'pengguna', 'role', 'aksi', 'modul', 'deskripsi', 'ip']
    const lines = [header.join(',')]
    for (const r of rows) lines.push([r.createdAt, r.userName, r.userRole, r.aksi, r.modul, r.description, r.ip].map(toCsvCell).join(','))
    setHeader(event, 'content-type', 'text/csv; charset=utf-8')
    setHeader(event, 'content-disposition', `attachment; filename="log-aktivitas-${new Date().toISOString().slice(0, 10)}.csv"`)
    return '\uFEFF' + lines.join('\n')
  }

  const limit = Math.min(Number(query.limit) || 20, 100)
  const offset = Number(query.offset) || 0
  const rows = await db
    .select({
      id: activityLogs.id,
      userId: activityLogs.userId,
      userName: activityLogs.userName,
      userRole: activityLogs.userRole,
      aksi: activityLogs.aksi,
      modul: activityLogs.modul,
      description: activityLogs.description,
      entityType: activityLogs.entityType,
      entityId: activityLogs.entityId,
      ip: activityLogs.ip,
      createdAt: activityLogs.createdAt,
    })
    .from(activityLogs)
    .where(where as any)
    .orderBy(desc(activityLogs.id))
    .limit(limit)
    .offset(offset)
  const totalRows = await db.select({ total: count() }).from(activityLogs).where(where as any)
  const total = Number(totalRows[0]?.total ?? 0)
  return { rows, total }
})
