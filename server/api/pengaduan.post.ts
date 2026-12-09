import { useDb } from '../utils/db'
import { pengaduan } from '../db/schema'

const MAX_MESSAGE = 1000
const MIN_ELAPSED_MS = 3000

export default defineEventHandler(async (event) => {
  const body = await readBody<{
    name?: string
    email?: string
    phone?: string
    subject?: string
    message?: string
    website?: string
    startedAt?: number
  }>(event)

  // Honeypot: field ini tidak terlihat pengguna; bot biasanya mengisinya.
  if (body?.website) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid submission' })
  }

  // Pengisian lebih cepat dari 3 detik hampir pasti bukan manusia.
  if (body?.startedAt && Date.now() - Number(body.startedAt) < MIN_ELAPSED_MS) {
    throw createError({ statusCode: 429, statusMessage: 'Terlalu cepat, coba lagi.' })
  }

  const { name, email, subject, message } = body || {}
  if (!name || !email || !subject || !message) {
    throw createError({ statusCode: 400, statusMessage: 'Missing required fields' })
  }

  const trimmedMessage = String(message).trim()
  if (trimmedMessage.length > MAX_MESSAGE) {
    throw createError({ statusCode: 400, statusMessage: `Pesan maksimal ${MAX_MESSAGE} karakter.` })
  }

  const ticketNo = `PGD-${Date.now().toString(36).toUpperCase()}`
  const db = useDb()
  const [row] = await db
    .insert(pengaduan)
    .values({
      ticketNo,
      name: String(name).trim(),
      email: String(email).trim(),
      phone: body?.phone ? String(body.phone).trim() : null,
      subject: String(subject).trim(),
      message: trimmedMessage,
    })
    .returning()
  if (!row) throw createError({ statusCode: 500, statusMessage: 'Failed to create pengaduan' })
  return { ticketNo: row.ticketNo, id: row.id }
})
