# 08: Migrasi form berita dan form layanan

**What to build:** Dua form terbesar di admin (berita dan layanan) dipindahkan ke komponen bersama, termasuk normalisasi warna ke variabel tema agar ikut mode gelap. Ini tiket paling berisiko karena kedua form memuat logika bisnis: autosave, penjadwalan terbit, skor SEO, peran penulis, unggah gambar utama/galeri/lampiran, dan pengaturan lanjutan.

**Blocked by:** 07 (Migrasi editor teks kaya).

**Status:** done

- [x] Form berita memakai kartu section, field, input/textarea/select, checkbox, pemilih kartu berikon, input tag, unggah berkas, editor teks kaya, dan baris aksi bersama.
- [x] Form layanan memakai komponen bersama yang sama untuk seluruh field-nya, termasuk pemilih ikon dan daftar persyaratan/prosedur.
- [x] Tidak ada warna hardcoded (`bg-white`, `slate-*`) yang tersisa di kedua form; keduanya bereaksi benar pada mode gelap.
- [x] Logika bisnis tidak berubah: autosave draf, simpan draf, jadwal terbit, visibilitas publik/privat/berkata sandi, skor SEO dan tombol isi otomatis, label tombol terbit per peran, serta perilaku hapus draf tetap sama.
- [x] Payload yang dikirim ke API tetap berbentuk sama seperti sebelumnya; tidak ada perubahan endpoint.
- [ ] Smoke manual form berita: buat berita baru, unggah gambar utama, tambah galeri dan lampiran, tulis konten, simpan draf, lalu terbitkan; buka edit dan pastikan semua data serta berkas termuat. — belum dijalankan agen (dev server dijalankan manual oleh pengguna sesuai `AGENTS.md`); perlu konfirmasi pengguna.
- [ ] Smoke manual form layanan: buat layanan baru, pilih ikon, isi konten dan persyaratan, simpan; buka edit dan pastikan data termuat. — belum dijalankan agen; perlu konfirmasi pengguna.
- [x] `npm run test:nuxt` hijau dan typecheck hijau.

## Comments

### Perubahan komponen bersama yang dibutuhkan tiket ini

Empat penambahan kecil, semuanya aditif sehingga pemanggil tiket 01–07 tidak berubah:

| Komponen | Tambahan | Alasan |
|---|---|---|
| `AdminFormSection` | slot `header` (menggantikan header standar) | kartu "Publikasi" di form berita punya header gradien merek; tanpa slot ini header harus diduplikasi di luar komponen |
| `AdminFormCheckbox` | prop `value` untuk `v-model` berupa array | daftar "Kategori Detail" memakai checkbox array (`selectedCategories`) |
| `AdminFormUpload` | prop `showExisting` (default `true`) | gambar utama dan lampiran dirender sendiri oleh form, jadi daftar "berkas lama" bawaan harus bisa dimatikan agar tidak dobel |
| `AdminFormUpload` | event `uploading` | form perlu menonaktifkan tombol simpan selama unggahan berjalan; sebelumnya tiap form menebak lewat polling dropzone sendiri |
| `AdminFormButton` | varian `warning`, `link`, dan prop `sizeClass` | tombol "Ajukan Review" (amber), tombol mikro 7×7 panah langkah, dan tautan "Ambil dari judul" |

### Form berita

`app/components/admin/BeritaForm.vue` turun dari 1252 menjadi ~965 baris. Yang dihapus:

- Tiga salinan markup `data-hs-file-upload` (cover, lampiran, galeri) → tiga `AdminFormUpload`.
- Polling `setInterval(..., 300)` yang membaca `$hsFileUploadCollection` untuk ketiga dropzone, plus `getCoverInstance`/`getAttachmentInstance`/`getGalleryInstance` dan `bindCoverListeners` → dihapus; `AdminFormUpload` yang memegang semuanya.
- `CustomUploadAdapter`, konfigurasi CKEditor, `editorConfig`, `onEditorReady` (tiket 07).
- 61 class `bg-white`/`slate-*` → token tema.
- `<style>` 50 baris berisi override CKEditor (sekarang milik `AdminFormRichText`); sisa `<style>` hanya 7 baris untuk `.prose-preview` pratinjau.

Yang dipertahankan persis:

