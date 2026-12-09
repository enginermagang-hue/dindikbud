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
    optimizeDeps: {
      // Pre-bundle CJS packages so Vite handles their
      // ESM/CJS interop correctly in dev.
      include: [
        'ckeditor5',
        '@ckeditor/ckeditor5-vue',
        '@ckeditor/ckeditor5-editor-classic',
        '@ckeditor/ckeditor5-essentials',
        '@ckeditor/ckeditor5-paragraph',
        '@ckeditor/ckeditor5-heading',
        '@ckeditor/ckeditor5-basic-styles',
        '@ckeditor/ckeditor5-link',
        '@ckeditor/ckeditor5-list',
        '@ckeditor/ckeditor5-block-quote',
        '@ckeditor/ckeditor5-image',
        '@ckeditor/ckeditor5-table',
        '@ckeditor/ckeditor5-indent',
        '@ckeditor/ckeditor5-alignment',
        '@ckeditor/ckeditor5-code-block',
        '@ckeditor/ckeditor5-remove-format',
        '@ckeditor/ckeditor5-special-characters',
        '@ckeditor/ckeditor5-undo',
        '@ckeditor/ckeditor5-font',
        '@ckeditor/ckeditor5-media-embed',
        '@ckeditor/ckeditor5-horizontal-line',
        '@ckeditor/ckeditor5-find-and-replace',
        '@ckeditor/ckeditor5-highlight',
        '@ckeditor/ckeditor5-show-blocks',
        '@ckeditor/ckeditor5-source-editing',
        '@ckeditor/ckeditor5-word-count',
        '@ckeditor/ckeditor5-html-support',
        '@ckeditor/ckeditor5-autoformat',
        '@ckeditor/ckeditor5-utils',
        '@ckeditor/ckeditor5-core',
        '@ckeditor/ckeditor5-engine',
        '@ckeditor/ckeditor5-ui',
        '@vue/devtools-core',
        'chart.js',
        'ckeditor5',
        'dropzone',
        'leaflet',
        'lodash',
        'preline',
        'sortablejs',
        'vue-chartjs',
      ],
    },
  },

  // Nuxt 4 app dir
  srcDir: 'app/',

  site: {
    url: process.env.NUXT_PUBLIC_SITE_URL || 'http://localhost:3000',
    name: 'Dinas Pendidikan',
    language: 'id-ID',
    description: 'Informasi, layanan publik, dan program pendidikan Dinas Pendidikan.',
  },

  // unhead 3 menandai twitter:card sebagai deprecated; biarkan nuxt-seo-utils
  // memakai Open Graph saja agar tidak ada tag/warning twitter yang usang.
  seo: {
    automaticTwitterTags: false,
  },

  // Proyek ini tidak memakai generator OG image (og:image diisi manual lewat
  // useSeoMeta di halaman berita), jadi renderer dan signing secret tidak perlu.
  ogImage: {
    enabled: false,
  },

  css: ['~/assets/css/main.css'],

  i18n: {
    // Wajib agar useLocaleHead() bisa membuat canonical + hreflang absolut.
    baseUrl: process.env.NUXT_PUBLIC_SITE_URL || 'http://localhost:3000',
    locales: [
      { code: 'id', language: 'id-ID', name: 'Bahasa Indonesia', file: 'id.json' },
      { code: 'en', language: 'en-US', name: 'English', file: 'en.json' },
    ],
    defaultLocale: 'id',
    strategy: 'prefix_except_default',
    langDir: 'locales',
    // Deteksi bahasa ditangani server/middleware/locale-detect.ts
    // (negara pengguna -> cookie i18n_redirected) agar tidak ada dua
    // mekanisme redirect yang saling menimpa.
    detectBrowserLanguage: false,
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
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap' },
      ],
    },
  },
})
