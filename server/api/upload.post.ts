import { uploadToDrive, driveImageUrl } from '../utils/drive'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })

  const parts = await readMultipartFormData(event)
  if (!parts || parts.length === 0) {
    throw createError({ statusCode: 400, statusMessage: 'No file uploaded' })
  }
  const filePart = parts.find((p) => p.name === 'file' && p.filename)
  if (!filePart || !filePart.data) {
    throw createError({ statusCode: 400, statusMessage: 'File field missing' })
  }
  const folder = parts.find((p) => p.name === 'folder')?.data?.toString()
  const maxMB = Number(parts.find((p) => p.name === 'maxMB')?.data?.toString() || 0)
  if (maxMB > 0 && filePart.data.length > maxMB * 1024 * 1024) {
    throw createError({ statusCode: 400, statusMessage: `File melebihi batas ${maxMB}MB` })
  }
  const result = await uploadToDrive(
    filePart.data,
    filePart.filename!,
    filePart.type || 'application/octet-stream',
    folder,
  )
  return {
    id: result.id,
    name: result.name,
    mimeType: result.mimeType,
    thumbnail: `https://drive.google.com/thumbnail?id=${result.id}&sz=w800`,
    // URL internal (proxy + cache) agar browser tidak kena rate limit Google
    imageLink: `/api/media/${result.id}`,
    driveImageLink: driveImageUrl(result.id!),
    viewLink: result.webViewLink,
    contentLink: result.webContentLink || `https://drive.google.com/uc?export=view&id=${result.id}`,
    downloadLink: `https://drive.google.com/uc?export=download&id=${result.id}`,
  }
})