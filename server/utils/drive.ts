import { google } from 'googleapis'

function getServiceAccount() {
  const raw = process.env.GOOGLE_SERVICE_ACCOUNT_JSON
  if (!raw) throw new Error('GOOGLE_SERVICE_ACCOUNT_JSON not set')
  const json = raw.trim().startsWith('{') ? raw : Buffer.from(raw, 'base64').toString('utf8')
  return JSON.parse(json)
}

export function getDriveClient() {
  const sa = getServiceAccount()
  const auth = new google.auth.JWT({
    email: sa.client_email,
    key: sa.private_key,
    scopes: ['https://www.googleapis.com/auth/drive'],
  })
  return google.drive({ version: 'v3', auth })
}

export async function uploadToDrive(fileBuffer: Buffer, fileName: string, mimeType: string, folderId?: string) {
  const drive = getDriveClient()
  const folder = folderId || process.env.DRIVE_FOLDER_ID
  const res = await drive.files.create({
    requestBody: {
      name: fileName,
      parents: folder ? [folder] : undefined,
    },
    media: { mimeType, body: Buffer.isBuffer(fileBuffer) ? (fileBuffer as any) : fileBuffer },
    fields: 'id, name, mimeType, webViewLink, webContentLink',
  })
  // make publicly readable
  await drive.permissions.create({
    fileId: res.data.id!,
    requestBody: { role: 'reader', type: 'anyone' },
  })
  return res.data
}

export function driveThumbnailUrl(fileId: string, size = 800) {
  return `https://drive.google.com/thumbnail?id=${fileId}&sz=w${size}`
}

export function driveDownloadUrl(fileId: string) {
  return `https://drive.google.com/uc?export=download&id=${fileId}`
}