// https://nuxt.com/docs/api/configuration/nuxt-config

import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  compatibilityDate: '2025-01-01',
  devtools: { enabled: true },

  modules: [
    '@pinia/nuxt',
    '@vueuse/nuxt',
    '@nuxt/image',
    '@nuxtjs/i18n',
    '@nuxtjs/seo',
    'nuxt-auth-utils',
  ],

  vite: {
    plugins: [tailwindcss()],
  },

  // Nuxt 4 app dir
  srcDir: 'app/',

  site: {
    url: process.env.NUXT_PUBLIC_SITE_URL || 'http://localhost:3000',
    name: 'Dinas Pendidikan',
  },

  css: ['~/assets/css/main.css'],

  i18n: {
    locales: [
      { code: 'id', language: 'id-ID', name: 'Bahasa Indonesia', file: 'id.json' },
      { code: 'en', language: 'en-US', name: 'English', file: 'en.json' },
    ],
    defaultLocale: 'id',
    strategy: 'prefix_except_default',
    langDir: 'locales',
    lazy: true,
    bundle: {
      optimizeTranslationDirective: false,
    },
  },

  image: {
    // Google Drive thumbnails rendered via direct URLs
  },

  runtimeConfig: {
    // Server-only
    tursoDatabaseUrl: process.env.TURSO_DATABASE_URL || '',
    tursoAuthToken: process.env.TURSO_AUTH_TOKEN || '',
    googleServiceAccountJson: process.env.GOOGLE_SERVICE_ACCOUNT_JSON || '',
    driveFolderId: process.env.DRIVE_FOLDER_ID || '',
    googleOauthClientId: process.env.GOOGLE_OAUTH_CLIENT_ID || '',
    googleOauthClientSecret: process.env.GOOGLE_OAUTH_CLIENT_SECRET || '',
    googleOauthRefreshToken: process.env.GOOGLE_OAUTH_REFRESH_TOKEN || '',
    googleOauthRedirectUri: process.env.GOOGLE_OAUTH_REDIRECT_URI || '',
    instagramAccessToken: process.env.INSTAGRAM_ACCESS_TOKEN || '',
    instagramUserId: process.env.INSTAGRAM_USER_ID || '',
    youtubeApiKey: process.env.YOUTUBE_API_KEY || '',
    youtubeChannelId: process.env.YOUTUBE_CHANNEL_ID || '',
    facebookAccessToken: process.env.FACEBOOK_ACCESS_TOKEN || '',
    facebookPageId: process.env.FACEBOOK_PAGE_ID || '',
    sessionPassword: process.env.NUXT_SESSION_PASSWORD || '',
    // Public
    public: {
      siteUrl: process.env.NUXT_PUBLIC_SITE_URL || 'http://localhost:3000',
      siteName: 'Dinas Pendidikan',
    },
  },

  nitro: {
    // Vercel preset auto-detected
  },

  app: {
    head: {
      title: 'Dinas Pendidikan',
      link: [{ rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' }],
    },
  },
})
