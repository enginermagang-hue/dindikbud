import { useDb } from '../utils/db'
import { pengaduan } from '../db/schema'

export default defineEventHandler(async (event) => {
  const body = await readBody<{ name?: string; email?: string; phone?: string; subject?: string; message?: string }>(event)
  const { name, email, subject, message } = body || {}
  if (!name || !email || !subject || !message) {
    throw createError({ statusCode: 400, statusMessage: 'Missing required fields' })
  }
  const ticketNo = `PGD-${Date.now().toString(36).toUpperCase()}`
  const db = useDb()
  const [row] = await db
    .insert(pengaduan)
    .values({ ticketNo, name, email, phone: body?.phone, subject, message })
    .returning()
  if (!row) throw createError({ statusCode: 500, statusMessage: 'Failed to create pengaduan' })
  return { ticketNo: row.ticketNo, id: row.id }
})