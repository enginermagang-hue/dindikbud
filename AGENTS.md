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
- Test: `npm test` (all projects), `npm run test:unit` (node env, `test/unit/`), `npm run test:nuxt` (nuxt env, `test/nuxt/`), `npm run test:watch`
- No linter is configured; rely on tests + typecheck
- `npx nuxt typecheck` needs a raised heap on this repo: `$env:NODE_OPTIONS="--max-old-space-size=8192"`

## Architecture
- Nuxt 4, `srcDir: app/`. API routes in `server/api/`, schema in `server/db/schema.ts`
- Tailwind v4 CSS-first (`app/assets/css/main.css`); no `tailwind.config`; Preline via `@source` in CSS plus `app/plugins/preline.client.ts`. UI is Preline markup + Tailwind (not Nuxt UI)
- i18n: default `id` at root, `en` under `/en/` (`prefix_except_default`); locale files at root `i18n/locales/{id,en}.json` (single source—`app/i18n/locales` was removed)
- Language auto-switch: `server/middleware/locale-detect.ts` maps visitor country (CDN header or `geoip-lite`) to `id`/`en`, redirects `/` -> `/en` for non-Indonesian visitors, and stores the choice in the `i18n_redirected` cookie. Module `detectBrowserLanguage` is off so there is only one redirect source. `app/app.vue` calls `useLocaleHead` for `<html lang>`, hreflang, canonical, and og:locale.
- Bilingual content: tabel `translations` (entity, entity_id, field, locale, value) menyimpan teks Inggris per field. Tiap endpoint publik memanggil `applyTranslations()`/`applyKeyValueTranslations()`/`applyCategoryTranslations()` dari `server/utils/i18n-content.ts`; locale ditentukan `resolveContentLocale()` (query `?locale=` -> cookie `i18n_redirected` -> Referer `/en` -> `id`). Request dari `/admin` selalu `id` agar editor tidak menimpa konten asli. Field yang boleh diterjemahkan: `TRANSLATABLE_FIELDS`. API admin: `GET/PUT /api/admin/translations`; UI di `/admin/terjemahan` (komponen `AdminTranslationPanel`). Field tanpa terjemahan otomatis memakai teks Indonesia.
- DB: Turso/libSQL + Drizzle; singleton `useDb()` in `server/utils/db.ts` uses `drizzle({ client, schema })`
- Files: Google Drive via `server/utils/drive.ts`; prefers OAuth2 refresh token (DB `settings.google_drive_refresh_token` first, `.env` fallback), falls back to service-account JSON (raw or base64); uploads are made public-read; thumbnails via `driveThumbnailUrl`
- Auth: `nuxt-auth-utils` session cookie; `NUXT_SESSION_PASSWORD` must be ≥32 chars; roles `superadmin|admin|editor`; guard in `app/middleware/auth.ts`
- Social feeds: `server/api/social/*` use `defineCachedEventHandler` (1h cache)

## Gotchas
- Always access DB through `useDb()`; never instantiate a second client
- Edit root `i18n/locales`; `app/i18n/locales` no longer exists
- Date/number formatting outside setup must use `dateLocaleTag()` from `app/utils/i18n-runtime.ts` (auto-imported) so `/en` pages do not render Indonesian months
- Preline needs `HSStaticMethods.autoInit()` after navigation (plugin handles it)
- Google service account JSON may be raw JSON or base64; OAuth connect at `/api/auth/google-drive` auto-saves refresh token to DB (no .env edit/restart); reconnect via admin Sosmed page
- `.env` is gitignored; `.env.example` is the template—never commit secrets
- Schema changes need `npx drizzle-kit push` (no migration files in repo); run `npx nuxt prepare` after dependency/config changes
- Jangan menambah `?locale=` di `useFetch` halaman publik: cookie `i18n_redirected` sudah membawa locale ke request API (SSR lewat middleware, client lewat cookie browser)
- Tests live in `test/unit/` (node env) and `test/nuxt/` (nuxt env); a file belongs to exactly one project, so `@nuxt/test-utils/runtime` helpers only work under `test/nuxt/`

## Agent skills

Engineering skills from `mattpocock/skills` are vendored under `.agents/skills/` (project) and `~/.agents/skills/` (global). Lockfile: `skills-lock.json`. Update with `npx skills@latest update -p` / `-g`.

Three skills from `obra/superpowers` v7.0.2 are vendored the same way but are **not** in `skills-lock.json` (so `skills@latest update` will not touch them): `verification-before-completion`, `receiving-code-review`, `systematic-debugging`. Each carries an `UPSTREAM.md` with tag, commit SHA, and local modifications. The superpowers *plugin* is deliberately not installed — see `docs/adr/0004-superpowers-partial-vendor.md`. Do not add the `superpowers:` prefix to skill references; IDs here are bare names.

### Issue tracker

Local markdown in `.scratch/`. One feature per directory: spec at `.scratch/<feature-slug>/spec.md`, tickets at `.scratch/<feature-slug>/issues/<NN>-<slug>.md`. Full conventions: `docs/agents/issue-tracker.md`.

### Triage labels

`Status:` values: `new`, `needs-info`, `accepted`, `in-progress`, `done`, `out-of-scope`, `duplicate`.

### Domain docs

`GLOSSARY.md` at repo root holds domain vocabulary; `docs/adr/` holds ADRs. Read the glossary before naming anything, and the ADRs for the area you touch. Consumer rules: `docs/agents/domain.md`.

### Commands

Global: `/grill` (grill-with-docs), `/grill-only` (grill-me), `/handoff`, `/debug`, `/research`, `/wizard`, `/verify` (verification-before-completion), `/receive-review` (receiving-code-review).
Project: `/ask`, `/spec`, `/tickets`, `/implement`, `/review`, `/arch`.

Most of these skills set `disable-model-invocation: true`, so they are not auto-advertised — invoke them by ID with `@skill-id` or through the commands above.
