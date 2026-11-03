import { google } from 'googleapis'
import { saveDriveRefreshToken } from '../../utils/drive'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  }
  const role = (session.user as any)?.role
  if (!['superadmin', 'admin'].includes(role)) {
    throw createError({ statusCode: 403, statusMessage: 'Hanya superadmin/admin yang dapat menghubungkan Drive' })
  }

  const query = getQuery(event)
  const code = query.code as string
  if (!code) {
    throw createError({ statusCode: 400, statusMessage: 'Missing code' })
  }
  if (query.error) {
    return sendRedirect(event, `/admin/sosmed?drive=${encodeURIComponent(String(query.error))}`)
  }

  const config = useRuntimeConfig()
  const clientId = (config.googleOauthClientId as string) || process.env.GOOGLE_OAUTH_CLIENT_ID
  const clientSecret = (config.googleOauthClientSecret as string) || process.env.GOOGLE_OAUTH_CLIENT_SECRET
  const redirectUri = (config.googleOauthRedirectUri as string) || process.env.GOOGLE_OAUTH_REDIRECT_URI

  const oauth2 = new google.auth.OAuth2(clientId, clientSecret, redirectUri)
  const { tokens } = await oauth2.getToken(code)

  // Persist refresh token to DB so no manual .env edit + restart is needed.
  // Google only returns refresh_token on first consent (or prompt=consent);
  // if absent, keep the previously stored token.
  if (tokens.refresh_token) {
    await saveDriveRefreshToken(tokens.refresh_token)
    return sendRedirect(event, '/admin/sosmed?drive=connected')
  }
  return sendRedirect(event, '/admin/sosmed?drive=connected_no_refresh')
})
