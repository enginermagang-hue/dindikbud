import { uploadToDrive } from '../../utils/drive'
import { assertRateLimit } from '../../utils/layanan'

const MAX_BYTES = 5 * 1024 * 1024
const ALLOWED_EXT = new Set(['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt', 'csv', 'zip', 'rar'])

export default defineEventHandler(async (event) => {
  const ip = getRequestIP(event, { xForwardedFor: true }) || 'unknown'
  assertRateLimit(`layanan-upload:${ip}`, 20, 60 * 60 * 1000)

  const parts = await readMultipartFormData(event)
  if (!parts || parts.length === 0) {
    throw createError({ statusCode: 400, statusMessage: 'Tidak ada file yang diunggah' })
  }

  const filePart = parts.find((p) => p.name === 'file' && p.filename)
  if (!filePart || !filePart.data) {
    throw createError({ statusCode: 400, statusMessage: 'Field file tidak ditemukan' })
  }

  const filename = filePart.filename!
  const ext = filename.split('.').pop()?.toLowerCase() || ''
  if (!ALLOWED_EXT.has(ext)) {
    throw createError({ statusCode: 400, statusMessage: 'Format file tidak diizinkan' })
  }
  if (filePart.data.length > MAX_BYTES) {
    throw createError({ statusCode: 400, statusMessage: 'Ukuran file melebihi 5 MB' })
  }

  const result = await uploadToDrive(
    filePart.data,
    filename,
    filePart.type || 'application/octet-stream',
  )

  return {
    id: result.id,
    name: result.name,
    mimeType: result.mimeType,
    size: filePart.data.length,
    downloadLink: `/api/media/${result.id}?download=1`,
  }
})
