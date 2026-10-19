# Plan: Website Dinas Pendidikan (Nuxt 4)

## Ringkasan
Website resmi Dinas Pendidikan dengan frontend publik (profil, berita, layanan, galeri, agenda, dll.) dan panel admin CMS, mendukung 2 bahasa (ID/EN), integrasi sosial media, disimpan di Turso (SQL) + Google Drive (file), di-deploy ke Vercel.

## Keputusan Teknis
| Area | Pilihan |
|------|---------|
| Framework | Nuxt 4 (Vue 3, TypeScript) |
| Styling | Tailwind CSS v4 + Preline UI |
| Database | Turso (libSQL) + Drizzle ORM |
| Storage | Google Drive API (service account) |
| Auth | nuxt-auth-utils (session cookie) + users di Turso (role: superadmin/editor) |
| i18n | @nuxtjs/i18n — default ID (root), EN di /en/ |
| Sosmed | Fetch via API (IG Graph, YouTube Data v3, FB Graph) + cache Nitro 1 jam |
| Hosting | Vercel |
| Editor konten | Tiptap (HTML) |
| Tabel admin | TanStack Table (Vue) |
| SEO | @nuxtjs/seo + sitemap |

## Struktur Direktori
```
app/            # pages, components, layouts, middleware, plugins, composables
server/         # api routes, db schema, utils
i18n/locales/   # id.json, en.json
shared/types/
drizzle/        # migrations
```

## Skema Database (Turso)

Tabel:

- `users`: id PK autoincrement, email unique not null, password_hash not null, name not null, role not null default 'editor' (superadmin|admin|editor), created_at, updated_at.
- `kategori`: id PK autoincrement, name_id not null, name_en, slug unique not null, created_at, updated_at. (kategori berita)
- `berita`: id PK, slug unique not null, title_id not null, title_en, excerpt_id, excerpt_en, content_id not null, content_en, cover_image_id, category_id FK→kategori.id (nullable), status not null default 'draft', author_id FK→users.id, published_at, created_at, updated_at.
- `pengumuman`: id PK, title_id not null, title_en, content_id not null, content_en, status default 'draft', published_at, created_at, updated_at.
- `layanan`: id PK, slug unique not null, title_id not null, title_en, description_id, description_en, content_id, content_en, icon, "order" default 0, created_at, updated_at.
- `pengaduan`: id PK, ticket_no unique not null, name not null, email not null, phone, subject not null, message not null, status default 'baru' (baru|diproses|selesai|ditolak), response, created_at, updated_at.
- `galeri_albums`: id PK, title_id not null, title_en, description_id, cover_image_id, created_at.
- `galeri_fotos`: id PK, album_id FK→galeri_albums.id, drive_file_id not null, caption_id, caption_en, created_at.
- `agenda`: id PK, title_id not null, title_en, description_id, description_en, location, start_at not null, end_at, created_at, updated_at.
- `downloads`: id PK, title_id not null, title_en, category, drive_file_id not null, file_name, mime_type, size, created_at.
- `faq`: id PK, question_id not null, question_en, answer_id not null, answer_en, "order" default 0, created_at.
- `profil`: id PK, key unique not null (visi,misi,sejarah,struktur,tugas_fungsi), value_id, value_en, updated_at.
- `settings`: id PK, key unique not null, value, updated_at.
- `audit_log`: direncanakan, belum diimplementasi.

## Integrasi Preline UI
- Install `preline` + tailwind.
- Tambahkan plugin Preline ke Tailwind config.
- Client plugin memanggil `HS.initComponents()` setelah setiap navigasi.

## Google Drive Storage Flow
Upload → server route `/api/upload` → simpan file ke folder Drive (service account) → set permission "anyone can view" → simpan `fileId` di DB → render thumbnail via `https://drive.google.com/thumbnail?id=ID&sz=w800`.

## Fase Pengembangan

### Fase 1 — MVP Public Site
1. Scaffold Nuxt 4 + Tailwind + Preline + i18n + Drizzle + Turso
2. Layout (header, footer, nav responsif, language switcher)
3. Home (hero, berita terbaru, agenda, feed sosmed)
4. Profil Dinas (visi misi, sejarah, struktur, tugas fungsi)
5. Berita & Pengumuman (list + detail, pagination, kategori)
6. Layanan Publik (list + detail)
7. Galeri (album + lightbox)
8. Agenda/Kegiatan (list + kalender)
9. Download Center
10. FAQ
11. Kontak & Lokasi (Google Maps)
12. Integrasi sosmed feeds (IG, YT, FB)
13. SEO + sitemap + robots

### Fase 2 — CMS Admin + Interaksi
1. Auth (login, session, role middleware)
2. Admin dashboard (stats)
3. CRUD: berita, pengumuman, layanan, galeri, agenda, downloads, faq, profil
4. Media manager (upload ke Drive)
5. Pengaduan masyarakat (form publik + admin panel + tracking tiket)
6. PPID & Transparansi (anggaran, laporan kinerja)
7. Newsletter/subscribe (opsional)

### Fase 3 — Polish
1. Pencarian global
2. Data sekolah & statistik
3. Beasiswa, program/kebijakan
4. Prestasi, mitra
5. Zona Integritas/WBK
6. Aksesibilitas audit
7. Performa & tests

## Fitur Tambahan yang Disarankan
PPDB, Data Sekolah, Beasiswa, Program/Kebijakan, Download Center, FAQ, Prestasi, Mitra, PPID (wajib UU KIP), Transparansi Anggaran, Laporan Kinerja, Zona Integritas/WBK, Newsletter, pencarian global.

## Variabel Lingkungan
`TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`, `GOOGLE_SERVICE_ACCOUNT_JSON` (base64), `DRIVE_FOLDER_ID`, `INSTAGRAM_ACCESS_TOKEN`, `INSTAGRAM_USER_ID`, `YOUTUBE_API_KEY`, `YOUTUBE_CHANNEL_ID`, `FACEBOOK_ACCESS_TOKEN`, `FACEBOOK_PAGE_ID`, `NUXT_SESSION_PASSWORD`, `NUXT_PUBLIC_SITE_URL`.

## Pertanyaan Terbuka
1. Nama resmi dinas & wilayah (branding/logo placeholder)?
2. Data sekolah perlu dikelola (Fase 3)?
3. Bahasa default Indonesia di root (prefix /en/) — setuju?
4. Pencarian global di MVP atau Fase 3?

## Catatan
- User memilih Preline UI (bukan Nuxt UI) — gunakan markup Preline + Tailwind.
- Permission OpenCode menolak `npm run dev/build` dan `npx nuxt build` — jalankan manual oleh user.
- Implementasi bertahap, mulai Fase 1.