1. **Autosave ringkasan/SEO.** `runAutoFill()` + debounce 1200 ms + badge `excerptAuto`/`seoTitleAuto`/`seoDescriptionAuto` tetap sama; edit manual tetap melepas badge sehingga tidak pernah ditimpa.
2. **Skor SEO.** Rumus 25+25+25+25 (judul ≤60, cover, kategori utama, excerpt) tidak berubah.
3. **Label tombol terbit per peran.** ~~`publishLabel` dari `props.initial.status`; penulis melihat "Ajukan Review" (varian `warning`), admin melihat label terbit. Dua tombol (bar bawah + sidebar) tetap ada.~~ **Digantikan oleh redesign struktural di bawah**: label per peran kini dihitung di shell, dan hanya ada satu set tombol.
4. **Payload.** `buildPayload()` masih mengirim `...form`, `tags` sebagai string koma, `categoryIds`, `attachments[]`, `gallery[]`, dan `scheduledAt` sebagai ISO atau `null`.
5. **Tempel gambar (Ctrl+V).** `onDocumentPaste` tetap memakai jalur unggah manual ke `/api/upload` (bukan Preline), dengan pratinjau objek-URL instan.
6. **Kontrak ke halaman.** `defineExpose({ submitWith, openPreview, uploading, wordCount, readTime })` — `app/pages/admin/berita/baru.vue` dan `[id]/edit.vue` tetap memanggil `formRef.submitWith(...)`/`openPreview()`/`uploading`.

Dua keputusan sadar:

- **`AdminFormUpload` tidak dipakai untuk Ctrl+V.** Preline tidak punya API clipboard; jalur tempel tetap manual lalu hasilnya ditulis ke `form.coverImageId`. `AdminFormUpload` hanya untuk klik/seret.
- **Tips menulis tidak lagi kartu gelap hardcoded (`bg-[#111827]`).** Kartu itu satu-satunya blok gelap permanen di form dan pecah di mode gelap; sekarang `AdminFormSection` bertoken `--surface-2`.

### Form layanan

`app/components/admin/LayananForm.vue` turun dari 683 menjadi ~470 baris. Yang dihapus: konfigurasi CKEditor + `CustomUploadAdapter`, markup `data-hs-file-upload` lampiran, polling `setInterval(syncAttachments, 800)` + `getAttachmentInstance`, `<input type="file">` ikon manual + `onIconFile`, 108 class `bg-white`/`slate-*`, dan `<style>` 43 baris override CKEditor.

Yang dipertahankan: `applyMeta`/`buildMeta` (termasuk konversi `benefits`/`audience` baris↔array dan `legalBasis`/`documents`), `slugify` + watch judul→slug, `moveStep`/`removeStep`, filter langkah kosong saat submit, dan bentuk payload `{ ...form, meta, procedure, attachments }`.

Pemilih ikon tetap tombol kustom (bukan `AdminFormOptionCards`) karena isinya komponen SVG `LayananIcon`, bukan teks — tetapi sekarang memakai `AdminFormButton` dengan `sizeClass="h-11 w-11 px-0"` dan `aria-pressed`, sehingga cincin fokus dan keadaan nonaktifnya seragam.

### Verifikasi

- `npx vitest run --project nuxt test/nuxt/components/AdminContentForms.spec.ts` → 16 passed.
- `npm test` → 11 files, 132 tests passed, exit 0.
- `npx nuxt typecheck` → exit 0, tanpa error TS.
- Pemeriksaan statis: `Select-String 'bg-white|slate-'` di `BeritaForm.vue` dan `LayananForm.vue` → nol hasil.
- Pemeriksaan statis: `data-hs-file-upload` hanya tersisa di `app/components/admin/form/Upload.vue`.
- Test baru mengunci: bentuk payload (berita & layanan), hidrasi mode edit termasuk lampiran/galeri, skor SEO, kontrak tombol per peran, tombol hapus draf, urutan langkah prosedur, slug otomatis, pratinjau, dan tidak adanya `bg-white`/`slate-*` pada HTML ter-render.

### Tindak lanjut: sisa mode gelap di halaman tambah/edit berita (dan layanan)

Tiket 08 hanya memigrasikan **isi form** (`BeritaForm.vue`, `LayananForm.vue`). Shell halaman pembungkusnya masih memakai warna mode terang, sehingga saat mode gelap aktif bagian atas halaman tetap putih. Yang diperbaiki:

