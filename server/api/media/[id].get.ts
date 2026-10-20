import { getDriveClient } from '../../utils/drive'

export default defineCachedEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  if (!id) throw createError({ statusCode: 400, statusMessage: 'File id required' })

  const drive = getDriveClient()

  // Metadata (mime type)
  let mime = 'application/octet-stream'
  try {
    const meta = await drive.files.get({ fileId: id, fields: 'mimeType' })
    if (meta.data.mimeType) mime = meta.data.mimeType
  } catch {
    // ignore
  }

  // Isi file
  const res = await drive.files.get({ fileId: id, alt: 'media' })
  const data: any = res.data
  let buffer: Buffer
  if (Buffer.isBuffer(data)) {
    buffer = data
  } else if (data && typeof data.arrayBuffer === 'function') {
    buffer = Buffer.from(await data.arrayBuffer())
  } else if (data && typeof data.pipe === 'function') {
    const chunks: Buffer[] = []
    for await (const chunk of data as any) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
    }
    buffer = Buffer.concat(chunks)
  } else {
    buffer = Buffer.from(data)
  }

  setHeader(event, 'Content-Type', mime)
  setHeader(event, 'Content-Length', String(buffer.length))
  setHeader(event, 'Cache-Control', 'public, max-age=31536000, immutable')
  return buffer
}, {
  maxAge: 60 * 60 * 24 * 30, // 30 hari
  name: 'drive-media',
  getKey: (event) => getRouterParam(event, 'id') || '',
})
