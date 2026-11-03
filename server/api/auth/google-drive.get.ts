import { google } from 'googleapis'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  }
  const role = (session.user as any)?.role
  if (!['superadmin', 'admin'].includes(role)) {
    throw createError({ statusCode: 403, statusMessage: 'Hanya superadmin/admin yang dapat menghubungkan Drive' })
  }
  const config = useRuntimeConfig()
  const clientId = (config.googleOauthClientId as string) || process.env.GOOGLE_OAUTH_CLIENT_ID
  const clientSecret = (config.googleOauthClientSecret as string) || process.env.GOOGLE_OAUTH_CLIENT_SECRET
  const redirectUri = (config.googleOauthRedirectUri as string) || process.env.GOOGLE_OAUTH_REDIRECT_URI

  if (!clientId || !clientSecret) {
    throw createError({ statusCode: 500, statusMessage: 'GOOGLE_OAUTH_CLIENT_ID/SECRET not set' })
  }

  const oauth2 = new google.auth.OAuth2(clientId, clientSecret, redirectUri)
  const url = oauth2.generateAuthUrl({
    access_type: 'offline',
    prompt: 'consent',
    scope: ['https://www.googleapis.com/auth/drive'],
  })
  return sendRedirect(event, url)
})