| Berkas | Masalah | Perbaikan |
|---|---|---|
| `pages/admin/berita/baru.vue` | bilah aksi `bg-white` + `border-slate-200/80`, breadcrumb `text-slate-*`, tombol `bg-white`, toast `bg-emerald-50` tanpa varian gelap | token tema (`--surface`/`--border`/`--text`), `AdminFormButton`, `AdminStatusBadge`, toast `dark:` |
| `pages/admin/berita/[id]/edit.vue` | sama, plus pill status memakai kelas terang | sama |
| `pages/admin/layanan/baru.vue` | sama | sama |
| `pages/admin/layanan/[id]/edit.vue` | sama | sama |
| `form/RichText.vue` | panel CKEditor (dropdown toolbar, balloon tautan/gambar, tabel, source-editing) tetap putih | override `--ck-color-*` pada `.dark` |
| `form/Tags.vue` | chip `bg-slate-900` (hardcoded, bukan token) | `bg-blue-600` |
| `BeritaForm.vue` | aksen `text-blue-600`/`text-red-600`/`text-emerald-600` tanpa varian gelap | tambah `dark:text-*-400` |

Dua catatan teknis:

1. **Sticky bar pindah ke `top-[64px]`, `z-20`.** Sebelumnya `top-0 z-30`, jadi bilah aksi menutupi `AdminTopbar` (yang juga `sticky top-0 z-30`) saat menggulir.
2. **Breadcrumb tidak diduplikasi.** `AdminTopbar` sudah merender `AdminBreadcrumb`; shell kini hanya menampilkan judul halaman + `AdminStatusBadge`.
3. **CSS CKEditor harus global, bukan `scoped`.** CKEditor merender panel melayang ke `document.body` (`.ck-body-wrapper`), di luar subtree komponen, sehingga `.dark .ck-editor-host :deep(...)` tidak mencapainya. Aman global karena `AdminFormRichText` satu-satunya pemakai CKEditor (dikunci test).

Penjaga regresi baru di `test/unit/admin-form-components.spec.ts`: keempat halaman shell masuk `MIGRATED_PAGES` (tidak boleh ada kontrol mentah) dan daftar `FORM_SHELL_PAGES` (nol `bg-white`/`slate-*`/`bg-gray-*`, wajib `var(--surface)`/`var(--border)`, wajib `AdminFormButton`, tidak boleh `<button ... submitWith`).

Verifikasi: `npm test` → 15 files, 226 tests passed.

### Redesign struktural halaman tambah/edit berita

Setelah mode gelap beres, halaman masih punya masalah struktural (bukan visual). Yang diperbaiki:

| Masalah | Perbaikan |
|---|---|
| Tiga set tombol simpan (sticky bar halaman, footer form, tombol blok di kartu Publikasi) dengan label berbeda (`Terbitkan` vs `Terbitkan Sekarang`) | Hapus footer action bar + tombol blok; satu sumber aksi di sticky bar shell. Prop `publishLabel` dihapus. |
| Badge status di sticky bar tidak mengikuti dropdown Status (hanya berubah setelah respons server) | `BeritaForm` meng-emit `update:status`; shell menyimpan `statusLabel` dari event itu. |
| Indikator "Draft tersimpan otomatis" palsu — `lastSaved` hanya di-set di `submitWith`, tidak ada penyimpanan | `app/composables/useDraftAutosave.ts`: debounce 1.5s ke `localStorage` per id, banner Pulihkan/Buang saat mount, `beforeunload`, baseline `markClean()` agar hidrasi server tidak dianggap ketikan. Label jadi "Belum disimpan"/"Menyimpan…"/"Tersimpan lokal pukul HH:MM". |
| Preview modal buatan tangan: tanpa focus trap/Escape/scroll lock | Ganti ke `AdminModal` (`size="xl"`). |
| Kolom kanan `sticky top-[80px]` tertutup topbar 64px + action bar 64px | `top-[136px]`. |
| Permalink `Edit`/`Salin` tanpa handler (dan `Edit` mustahil: server selalu `slugify(body.title)`) | Keduanya dihapus. |
| Counter `x/150` tidak di-enforce | `maxlength="150"` pada textarea judul. |
| Label destruktif "Hapus Draft" muncul untuk berita published | "Hapus Berita", dipindah ke kartu Publikasi. |
| Header Publikasi bergradien hardcoded menyimpang dari `AdminFormSection` | Header standar + ikon + `AdminStatusBadge` status live. |
| `DOT_COLORS` memakai `bg-gray-500` | token `bg-[var(--text-muted)]`. |
| `statusDotClass.neutral` memakai `bg-slate-400` (melanggar aturan token saat dirender di badge form) | `bg-[var(--text-muted)]`. |
| Toast disalin 3x dengan `setTimeout` tak dibersihkan | `app/components/admin/Toast.vue` (`v-model:open`, tone, auto-hide dengan cleanup). |

