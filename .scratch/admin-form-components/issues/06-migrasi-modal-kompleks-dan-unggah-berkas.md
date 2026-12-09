# 06: Migrasi modal kompleks dan unggah berkas

**What to build:** Enam modal bervolume besar dipindahkan ke komponen bersama, termasuk komponen unggah berkas baru yang membungkus unggah Preline: foto galeri, unggah galeri, agenda, pengumuman, pengaturan slider, dan slider. Setelah tiket ini, pola unggah gambar dan lampiran seragam di seluruh modal admin.

**Blocked by:** 05 (Migrasi modal sederhana).

**Status:** done

- [x] Komponen unggah berkas mendukung mode satu dan banyak berkas, jenis berkas yang diterima, ukuran maksimum, pratinjau, progres unggah, penghapusan berkas, dan pesan kesalahan; menginisialisasi Preline sendiri setelah komponen terpasang.
- [x] Enam modal memakai shell modal, field, input/textarea/select, toggle, input tag, unggah berkas, dan baris aksi bersama.
- [x] Tidak ada lagi salinan markup `hs-overlay`, markup `data-hs-file-upload`, maupun class kontrol mentah di keenam file tersebut.
- [x] Perilaku per modal tidak berubah: `open(row?)` mengisi data termasuk berkas yang sudah tersimpan, payload simpan tetap sama, event `saved` tetap terkirim, modal tertutup setelah simpan.
- [x] Unggah berkas yang gagal menampilkan pesan kesalahan di dalam modal, bukan di konsol saja.
- [x] Semua modal ikut menyesuaikan diri pada mode gelap.
- [ ] Smoke manual per modal: buka tambah, unggah satu gambar, isi field, simpan; buka edit dengan berkas tersimpan, ganti berkas, simpan; hapus berkas sebelum simpan. — belum dijalankan agen (dev server dijalankan manual oleh pengguna sesuai `AGENTS.md`); perlu konfirmasi pengguna.
- [x] `npm run test:nuxt` hijau dan typecheck hijau.

## Comments

### Komponen baru: `AdminFormUpload`

`app/components/admin/form/Upload.vue` membungkus `data-hs-file-upload` milik Preline, bukan menggantikannya. Kontraknya:

| Prop | Default | Keterangan |
|---|---|---|
| `accept` | – | diteruskan ke `acceptedFiles` Preline |
| `maxSizeMb` | `5` | `maxFilesize` Preline + `maxMB` saat unggah |
| `multiple` | `false` | `singleton: !multiple` |
| `maxFiles` | `0` | 0 = ikut `multiple` (1 atau 20) |
| `hint` | `''` | teks bantuan; bila kosong diturunkan dari `accept`/`maxSizeMb` |
| `dropLabel` | `'Seret berkas…'` | teks utama dropzone, sekaligus `aria-label` tombol varian `button` |
| `variant` | `'dropzone'` | `button` untuk tombol bulat kecil (foto pejabat) |
| `previewLayout` | `'list'` | `grid` untuk galeri banyak gambar |
| `disabled` | `false` | menonaktifkan pemicu |

`v-model` berupa `UploadedFile[]`. Event: `uploaded`, `error`, `remove`. Expose: `reset()`, `pick()`, `uploaderId`.

Empat keputusan penting:

1. **Polling Preline dipusatkan di sini.** Sebelumnya `GaleriAlbumModal`, `DasarHukumModal`, dan `StrukturPejabatModal` masing-masing menjalankan `setInterval(syncX, 700)` yang membaca `$hsFileUploadCollection`. Sekarang hanya komponen unggah yang melakukannya; tiga modal itu tidak lagi punya timer.
2. **Berkas lama tetap terlihat saat edit.** Preline hanya merender berkas yang ia unggah sendiri, sehingga pratinjau cover/foto yang sudah tersimpan hilang begitu modal dibuka. Komponen mencatat `uploadedIds` hasil unggah sesi ini dan merender sisanya sebagai daftar "berkas lama" dengan tombol hapus sendiri (`existingFiles`). Ini yang membuat test `AdminGaleriAlbumModal > fills the album and shows the cover preview` tetap bermakna.
3. **`url` hasil unggah ikut disimpan.** `UploadedFile.url` diisi dari `contentLink || downloadLink || viewLink || /api/media/:id` agar `DasarHukumModal` tetap mengirim `file_url` yang bisa dibuka publik, bukan hanya id.
4. **`data-allow-mismatch="class"` pada pemicu**, karena Preline menambahkan `.dz-clickable` saat autoInit dan itu memicu peringatan hidrasi.

