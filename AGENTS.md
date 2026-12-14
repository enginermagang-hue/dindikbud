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

## Admin form components

**Aturan: setiap elemen form di `/admin` wajib memakai komponen bersama di `app/components/admin/form/`.** Class kontrol mentah (`border`, `bg-…`, `h-9`, `focus:ring-…`) hanya boleh untuk tata letak (grid, jarak, ukuran wrapper). Jangan menambah `tailwind.config`, `cva`, atau komponen form baru sebelum memeriksa daftar ini.

Satu sumber token: `app/utils/form-styles.ts` (`controlClass`, `textareaClass`, `checkboxClass`, `labelClass`, `buttonClass`, `sectionCardClass`, `actionBarClass`). Warna wajib variabel tema (`--surface`, `--surface-2`, `--border`, `--text`, `--text-secondary`, `--text-muted`); jangan `bg-white`/`slate-*`.

Bayangan bertint pada tombol wajib memakai alpha + varian gelap (`shadow-sm shadow-blue-600/25 dark:shadow-blue-500/20`), **jangan** `shadow-blue-200`. Tailwind v4 meng-compile `shadow-sm` lewat `--tw-shadow-color`, dan tint opaque menghasilkan halo solid 3px — di atas `--surface` gelap itu tampak seperti neon. Cincin fokus punya `dark:focus-visible:ring-blue-500/35` agar tetap terlihat. `secondary`/`ghost`/`link` sengaja tanpa bayangan.

| Komponen | Props utama | Kapan dipakai |
|---|---|---|
| `AdminFormField` | `label`, `hint`, `error`, `required`, `for`, `maxlength`, `length` | Membungkus satu kontrol: label + hint/error + `id`/`aria-describedby` otomatis |
| `AdminFormInput` | `type`, `size` (`sm`/`md`/`lg`), `v-model`, `#prefix`, `#suffix` | Semua input teks/angka/tanggal/waktu/cari. `class` mendarat di wrapper |
| `AdminFormTextarea` | `rows`, `size`, `v-model` | Teks multi-baris (bukan artikel: pakai `AdminFormRichText`) |
| `AdminFormSelect` | `options`, `placeholder`, `size`, `searchThreshold` (default 10), `searchPlaceholder`, `searchNoResultText`, `v-model` (termasuk `.number`) | Dropdown Preline advanced select. `class` untuk lebar mendarat di wrapper `.hs-select`; search muncul otomatis bila opsi > `searchThreshold` (`0` = mati) |
| `AdminFormToggle` | `v-model`, label | Saklar on/off |
| `AdminFormCheckbox` | `v-model`, `value` (untuk model array) | Centang berlabel; tanpa label di tabel pakai `checkboxClass` |
| `AdminFormTags` | `v-model` (array string) | Input tag/chip |
| `AdminFormOptionCards` | `v-model`, `:options` (`OptionCard[]`) | Pilihan berbentuk kartu |
| `AdminFormButton` | `variant` (`primary`/`secondary`/`ghost`/`danger`/`warning`/`link`), `size`, `loading`, `block`, `sizeClass`, `#icon` | Semua tombol aksi form/modal |
| `AdminFormSection` | `title`, `description`, `#header`, `#actions` | Kartu section dalam form panjang |
| `AdminFormGrid` | `cols` | Grid field responsif |
| `AdminFormActions` | — | Baris tombol simpan/batal |
| `AdminFormUpload` | `v-model`, `accept`, `multiple`, `showExisting`, event `uploaded`/`uploading`/`error`/`remove`, expose `pick()`/`reset()` | Unggah berkas (membungkus Preline `data-hs-file-upload`) |
| `AdminFormRichText` | `v-model`, `preset` (`full`/`basic`), `upload-url` | Artikel/HTML (CKEditor); satu-satunya tempat impor `ckeditor5` |
| `AdminModal` | `v-model:open`, `size` | Kerangka modal (Preline overlay memiliki scroll-lock & Escape) |

Bilah aksi halaman shell (`pages/admin/berita/baru.vue`, `berita/[id]/edit.vue`, `layanan/baru.vue`, `layanan/[id]/edit.vue`) juga wajib memakai token tema dan `AdminFormButton`/`AdminStatusBadge`, bukan `bg-white`/`slate-*`. Sticky-nya `top-[var(--admin-topbar-h)]` agar berada tepat di bawah `AdminTopbar` (token yang sama dipakai tinggi topbar), dan `AdminBreadcrumb` tidak diulang karena topbar sudah merendernya.