Kontrak payload **tidak berubah**: `buildPayload()` utuh, dua tes bentuk payload tetap hijau.

Penjaga regresi baru:

- `test/unit/admin-form-components.spec.ts` — `BeritaForm` tidak boleh punya tombol aksi simpan sendiri dan wajib memancarkan `update:status`.
- `test/nuxt/components/DraftAutosave.spec.ts` — simpan debounce, pemulihan, tidak menimpa draft yang belum diputuskan, `clear`, `discard`.
- `test/nuxt/components/AdminContentForms.spec.ts` — emit `update:status`, label "Hapus Berita", hidrasi server tidak menulis draft lokal.

Verifikasi: `npm test` → 16 files, 254 tests passed.

### Rebalance kolom kanan form berita

Masalah: seluruh kolom kanan dibungkus satu container `sticky`, tingginya ~1960px sementara area tersedia ~764px (viewport 900px). Bagian bawah rail tidak pernah bisa dijangkau — bukan sekadar tidak rapi.

| Masalah | Perbaikan |
|---|---|
| Rail kanan ~1960px, `sticky` memotong isi | SEO & Preview + Pengaturan Lanjutan keluar dari grid → baris full-width di bawah (`lg:grid-cols-2`). Rail kini hanya Publikasi + Gambar Utama + Tips ≈ 700px. |
| "Kategori Utama" (radio, `categoryId`) dan "Kategori Detail" (checkbox, `categoryIds`) mengatur hal yang sama | Dilebur ke satu kartu "Kategori Utama"; checkbox pindah ke disclosure ringan "Kategori Tambahan" (`aria-expanded`, default tertutup). Dua field payload tetap terpisah. |
| `categoryCount()` menghitung dari `useFetch('/api/berita?status=all&limit=500')` | `/api/kategori` sudah mengembalikan `count` (subquery `COUNT(*)`); fetch 500 baris dihapus. Jumlah tampil di `description` option card dan badge checkbox. |
| Kartu "Tips Menulis" ~190px statis | `AdminFormSection` kini punya prop `collapsible`/`defaultOpen`; Tips jadi disclosure tertutup (~56px). |
| Publikasi tinggi karena field menumpuk satu kolom | Status + Visibilitas sejajar (`AdminFormGrid columns=2`), checkbox komentar/headline satu baris. |
| Header "SEO & Preview" ditulis manual hanya untuk badge skor | `title` + `#actions` milik `AdminFormSection`. |

Grid halaman diubah dari `flex` + `xl:w-[70%]`/`xl:w-[360px]` menjadi `grid xl:grid-cols-[minmax(0,1fr)_360px]`, sehingga rail tidak lagi memaksa lebar sendiri.

Penjaga regresi baru:

- `test/nuxt/components/AdminModalLayout.spec.ts` — `AdminFormSection` default non-interaktif; mode `collapsible` tertutup saat `defaultOpen: false` dan `aria-expanded` berubah saat diklik.
- `test/nuxt/components/AdminContentForms.spec.ts` — teks `SEO & Preview`/`Pengaturan Lanjutan` tidak berada di rail `xl:sticky`.
- `test/unit/admin-form-components.spec.ts` — `BeritaForm` tidak lagi memanggil fetch 500 baris dan memakai `Number(k?.count ?? 0)`; posisi blok metadata setelah rail.

Verifikasi: `npm test` → 16 files, 259 tests passed.

### Layout ala WordPress (Gutenberg) untuk form berita

Setelah rebalance, halaman masih terasa seperti kumpulan kartu, bukan editor. Tata letak diganti ke pola Gutenberg: kanvas datar + sidebar meta box.

