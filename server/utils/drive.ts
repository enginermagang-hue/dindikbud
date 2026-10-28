import { google } from 'googleapis'
import { Readable } from 'node:stream'

function getRuntimeConfigSafe() {
  try {
    return useRuntimeConfig()
  } catch {
    return {} as any
  }
}

function getServiceAccount() {
  const raw = process.env.GOOGLE_SERVICE_ACCOUNT_JSON
  if (!raw) throw new Error('GOOGLE_SERVICE_ACCOUNT_JSON not set')
  const json = raw.trim().startsWith('{') ? raw : Buffer.from(raw, 'base64').toString('utf8')
  return JSON.parse(json)
}

export function getDriveClient() {
  const config = getRuntimeConfigSafe()
  const clientId = (config.googleOauthClientId as string) || process.env.GOOGLE_OAUTH_CLIENT_ID
  const clientSecret = (config.googleOauthClientSecret as string) || process.env.GOOGLE_OAUTH_CLIENT_SECRET
  const refreshToken = (config.googleOauthRefreshToken as string) || process.env.GOOGLE_OAUTH_REFRESH_TOKEN
  const redirectUri = (config.googleOauthRedirectUri as string) || process.env.GOOGLE_OAUTH_REDIRECT_URI

  if (clientId && clientSecret && refreshToken) {
    const auth = new google.auth.OAuth2(clientId, clientSecret, redirectUri)
    auth.setCredentials({ refresh_token: refreshToken })
    return google.drive({ version: 'v3', auth })
  }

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
    media: { mimeType, body: Readable.from(Buffer.isBuffer(fileBuffer) ? fileBuffer : Buffer.from(fileBuffer as any)) },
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

// Direct image URL that can be rendered in <img> tags
export function driveImageUrl(fileId: string) {
  return `https://lh3.googleusercontent.com/d/${fileId}`
}

export function driveDownloadUrl(fileId: string) {
  return `https://drive.google.com/uc?export=download&id=${fileId}`
}

export async function getDriveStorageQuota() {
  const drive = getDriveClient()
  const res = await drive.about.get({ fields: 'storageQuota' })
  return res.data?.storageQuota || null
}
