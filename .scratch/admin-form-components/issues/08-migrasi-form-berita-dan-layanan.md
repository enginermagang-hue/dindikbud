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
3. **Label tombol terbit per peran.** `publishLabel` dari `props.initial.status`; penulis melihat "Ajukan Review" (varian `warning`), admin melihat label terbit. Dua tombol (bar bawah + sidebar) tetap ada.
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