`app/utils/file-size.ts` menyediakan `formatFileSize()` untuk label ukuran di daftar berkas lama dan di `DasarHukumModal`.

### Modal yang dimigrasikan

| Berkas | Shell | Unggah | Catatan |
|---|---|---|---|
| `GaleriPhotoModal.vue` | `md` | – | metadata foto + 3 toggle; `isPenulis` menyembunyikan status/toggle |
| `GaleriUploadModal.vue` | `lg` | `multiple`, `image/*`, max 20 | metadata massal, payload `photos[]` |
| `AgendaModal.vue` | `lg` | PDF tunggal | warna kalender tetap tombol kecil, checklist pakai `Tags` |
| `PengumumanModal.vue` | `xl` | multi `.pdf/.doc/.xls`, max 5 | dua kolom; `Actions` di kolom kanan (bukan footer) |
| `SliderSettingsModal.vue` | `md` | – | enam angka + select + toggle; payload tetap string |
| `SliderModal.vue` | `lg` | gambar tunggal | posisi teks → `OptionCards`, status → `Toggle` |
| `PpidPermohonanModal.vue` | `md` | – | **modal ke-17** yang disebut spec; lihat catatan di bawah |

`PpidPermohonanModal` tidak disebut di daftar tiket awal, tetapi ia satu-satunya modal admin yang masih menyimpan salinan `hs-overlay` setelah tiket 05. Karena spec menyebut 17 modal dan tiket 09 mensyaratkan nol salinan, modal ini dimigrasikan sekarang. Detail permohonan tetap hanya-baca; hanya status dan catatan yang bisa diubah, payload `{ status, note }` tidak berubah.

### Keputusan lain

1. **`AdminFormSelect` menerima `null`.** `v-model="albumId"` bertipe `number | null` (opsi "Tanpa Album" ber-`value: null`). `defineModel` diperlebar ke `string | number | null`.
2. **`AdminFormInput` mengosongkan angka ke `null`, bukan `0`.** Dengan `v-model.number`, mengetik lalu menghapus isi input tidak lagi memaksa nilai jadi `0`. Ini juga menghapus kebutuhan cast `as any` di modal.
3. **`AdminFormActions` bisa dipakai di dalam body.** `PengumumanModal` menaruh baris aksi di kolom kanan grid, bukan slot footer, karena desainnya memang dua kolom penuh.
4. **Toast lokal dipertahankan.** `PengumumanModal` dan `SliderSettingsModal` punya toast sendiri; keduanya hanya diganti ke token tema (`bg-[var(--text)] text-[var(--surface)]`, pasangan `dark:` untuk banner status).
5. **`AdminFormUpload` menerima `class` dari pemanggil.** `StrukturPejabatModal` memakai `class="absolute right-0 bottom-0"` untuk menempelkan tombol kamera di pojok avatar; komponen tidak memasang `inheritAttrs: false` sehingga class jatuh ke elemen akar.

### Verifikasi

- `npx vitest run --project nuxt test/nuxt/components/AdminUploadModals.spec.ts` → 19 passed.
- `npm test` → 9 files, 108 tests passed, exit 0.
- `npx nuxt typecheck` → exit 0, tanpa error TS.
- Pemeriksaan statis: `Select-String` untuk `hs-overlay`/`data-hs-file-upload` di `app/components/admin/*Modal.vue` → hanya `Modal.vue` (shell bersama). `triggerBtn`/`closeBtn`/`setInterval` hanya tersisa di `Modal.vue`.
- Pemeriksaan statis: `bg-white|bg-slate-|text-slate-|border-slate-` di `app/components/admin/*Modal.vue` → nol.
- Sisa `data-hs-file-upload` di seluruh repo hanya ada di `BeritaForm.vue` dan `LayananForm.vue`, keduanya jadwal tiket 08.
