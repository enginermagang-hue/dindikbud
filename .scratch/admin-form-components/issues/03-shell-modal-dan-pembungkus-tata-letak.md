# 03: Shell modal dan pembungkus tata letak form

**What to build:** Satu shell modal yang menggantikan salinan markup overlay Preline, plus kartu section, grid form responsif, dan baris aksi. Setelah tiket ini, modal baru bisa dibuat dengan mengisi slot judul, isi, dan footer, sementara perilaku buka/tutup, Escape, klik latar, dan penguncian gulir halaman diurus shell.

**Blocked by:** 01 (Token styling dan primitif form).

**Status:** done

- [x] Shell modal menampilkan header (judul dan subjudul opsional), body yang bisa digulir, dan slot footer; mendukung empat ukuran (kecil/sedang/besar/lebar).
- [x] Shell mengekspos antarmuka imperatif `open(data?)` dan `close()` sehingga pola pemanggilan `modal.value?.open(row)` yang dipakai halaman admin tetap bekerja.
- [x] Shell mempertahankan atribut `data-hs-overlay` agar tombol tutup bawaan Preline berfungsi, dan menginisialisasi Preline sendiri (halaman tidak lagi memanggilnya).
- [x] Shell menutup saat tombol Escape ditekan dan saat latar diklik, serta mengunci gulir halaman selama terbuka.
- [x] Kartu section menyediakan slot judul, deskripsi, aksi kanan, dan isi, dengan gaya kartu yang seragam.
- [x] Grid form mendukung satu, dua, atau tiga kolom responsif dengan jarak seragam.
- [x] Baris aksi menyediakan tombol batal dan simpan dengan status loading, pesan error opsional, dan penempatan kanan yang konsisten.
- [x] Test komponen Nuxt mengunci: `open()` menampilkan modal dan `close()` menyembunyikannya, judul dan isi slot dirender, tombol simpan dalam keadaan loading tidak memicu event simpan kedua.
- [x] `npm run test:nuxt` hijau dan typecheck hijau.
- [x] Tidak ada halaman admin yang diubah pada tiket ini.

## Comments

### Implementasi (selesai)

Berkas baru:

- `app/components/admin/Modal.vue` (`AdminModal`) - shell overlay Preline. Props `title`, `subtitle`, `size` (`sm|md|lg|xl`), `bodyClass`. Slot: default, `title`, `header`, `footer`. Expose `open(data?)`, `close()`, `overlayId`.
- `app/components/admin/form/Section.vue` (`AdminFormSection`) - kartu section dengan slot `icon`, `title`, `actions`.
- `app/components/admin/form/Grid.vue` (`AdminFormGrid`) - grid 1/2/3/4 kolom responsif.
- `app/components/admin/form/Actions.vue` (`AdminFormActions`) - baris aksi batal/simpan + `error`/`status`.
- `test/nuxt/components/AdminModalLayout.spec.ts` - 12 test.

Keputusan yang diambil:

1. Shell memakai ulang `useScrollLock` dan `useFocusTrap` yang sudah ada di repo (dipakai halaman publik) alih-alih menulis ulang logika kunci gulir dan jebakan fokus. Ini menambah satu perilaku baru yang menguntungkan: fokus keyboard terkurung di dalam modal dan kembali ke elemen pemicu saat ditutup.
2. State buka/tutup dilacak dengan `isOpen` lokal yang disinkronkan dari dua arah: `open()`/`close()` imperatif dan event `close.hs.overlay` Preline. Tanpa ini, menutup lewat klik latar akan membuat `useScrollLock` tetap terkunci.
3. Tombol tutup di header memanggil `close()` (bukan langsung `emit('close')`) agar gulir halaman ikut dilepas saat tombol X ditekan.
4. `open(_data?)` sengaja menerima argumen dan mengabaikannya. Ini yang membuat 17 pemanggil `modal.value?.open(row)` bisa dipindahkan tanpa menyentuh halaman.
5. `AdminFormActions` memakai `AdminFormButton` sehingga status loading, ukuran, dan varian tombol otomatis seragam.

Catatan untuk tiket 04 (pilot):

- Komponen modal ini belum pernah dipakai di halaman nyata. Yang belum terbukti: perilaku Preline saat `data-hs-overlay` dikombinasikan dengan `useScrollLock` (Preline juga mengubah `overflow` body). Tiket 04 harus memeriksa ini secara manual; bila terjadi bentrok, `useScrollLock` dilepas dari shell dan diserahkan ke Preline.

Bukti verifikasi:

- `npx vitest run --project nuxt test/nuxt/components/AdminModalLayout.spec.ts` -> 12 passed.
- `npm test` -> 6 files, 60 tests passed, exit 0.
- `npx nuxt typecheck` -> exit 0, tanpa error TS.
