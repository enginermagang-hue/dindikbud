import { google } from 'googleapis'
import { Readable } from 'node:stream'

export const DRIVE_REFRESH_TOKEN_KEY = 'google_drive_refresh_token'
export const DRIVE_CONNECTED_AT_KEY = 'google_drive_connected_at'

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

async function readStoredRefreshToken(): Promise<{ token: string | null; source: 'db' | 'env' | null }> {
  // DB first so re-auth via UI takes effect without restart
  try {
    const { useDb } = await import('./db')
    const { settings } = await import('../db/schema')
    const { eq } = await import('drizzle-orm')
    const db = useDb()
    const rows = await db.select({ value: settings.value }).from(settings).where(eq(settings.key, DRIVE_REFRESH_TOKEN_KEY)).limit(1)
    const val = rows[0]?.value?.trim()
    if (val) return { token: val, source: 'db' }
  } catch {
    // ignore — fall back to env (e.g. DB unavailable)
  }
  const config = getRuntimeConfigSafe()
  const envToken = ((config.googleOauthRefreshToken as string) || process.env.GOOGLE_OAUTH_REFRESH_TOKEN || '').trim()
  if (envToken) return { token: envToken, source: 'env' }
  return { token: null, source: null }
}

export async function saveDriveRefreshToken(refreshToken: string) {
  const token = (refreshToken || '').trim()
  if (!token) return
  const { useDb } = await import('./db')
  const { settings } = await import('../db/schema')
  const { eq } = await import('drizzle-orm')
  const db = useDb()
  const now = new Date().toISOString()
  const upsert = async (key: string, value: string) => {
    const existing = await db.select({ id: settings.id }).from(settings).where(eq(settings.key, key)).limit(1)
    if (existing.length) {
      await db.update(settings).set({ value, updatedAt: now }).where(eq(settings.key, key))
    } else {
      await db.insert(settings).values({ key, value })
    }
  }
  await upsert(DRIVE_REFRESH_TOKEN_KEY, token)
  await upsert(DRIVE_CONNECTED_AT_KEY, now)
}

function getOauthCredentials() {
  const config = getRuntimeConfigSafe()
  const clientId = (config.googleOauthClientId as string) || process.env.GOOGLE_OAUTH_CLIENT_ID
  const clientSecret = (config.googleOauthClientSecret as string) || process.env.GOOGLE_OAUTH_CLIENT_SECRET
  const redirectUri = (config.googleOauthRedirectUri as string) || process.env.GOOGLE_OAUTH_REDIRECT_URI
  return { clientId, clientSecret, redirectUri }
}

export async function getDriveClient() {
  const { clientId, clientSecret, redirectUri } = getOauthCredentials()

  const { token: refreshToken } = await readStoredRefreshToken()

  if (clientId && clientSecret && refreshToken) {
    const auth = new google.auth.OAuth2(clientId, clientSecret, redirectUri)
    auth.setCredentials({ refresh_token: refreshToken })
    // Google sometimes rotates the refresh token — persist it automatically
    // so the stored token never goes stale and no manual .env edit is needed.
    auth.on('tokens', (tokens: any) => {
      if (tokens?.refresh_token) {
        saveDriveRefreshToken(tokens.refresh_token).catch(() => {})
      }
    })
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

export async function getDriveAuthSource(): Promise<'db' | 'env' | 'service-account' | 'none'> {
  const { clientId, clientSecret } = getOauthCredentials()
  const { token, source } = await readStoredRefreshToken()
  if (clientId && clientSecret && token && source) return source
  if (process.env.GOOGLE_SERVICE_ACCOUNT_JSON) return 'service-account'
  return 'none'
}

export async function uploadToDrive(fileBuffer: Buffer, fileName: string, mimeType: string, folderId?: string) {
  const drive = await getDriveClient()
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
  const drive = await getDriveClient()
  const res = await drive.about.get({ fields: 'storageQuota' })
  return res.data?.storageQuota || null
}
