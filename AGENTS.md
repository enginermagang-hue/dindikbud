# AGENTS.md

## Commands
- Install: `npm install` (postinstall runs `nuxt prepare`)
- Dev server: `npm run dev` (http://localhost:3000) — OpenCode permission denies this; user runs manually
- Build: `npm run build` — also denied; user runs manually
- Preview: `npm run preview`
- Typecheck: `npx nuxt typecheck` (run `npx nuxt prepare` first if `.nuxt/` is missing)
- DB schema push: `npx drizzle-kit push` (uses `.env` Turso URL). For local-only: `$env:TURSO_DATABASE_URL='file:./local.db'; npx drizzle-kit push`
- DB studio: `npx drizzle-kit studio`
- First admin seed: `POST /api/setup` (only when `users` is empty; defaults `admin@mail.com` / `admin123` — change after)
- Layanan demo seed: `POST /api/admin/seed-layanan` (admin/superadmin, idempotent — skips if `layanan` has rows)
- No test suite or linter is configured; rely on typecheck

## Architecture
- Nuxt 4, `srcDir: app/`. API routes in `server/api/`, schema in `server/db/schema.ts`
- Tailwind v4 CSS-first (`app/assets/css/main.css`); no `tailwind.config`; Preline via `@source` in CSS plus `app/plugins/preline.client.ts`. UI is Preline markup + Tailwind (not Nuxt UI)
- i18n: default `id` at root, `en` under `/en/` (`prefix_except_default`); locale files at root `i18n/locales/{id,en}.json` (the `app/i18n/locales` copy is a duplicate—edit root)
- DB: Turso/libSQL + Drizzle; singleton `useDb()` in `server/utils/db.ts` uses `drizzle({ client, schema })`
- Files: Google Drive via `server/utils/drive.ts`; prefers OAuth2 refresh token (DB `settings.google_drive_refresh_token` first, `.env` fallback), falls back to service-account JSON (raw or base64); uploads are made public-read; thumbnails via `driveThumbnailUrl`
- Auth: `nuxt-auth-utils` session cookie; `NUXT_SESSION_PASSWORD` must be ≥32 chars; roles `superadmin|admin|editor`; guard in `app/middleware/auth.ts`
- Social feeds: `server/api/social/*` use `defineCachedEventHandler` (1h cache)

## Gotchas
- Always access DB through `useDb()`; never instantiate a second client
- Edit root `i18n/locales`, not `app/i18n/locales`
- Preline needs `HSStaticMethods.autoInit()` after navigation (plugin handles it)
- Google service account JSON may be raw JSON or base64; OAuth connect at `/api/auth/google-drive` auto-saves refresh token to DB (no .env edit/restart); reconnect via admin Sosmed page
- `.env` is gitignored; `.env.example` is the template—never commit secrets
- Schema changes need `npx drizzle-kit push` (no migration files in repo); run `npx nuxt prepare` after dependency/config changes