| Sebelum | Sesudah |
|---|---|
| Judul & editor di dalam kartu `AdminFormSection` membulat | Kanvas datar: judul `textarea` 32px + baris permalink dengan `border-b`, editor `AdminFormRichText :framed="false"` menyatu dengan kanvas. Kolom tulis tanpa `max-width`: mengisi sisa kolom grid. |
| Rail 360px berisi 3 kartu, harus dijaga < 700px | `aside` selebar `var(--editor-rail-w)`: `xl:sticky xl:top-[var(--admin-sticky-offset)] xl:max-h-[calc(100vh-var(--admin-sticky-offset)-16px)] xl:overflow-y-auto xl:overscroll-contain` + kelas `admin-rail-scroll` - tinggi terbatas, scroll sendiri, batasan tinggi rail hilang. |
| SEO & Lanjutan full-width di bawah grid | Semua metadata jadi panel di sidebar. Tidak ada baris di bawah grid. |
| Panel selalu terbuka | `AdminFormPanel` baru: datar (`border-b`, tanpa radius/bayangan), selalu collapsible, `defaultOpen` default `false`, dan `summary` tampil saat tertutup. Hanya Publikasi terbuka. |
| Section bernama `Kategori Utama`, `Ringkasan / Excerpt`, `SEO & Preview`, `Pengaturan Lanjutan` | `Publikasi`, `Kategori`, `Tag`, `Gambar Utama`, `Ringkasan`, `Galeri Foto`, `SEO`, `Lanjutan`, `Tips Menulis`. |

`AdminFormPanel` sengaja komponen terpisah dari `AdminFormSection` agar 3 pemakai lain (`LayananForm`, `PengumumanModal`, `SliderModal`) tidak berubah perilaku. `AdminFormRichText` mendapat prop aditif `framed` (default `true`).

Yang **tidak** berubah: `buildPayload()`, autosave, kontrak `defineExpose`, dan aturan satu aksi — panel Publikasi tidak memuat tombol simpan.

Penjaga regresi baru:

- `test/nuxt/components/AdminModalLayout.spec.ts` — 4 tes `AdminFormPanel`: tertutup default + summary tampil, terbuka saat diklik + summary hilang, `defaultOpen`, dan tidak memakai chrome kartu (`rounded-xl`/`shadow-sm`).
- `test/nuxt/components/AdminContentForms.spec.ts` — 9 panel dengan urutan judul yang dikunci, semua di dalam `aside` ber-scroll, hanya Publikasi terbuka, summary panel tertutup terbaca.
- `test/unit/admin-form-components.spec.ts` — `BeritaForm` tidak lagi memakai `<AdminFormSection`, memakai `id="berita-judul"` + `:framed="false"`, dan semua panel berada setelah `<aside>`.

Verifikasi: `npm test` → 16 files, 265 tests passed.

### Lebar & tinggi dinamis + scrollbar rail

Layout Gutenberg masih memakai empat angka mati: kanvas `860px`, editor `min-height: 420`, rail `320px`, dan offset sticky `136px`/`152px`. Semuanya tidak ikut menyesuaikan saat topbar, action bar, atau viewport berubah.

| Sebelum | Sesudah |
|---|---|
| Kanvas `max-w-[860px]` | Tanpa batas: kanvas mengisi sisa kolom grid (`minmax(0,1fr)`). Token `--editor-canvas-max` dihapus - awalnya sempat `min(100%, 980px)`, lalu dilepas karena produk meminta lebar dinamis penuh. |
| Editor `min-height: 420` (prop angka) | `min-height="var(--editor-body-min-h)"` = `clamp(320px, calc(100dvh - var(--admin-sticky-offset) - 220px), 760px)` dengan fallback `100vh`. `AdminFormRichText` kini menerima `number` atau `string` dan meneruskan nilainya ke area editable CKEditor lewat `--ck-editor-min-h`. |
| Rail `320px` | `var(--editor-rail-w)` = `clamp(272px, 24vw, 384px)`. |
| Offset sticky `136px`, tinggi `calc(100vh-152px)` | Token `--admin-topbar-h`, `--admin-actionbar-h`, `--admin-sticky-gap` -> `--admin-sticky-offset`. Topbar, kedua action bar shell, dan rail memakai token yang sama. |
| Scrollbar bawaan di rail | Kelas `admin-rail-scroll`: tipis 8px, `color-mix` bertoken tema (ikut mode gelap), thumb menguat saat hover/focus-within, `scrollbar-gutter: stable` agar panel tidak melompat. |

Penjaga regresi: tes baru "sizes the canvas, editor, and rail from viewport tokens instead of fixed pixels" (tidak ada `860px`/`320px`/`136px`/`152px`, wajib token + kelas `admin-rail-scroll`), dan penjaga unit `admin-form-components.spec.ts` diperluas dengan asersi yang sama pada sumber.

Verifikasi: `npm test` → 16 files, 266 tests passed.

### Autoheight judul berita (Preline)

Textarea judul sebelumnya tinggi tetap `rows="2"`: judul 150 karakter terpotong dan harus digulir di dalam kotak kecil. Diganti textarea autoheight Preline.

