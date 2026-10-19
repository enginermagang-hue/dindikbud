import { google } from 'googleapis'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  }

  const query = getQuery(event)
  const code = query.code as string
  if (!code) {
    throw createError({ statusCode: 400, statusMessage: 'Missing code' })
  }

  const config = useRuntimeConfig()
  const clientId = (config.googleOauthClientId as string) || process.env.GOOGLE_OAUTH_CLIENT_ID
  const clientSecret = (config.googleOauthClientSecret as string) || process.env.GOOGLE_OAUTH_CLIENT_SECRET
  const redirectUri = (config.googleOauthRedirectUri as string) || process.env.GOOGLE_OAUTH_REDIRECT_URI

  const oauth2 = new google.auth.OAuth2(clientId, clientSecret, redirectUri)
  const { tokens } = await oauth2.getToken(code)

  return {
    refresh_token: tokens.refresh_token || null,
    access_token: tokens.access_token || null,
    expiry_date: tokens.expiry_date || null,
    note: 'Simpan refresh_token ke env GOOGLE_OAUTH_REFRESH_TOKEN lalu restart server.',
  }
})