Satu aksi, satu tempat: tombol simpan/pratinjau/terbit hanya dirender di bilah aksi shell. `BeritaForm`/`LayananForm` tidak boleh punya tombol aksi sendiri — duplikasi lama membuat label berbeda (`Terbitkan` vs `Terbitkan Sekarang`) untuk aksi yang sama. Komponen form memancarkan `update:status` agar badge di shell mengikuti dropdown Status, bukan menunggu respons server.

Aksi destruktif juga milik header shell, bukan panel form: `berita/[id]/edit.vue` menaruh tombol `Hapus` di kluster KIRI sticky bar (dijauhkan dari CTA Terbitkan/Update yang sering diklik cepat) dan wajib memakai `ConfirmDeleteModal`, bukan `confirm()` native. `BeritaForm` tidak menerima prop `canDelete` maupun memancarkan `delete`. Handler hapus tidak boleh menelan error: tampilkan pesan gagal (toast + `error`) dan jangan `navigateTo` saat server menolak. Tombol disembunyikan bagi penulis ketika status berita `published` (server tetap penjaga terakhir lewat 403 di `server/api/berita/[id].delete.ts`).

Indikator simpan harus jujur: `useDraftAutosave` (`app/composables/useDraftAutosave.ts`) menyimpan snapshot ke `localStorage` per id (`berita-draft:{id|new}`), menawarkan pemulihan saat mount, dan memasang `beforeunload`. Jangan menampilkan teks "tersimpan otomatis" tanpa penyimpanan nyata; sebut "tersimpan lokal".

Kolom samping form tidak boleh di-sticky kalau lebih tinggi dari viewport: `position: sticky` hanya menempelkan sisi atas, jadi bagian bawahnya tidak akan pernah bisa dijangkau. Kalau isinya memang banyak, beri rail tinggi terbatas + scroll sendiri (`xl:max-h-[calc(100vh-var(--admin-sticky-offset)-16px)] xl:overflow-y-auto xl:overscroll-contain`) plus kelas `admin-rail-scroll` untuk scrollbar tipis bertoken tema — pola ini dipakai form berita bergaya WordPress. Section panjang yang jarang disentuh memakai `AdminFormPanel` (datar, selalu collapsible, punya `summary` saat tertutup) atau `AdminFormSection` dengan `collapsible` + `:default-open="false"` — jangan menyalin markup disclosure sendiri.

Form berita memakai tata letak ala WordPress (Gutenberg): kanvas datar berisi judul + editor (`AdminFormRichText :framed="false"`) dan sidebar `AdminFormPanel` untuk semua metadata. Panel tidak boleh memuat tombol simpan — aksi tetap satu tempat di sticky bar shell. Jangan menulis angka offset sticky atau ukuran editor secara literal: pakai token `--admin-topbar-h`, `--admin-actionbar-h`, `--admin-sticky-offset`, `--editor-rail-w`, dan `--editor-body-min-h` di `app/assets/css/main.css` agar lebar & tinggi mengikuti viewport. Kanvas tulis sengaja TANPA `max-width` - ia mengisi sisa kolom grid (`1fr`); jangan menambahkan cap px. Ringkasan nilai (`summary`) wajib diisi agar panel tertutup tidak menyembunyikan informasi penting.

Judul berita memakai textarea autoheight Preline: `rows="1"` + `data-hs-textarea-auto-height` + composable `useTextareaAutoHeight` (menutup dua celah plugin: perubahan nilai programatik seperti restore draft/hidrasi, dan resize viewport). Tinggi default ~2 baris diatur CSS `min-height: var(--editor-title-min-h)` (satuan `em`, ikut font 28px -> 32px), BUKAN opsi `defaultHeight` plugin - docs v5.1 memakai atribut `data-hs-default-height` yang tidak dikenal preline 4.2.0 yang terpasang. Autoheight JANGAN dipakai pada textarea di dalam `AdminFormPanel`: panel memakai `v-show` dan `isParentHidden()` Preline tidak mengenali `display: none` biasa, sehingga `scrollHeight` terbaca 0.

CKEditor di mode gelap: `AdminFormRichText` menimpa custom property `--ck-color-*` di dalam `.dark .ck-editor-host` (toolbar, dropdown, panel tautan/gambar, source-editing). Menambah plugin CKEditor yang punya panel baru berarti menambah override di blok itu; jangan menambah CSS CKEditor di `main.css`.

