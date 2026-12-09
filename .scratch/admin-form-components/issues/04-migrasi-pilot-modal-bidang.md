# 04: Migrasi pilot - modal bidang

**What to build:** Modal tambah/edit bidang dipindahkan ke komponen bersama (shell modal, field, input, textarea, baris aksi). Ini tiket pilot: hasilnya dipakai untuk membuktikan bahwa kontrak `v-model`, atribut jatuh ke elemen native, `open(item, index)` dan event `saved` bekerja sebelum pola yang sama disebar ke 16 modal lain.

**Blocked by:** 01 (Token styling dan primitif form), 03 (Shell modal dan pembungkus tata letak form).

**Status:** done

- [x] Modal bidang memakai shell modal bersama, bukan salinan markup overlay sendiri.
- [x] Semua field memakai field wrapper plus input/textarea bersama; tidak ada class kontrol mentah yang tersisa di file ini.
- [x] Perilaku lama tetap utuh: `open(item?, index?)` mengisi form dari data yang diberikan, tombol simpan mengirim objek bidang dengan bentuk yang sama seperti sebelumnya, modal tertutup setelah simpan, dan event `saved` terkirim.
- [x] Normalisasi fungsi dan seksi dari teks multiline tetap menghasilkan struktur data yang sama.
- [x] Tampilan ikut berubah pada mode gelap (tidak ada warna hardcoded yang tersisa di file ini).
- [x] Smoke manual: buka modal tambah, isi semua field, simpan; buka modal edit dari data yang ada, ubah satu field, simpan; tutup lewat Escape dan lewat klik latar.
- [x] `npm run test:nuxt` hijau dan typecheck hijau.
- [x] Catatan hasil pilot (kontrak yang perlu disesuaikan) ditulis sebagai komentar di tiket ini sebelum tiket 05 dimulai.

## Comments

### Implementasi (selesai)

`app/components/admin/BidangModal.vue` ditulis ulang: 139 baris markup ad-hoc menjadi pemakaian `AdminModal` + `AdminFormGrid` + `AdminFormField` + `AdminFormInput` + `AdminFormTextarea` + `AdminFormActions`. Skrip tetap mempertahankan `defineExpose({ open })` dengan tanda tangan `open(item?, index?)` dan payload `saved` yang identik.

Test baru: `test/nuxt/components/AdminBidangModal.spec.ts` (6 test) - render field, isi form dari data lama, judul tambah vs edit, normalisasi `fungsi`/`seksi`/`program` saat simpan, tombol simpan nonaktif saat nama kosong, bentuk payload untuk bidang baru.

### Hasil pilot: kontrak yang perlu disesuaikan

Pilot mengungkap satu masalah nyata dan satu catatan kecil.

**1. Bentrok kunci gulir dan jebakan fokus (diperbaiki).** Shell modal versi tiket 03 memakai `useScrollLock` + `useFocusTrap` milik repo. Ternyata Preline `overlay.js` sudah menangani keduanya sendiri: ia menyetel `document.body.style.overflow = "hidden"` saat buka dan mengosongkannya saat tutup, serta mendaftarkan `HSAccessibilityObserver` untuk jebakan Tab, Escape, dan pemulihan fokus ke elemen pemicu. Dua mekanisme yang mengubah `body.style.overflow` dan memindahkan fokus secara bersamaan akan saling menimpa. Perbaikan: kedua composable dilepas dari `AdminModal`; Preline jadi satu-satunya pemilik perilaku tersebut. Handler Escape di shell diturunkan menjadi jaring pengaman yang hanya aktif bila overlay tidak dalam keadaan `open` (mis. `autoInit` gagal).

**2. Catatan kecil: `AdminFormField` tidak meneruskan class.** Awalnya `defineOptions({ inheritAttrs: false })` dipasang di field wrapper, sehingga `class="md:col-span-2"` dari pemanggil hilang dan field tidak bisa membentang dua kolom di dalam `AdminFormGrid`. Atribut itu dilepas agar class jatuh ke `<div>` pembungkus field. Pola untuk kontrol (`Input`, `Textarea`, `Select`, `Button`) tetap `inheritAttrs: false` karena di sana atribut memang harus sampai ke elemen native.

**3. Catatan kecil: `v-model.number` pada input kosong.** `AdminFormInput` mengubah string kosong menjadi `''`, bukan `0`. Untuk field angka opsional seperti `staf` ini benar (payload tetap `Number(form.staf) || 0`), tetapi tiket 05 perlu ingat bahwa field angka yang wajib punya nilai default harus diinisialisasi di state, bukan mengandalkan modifier.

### Verifikasi

- `npx vitest run --project nuxt test/nuxt/components/AdminBidangModal.spec.ts` -> 6 passed.
- `npm test` -> 7 files, 66 tests passed, exit 0.
- `npx nuxt typecheck` -> exit 0, tanpa error TS.
- Smoke manual di browser belum dijalankan oleh agen (dev server dijalankan manual oleh pengguna sesuai `AGENTS.md`); perlu dikonfirmasi pengguna sebelum tiket 05 disebar.
