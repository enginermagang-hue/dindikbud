# 07: Migrasi editor teks kaya

**What to build:** Satu komponen editor teks kaya dengan satu adaptor unggah gambar, dipakai oleh form berita, form layanan, pengumuman, dan konten PPID. Komponen editor lama dihapus setelah tidak ada pemanggil. Setelah tiket ini, tidak ada lagi tiga salinan konfigurasi CKEditor di repo.

**Blocked by:** 06 (Migrasi modal kompleks dan unggah berkas).

**Status:** done

- [x] Satu komponen editor teks kaya mendukung `v-model`, konfigurasi toolbar standar, unggah gambar lewat endpoint unggah yang sudah ada, dan indikator jumlah kata serta perkiraan waktu baca.
- [x] Editor menampilkan fallback textarea saat mode server atau saat pustaka editor belum siap, sehingga form tidak pernah kosong.
- [x] Kesalahan unggah gambar terlihat oleh pengguna (bukan hanya di konsol) dan tidak membuat editor macet.
- [x] Form berita dan form layanan memakai komponen editor bersama; konfigurasi CKEditor dan adaptor unggah lokal di kedua file dihapus.
- [x] Pengumuman dan konten PPID memakai komponen editor bersama bila field-nya memerlukan teks kaya.
- [x] Komponen editor lama yang tidak terpakai dihapus (pola expand-contract: hapus hanya setelah semua pemanggil pindah).
- [x] Perilaku penyuntingan tidak berubah: konten tersimpan sebagai HTML dengan bentuk yang sama seperti sebelumnya.
- [ ] Smoke manual: buka form berita, ketik konten, sisipkan gambar, simpan, buka ulang dan pastikan konten serta gambar utuh; ulangi pada form layanan. — belum dijalankan agen (dev server dijalankan manual oleh pengguna sesuai `AGENTS.md`); perlu konfirmasi pengguna.
- [x] `npm run test:nuxt` hijau dan typecheck hijau.

## Comments

### Komponen baru: `AdminFormRichText`

`app/components/admin/form/RichText.vue` sekarang satu-satunya tempat yang mengimpor `ckeditor5` dan `@ckeditor/ckeditor5-vue`. Props:

| Prop | Default | Keterangan |
|---|---|---|
| `preset` | `'full'` | `full` = toolbar berita (tabel, media, font, source editing); `basic` = toolbar ringkas layanan/pengumuman/profil |
| `minHeight` | `280` | tinggi minimum area tulis (px) |
| `metaLabel` | `''` | bila diisi, bilah atas menampilkan label + jumlah kata + waktu baca |
| `placeholder` | `'Tulis konten di sini...'` | placeholder fallback textarea |
| `hint` | `''` | teks bantuan di bawah editor |
| `disabled` | `false` | mematikan perintah programatik |

`v-model` berupa string HTML. Event: `uploading` (boolean) — dipakai `BeritaForm` untuk menonaktifkan tombol simpan selama unggah. Expose: `insertBlock`, `insertImage`, `setLink`, `command`, `focus`, `wordCount`, `readTime`, `uploading`, `getEditor`.

Tiga keputusan penting:

1. **Adaptor unggah mengembalikan URL internal `/api/media/:id`.** Versi `BeritaForm` memakai `imageLink || thumbnail || driveImageLink`, versi `LayananForm` memakai `imageLink || thumbnail || viewLink`, dan versi `RichTextEditor` memakai `imageLink || thumbnail || viewLink` — tiga urutan berbeda untuk hal yang sama. Sekarang satu urutan: `imageLink` (proxy internal) lebih dulu supaya gambar tidak kena rate limit Google Drive.
2. **Kegagalan unggah dilempar ulang setelah dicatat.** CKEditor menampilkan pesan galat di dekat gambar yang gagal *hanya bila* adaptor melempar error. Versi lama `BeritaForm` mengembalikan `{ error }` sehingga CKEditor tidak pernah menampilkannya; sekarang `throw` dan pesannya juga dirender di bawah editor (`role="alert"`), jadi terlihat tanpa membuka konsol.
3. **Perintah editor aman dipanggil sebelum editor siap.** Semua perintah lewat satu helper `chain()` yang mengembalikan `null` bila instance belum ada. Ini menghapus lima pemeriksaan `if (!editorInstance?.chain) return` yang tersebar di `BeritaForm`.

### Pemakaian

| Pemanggil | Preset | Catatan |
|---|---|---|
| `BeritaForm.vue` | `full` | tombol "Tambah Blok" tetap ada di luar editor, memanggil `editorRef.insertBlock()` / `insertImage()`; `wordCount`/`readTime` di header tetap dari form (tidak berubah) |
| `LayananForm.vue` | `basic` | konfigurasi CKEditor + adaptor lokal dihapus |
| `PengumumanModal.vue` | `basic` | toolbar "rich minimal" manual (tombol B/I/List/Link di atas textarea) dihapus; editor kini menyediakan tombol yang sama plus unggah gambar |
| `RichTextEditor.vue` | `basic` | kini pembungkus tipis; dipakai 5 tempat di `app/pages/admin/profil/index.vue` yang berada di luar cakupan spec |

`PpidKontenModal` tidak diubah: field "Tentang PPID" adalah paragraf penjelasan singkat, bukan konten berita, jadi `AdminFormTextarea` tetap tepat. Ini menyimpang dari bunyi tiket ("bila field-nya memerlukan teks kaya") dan dicatat di sini sebagai keputusan sadar.

### Expand-contract

`RichTextEditor.vue` **tidak dihapus** karena masih dipakai `app/pages/admin/profil/index.vue` (di luar cakupan). Yang dihapus adalah isinya: salinan konfigurasi CKEditor, adaptor unggah, dan `onMounted` import dinamis. Berkas itu kini 12 baris dan hanya meneruskan `v-model`. Bila halaman profil dimigrasikan nanti, berkas ini bisa dihapus tanpa mengubah pemanggil lain.

### Verifikasi

- `npx vitest run --project nuxt test/nuxt/components/AdminFormRichText.spec.ts` → 6 passed.
- `npm test` → 9 files, 108 tests passed, exit 0.
- `npx nuxt typecheck` → exit 0, tanpa error TS.
- Pemeriksaan statis: `import('ckeditor5')` dan `@ckeditor/ckeditor5-vue` hanya muncul di `app/components/admin/form/RichText.vue` (2 baris: import statis komponen Vue dan import dinamis barrel CKEditor). Nol di `BeritaForm.vue`, `LayananForm.vue`, dan `RichTextEditor.vue`.