Pengecualian yang disengaja (jangan dimigrasi tanpa alasan baru):
- `<input type="checkbox">` tanpa label di dalam tabel (pilih baris / pilih semua) memakai `:class="checkboxClass"` — sudah token bersama, bukan class lokal.
- `<input type="color">`, `<input type="file">` tersembunyi, dan `<input class="sr-only">` untuk toggle saklar buatan sendiri.
- Checkbox di atas kartu bergradasi gelap (`berita/index.vue`, grid view) memakai class putih lokal agar tetap terlihat; jangan dipakai di tempat lain.
- Toggle segmented view-mode (list/grid/accordion) bukan kontrol form.
- Halaman `admin/profil/index.vue`, `admin/sosmed/index.vue`, dan bagian non-filter `admin/komentar.vue` belum dimigrasi (lihat `.scratch/admin-form-components/spec.md`).

## Admin layout & shared display components

Shell admin dipecah supaya tidak ada markup navigasi yang disalin: `app/layouts/admin.vue` hanya menyusun `AdminSidebar` + `AdminTopbar` + `<slot>`.

| Komponen / modul | Props utama | Kapan dipakai |
|---|---|---|
| `AdminSidebar` | `user`, `counts`, event `logout` | Navigasi utama; mode ciut (rail) di desktop, drawer di mobile |
| `AdminTopbar` | `user`, `counts`, event `logout` | Breadcrumb, pencarian menu, notifikasi, menu akun |
| `AdminNavItem` | `item`, `collapsed`, `open`, `counts` | Satu item menu (dipakai internal `AdminSidebar`) |
| `AdminBreadcrumb` | `crumbs` | Jejak navigasi; di mobile hanya dua segmen terakhir |
| `AdminPageHeader` | `title`, `description`, `crumbs`, `showCrumbs`, slot `actions`/`meta` | Header halaman; breadcrumb diturunkan otomatis bila `crumbs` kosong |
| `AdminStatCard` | `label`, `value`, `hint`, `tone`, slot `icon`/`hint` | Kartu angka ringkas |
| `AdminStatusBadge` | `status`, `tone`, `label`, `labels`, `dot` (`true`/`pulse`) | Badge status; warna dari peta terpusat |
| `AdminEmptyState` | `hasItems`, `noun`, `block`, `resettable`, `title`, `hint` | Keadaan kosong tabel maupun grid |
| `AdminDataTable` | `columns`, `rows`, `rowKey`, `loading`, `card`, `minWidth`, `selectable`, `selected`, `clickable`, `hasItems`, `noun`, `resettable`, `rowClass`, `skeletonRows`, `header`, `headerPadding`, `headerDivided`, `headerClass`, slot `cell-{key}`/`header-{key}`/`empty`/`footer` | Tabel data; struktur & skeleton diurus di sini, isi sel lewat slot. Area `header` otomatis muncul bila slot diisi, dan kartu sengaja tanpa `overflow-hidden` agar popover filter di header tidak terpotong |
| `AdminTablePagination` | `page`, `pageSize`, `total`, `pageSizeOptions` (`v-model` eksplisit) | Kontrol halaman; konversi angka dilakukan manual |

Sumber tunggal struktur menu: `app/composables/useAdminNav.ts` (`adminNavGroups`, `visibleNavGroups`, `isNavActive`, `isNavChildActive`, `isNavItemActive`, `searchNavGroups`, `resolveBreadcrumb`). **Menambah menu cukup di sini** — sidebar, pencarian menu, dan breadcrumb ikut menyesuaikan.

State sidebar: `app/composables/useAdminSidebar.ts` (mode ciut, drawer mobile, grup terbuka, query pencarian) memakai `useState` + cookie agar konsisten antar komponen.

Helper tampilan:
- `app/utils/pagination.ts` (`totalPagesOf`, `pageNumbersOf`, `slicePage`) — logika murni, diuji di `test/unit/pagination.spec.ts`.
- `app/composables/usePagination.ts` — state pagination reaktif (`page`, `pageSize`, `totalPages`, `pageNumbers`, `paged`, `prev`, `next`).
- `app/utils/status.ts` (`resolveStatusTone`, `resolveStatusLabel`, `statusToneClass`, `statusDotClass`, `statusTextClass`) — satu peta status untuk seluruh admin.

Badge sidebar: `GET /api/admin/sidebar-counts` mengembalikan hitungan agregat (`count(*)`) untuk komentar, ulasan, pengaduan, permohonan PPID, dan ajuan layanan. Jangan kembali ke pola "ambil semua baris lalu hitung di klien". `role: penulis` selalu mendapat nol.

Urutan kategori: `POST /api/kategori/reorder` dengan body `{ ids: number[] }` menyimpan seluruh urutan dalam satu request (urutan array menentukan nilai `order` 1..N).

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