Temuan penting: docs yang dirujuk (v5.1) BEDA dengan versi terpasang (`preline@4.2.0`).

| | Docs v5.1 | Terpasang 4.2.0 |
|---|---|---|
| Atribut pemicu | `data-hs-textarea-auto-height` | `data-hs-textarea-auto-height` (sama) |
| Tinggi default | atribut `data-hs-default-height="*"` | JSON di nilai atribut: `{"defaultHeight":N}` |

Bukti: `grep hs-default-height` di `node_modules/preline/{dist,src}` = 0 hasil; `core.ts` membaca `getAttribute('data-hs-textarea-auto-height')` lalu `JSON.parse`. Init tidak perlu manual - `HSStaticMethods` mendaftarkan key `textarea-auto-height` dan `app/plugins/preline.client.ts` sudah memanggil `autoInit()` di `onNuxtReady` + tiap `router.afterEach`.

Dua celah plugin ditutup `useTextareaAutoHeight` (composable baru): plugin hanya mendengar event `input`, sehingga tinggi tidak menyesuaikan saat nilai diisi programatik (restore draft, hidrasi halaman edit) dan saat viewport berubah (font judul 28px -> 32px di `lg`). Composable mengirim ulang event `input` (debounce 120ms, jalur publik plugin), bukan memanggil method privat `textareaSetHeight`.

Keputusan lain: tinggi default lewat CSS `min-height: var(--editor-title-min-h)` (`2.5em`) alih-alih opsi `defaultHeight` - opsi itu px tetap dan hanya berlaku saat satu baris, jadi tidak ikut perubahan font; `min-height` juga menghilangkan CLS saat SSR. `overflow-y-auto` dipilih (bukan `overflow-hidden`) sebagai jaring aman bila JS gagal dimuat. Autoheight sengaja TIDAK dipasang di textarea dalam `AdminFormPanel`: panel memakai `v-show`, dan `isParentHidden()` Preline tidak mengenali `display:none` biasa sehingga `scrollHeight` = 0.

Penjaga regresi: 4 tes `test/nuxt/components/TextareaAutoHeight.spec.ts` (ukur ulang saat nilai berubah programatik, saat resize, debounce, cleanup listener) + tes `"makes the title textarea grow with its content" + asersi unit pada markup.

Verifikasi: `npm test` → 17 files, 271 tests passed.

### Aksi hapus pindah ke header edit

Tombol `Hapus Berita` sebelumnya hidup di panel Publikasi (di dalam `BeritaForm`), satu kolom dengan tombol simpan — aksi destruktif berdekatan dengan CTA yang sering diklik cepat, dan satu-satunya tempat admin yang masih memakai `confirm()` native.

| Sebelum | Sesudah |
|---|---|
| `BeritaForm` punya prop `canDelete` + emit `delete` + tombol blok "Hapus Berita" di panel Publikasi | Prop, emit, dan tombolnya dihapus; form hanya berisi field |
| `confirm('Hapus berita ini?')` native | `ConfirmDeleteModal` bersama (`confirmOpen`/`confirmLoading`/`confirmMessage`), konsisten dengan halaman admin lain |
| `remove()` memakai `.catch(() => {})` lalu tetap `navigateTo('/admin/berita')` | Error ditampilkan (`error` + toast nada `error`), modal ditutup, TIDAK navigasi saat server menolak |
| Tombol selalu tampil | Disembunyikan bagi penulis saat status `published` (server tetap 403 di `server/api/berita/[id].delete.ts`) |

Posisi: kluster kiri sticky bar, setelah indikator simpan, dengan pemisah vertikal; label `Hapus` disembunyikan di bawah `sm` (ikon tetap). `AdminToast` kini menerima nada `success`/`error` sehingga kegagalan hapus tidak tampil sebagai centang hijau.

Penjaga regresi: tes `AdminContentForms.spec.ts` diganti menjadi negatif ("never renders a delete action inside the form") — `BeritaForm` tidak memuat teks "Hapus Berita", `$props.canDelete` `undefined`, dan tidak pernah memancarkan `delete`.

Utang yang sengaja dibiarkan: tabel pivot `berita_kategori` (`categoryIds`) ditulis tapi tidak pernah dibaca query mana pun selain form edit — kandidat migrasi data terpisah; slug tidak bisa diedit (perubahan API); `v-html` preview tanpa sanitizer (konsisten dengan `berita/[slug].vue`).
