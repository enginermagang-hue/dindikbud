# Spec: Komponen Form Admin yang Reusable

Status: ready-for-agent
Tracker: local markdown (`.scratch/admin-form-components/`)
Area: halaman admin (`/admin/**`), komponen `admin/*`

## Problem Statement

Pengelola konten di halaman admin harus mengisi form di 17 modal dan belasan halaman
pengaturan. Saat ini setiap form menyusun elemen input, label, toggle, dan tombol sendiri
dengan class Tailwind yang ditulis ulang di tiap file. Akibatnya:

- Tampilan tidak konsisten. Tinggi kontrol bervariasi (`h-[44px]`, `h-9`, `h-10`, `py-2.5`)
  dalam satu alur kerja yang sama, sehingga baris form terlihat tidak rata saat berpindah
  modal.
- Label punya empat gaya berbeda (huruf besar abu-abu, teks tebal 12.5px, teks tebal 12px
  slate, dan teks 11px uppercase). Pengelola tidak tahu mana yang "benar".
- Fokus ring punya tiga varian (blue-500/10, blue-500/20, blue-600/20) sehingga perilaku
  keyboard terasa berbeda antar halaman.
- Dua form terbesar masih memakai warna hardcoded (`bg-white`, `slate-*`) sehingga tidak
  ikut berubah saat mode gelap diaktifkan - halaman terlihat putih menyala di tengah tema
  gelap.
- Memperbaiki satu ketidakkonsistenan berarti menyunting belasan file; tidak ada satu titik
  perubahan.

## Solution

Satu sumber styling dan satu set komponen form yang dipakai ulang di seluruh halaman admin:

- **Design token** dalam satu modul util berisi class untuk kontrol, label, hint, error,
  dan kartu section. Semua komponen membaca dari sini, jadi mengubah tinggi kontrol atau
  warna fokus cukup satu tempat.
- **Primitif form**: field wrapper (label + hint + error + counter), input, textarea,
  select, checkbox, toggle, dan tombol. Semuanya mendukung `v-model`, atribut jatuh ke
  elemen native, serta menghubungkan label dan input lewat `id`/`for` agar pembaca layar
  dan klik label bekerja.
- **Komposit**: input tag berbentuk chip, pemilih kartu berikon, editor teks kaya, unggah
  berkas, kartu section, grid form, dan baris aksi.
- **Shell modal** tunggal yang menggantikan salinan markup overlay di 17 modal admin.

Setelah selesai, pengelola melihat form yang identik secara visual di semua halaman admin,
dan pengembang menambah field baru dengan merangkai komponen, bukan menyalin class.

## User Stories

1. Sebagai admin, saya ingin semua input di halaman admin punya tinggi dan bentuk yang
   sama, sehingga form terasa satu aplikasi, bukan kumpulan halaman terpisah.
2. Sebagai admin, saya ingin label form selalu berada di posisi dan gaya yang sama, sehingga
   saya tidak perlu menebak apakah teks tebal di atas field itu label atau keterangan.
3. Sebagai admin, saya ingin pesan kesalahan tampil tepat di bawah field yang salah,
   sehingga saya tahu field mana yang harus diperbaiki tanpa menggulir mencari pesan global.
4. Sebagai admin, saya ingin melihat sisa karakter saat field punya batas panjang, sehingga
   saya tidak terpotong di tengah kalimat saat menyimpan.
5. Sebagai admin, saya ingin tanda wajib isi terlihat jelas, sehingga saya tidak mengirim
   form yang ditolak server.
6. Sebagai admin, saya ingin menekan teks label untuk memfokuskan field, sehingga mengisi
   form di layar sentuh terasa wajar.
7. Sebagai admin yang memakai keyboard, saya ingin fokus selalu berpindah dengan urutan yang
   logis dan terlihat jelas, sehingga saya bisa mengisi form tanpa mouse.
8. Sebagai admin yang memakai pembaca layar, saya ingin setiap field mengumumkan label,
   keterangan bantu, dan status tidak validnya, sehingga saya tahu konteks field yang aktif.
9. Sebagai admin, saya ingin mode gelap benar-benar menggelapkan seluruh form, termasuk
   form berita dan form layanan, sehingga mata tidak sakit saat bekerja malam.
10. Sebagai admin, saya ingin toggle status (aktif, tampil di beranda, unggulan) terlihat dan
    berperilaku sama di semua modal, sehingga saya tidak ragu apakah sudah menyala.
11. Sebagai admin, saya ingin tombol simpan dan batal selalu berada di posisi yang sama di
    setiap modal, sehingga saya bisa menyimpan tanpa mencari.
12. Sebagai admin, saya ingin tombol simpan menampilkan status memproses dan tidak bisa
    ditekan dua kali, sehingga saya tidak membuat data ganda.
13. Sebagai admin, saya ingin memasukkan beberapa tag dengan menekan Enter, dan menghapusnya
    dengan satu klik, sehingga pengelompokan konten cepat dilakukan.
14. Sebagai admin, saya ingin memilih kategori lewat kartu berikon alih-alih dropdown, sehingga
    saya lebih yakin kategori mana yang dimaksud.
15. Sebagai admin, saya ingin mengunggah gambar utama, galeri foto, dan lampiran PDF dengan
    pola yang sama, sehingga saya tidak belajar ulang cara unggah di tiap modal.
16. Sebagai admin, saya ingin melihat progres unggah dan menghapus berkas yang salah pilih,
    sehingga saya tidak perlu menutup modal untuk membatalkan.
17. Sebagai admin, saya ingin editor teks kaya tampil sama di form berita, form layanan, dan
    pengumuman, sehingga hasil tulisan saya konsisten.
18. Sebagai admin, saya ingin gambar yang saya sisipkan di editor benar-benar terunggah dan
    tersimpan, sehingga berita tidak kehilangan gambar saat diterbitkan.
19. Sebagai admin, saya ingin melihat jumlah kata dan perkiraan waktu baca di editor, sehingga
    saya bisa menilai panjang tulisan.
20. Sebagai admin, saya ingin modal terbuka dan tertutup dengan animasi yang sama di semua
    tempat, sehingga aplikasi terasa mulus.
21. Sebagai admin, saya ingin modal bisa ditutup dengan tombol Escape dan klik latar, sehingga
    saya bisa membatalkan dengan cepat.
22. Sebagai admin, saya ingin modal yang isinya panjang bisa digulir tanpa membuat halaman di
    belakangnya ikut bergulir, sehingga saya tidak kehilangan posisi.
23. Sebagai admin, saya ingin ukuran modal menyesuaikan isinya (kecil untuk konfirmasi,
    lebar untuk form berita), sehingga konten tidak berdesakan.
24. Sebagai admin, saya ingin kolom form tersusun dua atau tiga kolom secara otomatis di layar
    lebar dan satu kolom di ponsel, sehingga form tetap nyaman di perangkat apa pun.
25. Sebagai admin, saya ingin setiap section form punya judul dan deskripsi singkat, sehingga
    saya memahami bagian yang sedang diisi tanpa membaca dokumentasi.
26. Sebagai admin, saya ingin kotak pencarian dan filter di halaman daftar terlihat sama
    dengan input di modal, sehingga tidak ada kejutan visual saat berpindah konteks.
27. Sebagai editor, saya ingin form berita dan form layanan tetap menyimpan draf, menjadwalkan
    terbit, dan menghitung skor SEO seperti sebelumnya, sehingga standarisasi tampilan tidak
    merusak alur kerja saya.
28. Sebagai admin, saya ingin perilaku modal yang sudah ada (buka untuk tambah, buka untuk
    edit dengan data terisi) tidak berubah, sehingga migrasi tidak mengubah kebiasaan saya.
29. Sebagai pengembang, saya ingin menambah field form baru dengan merangkai komponen yang
    ada, sehingga saya tidak menyalin class Tailwind dari file lain.
30. Sebagai pengembang, saya ingin mengubah tinggi kontrol atau warna fokus di satu tempat,
    sehingga seluruh halaman admin ikut berubah tanpa menyunting belasan file.
31. Sebagai pengembang, saya ingin komponen form punya kontrak `v-model` dan atribut native
    yang jelas, sehingga saya tidak perlu mendeklarasikan ulang `placeholder` dan `disabled`
    di setiap pemakaian.
32. Sebagai pengembang, saya ingin ada test yang mengunci kontrak komponen form, sehingga
    perubahan yang memutus `v-model` atau aksesibilitas langsung ketahuan.
33. Sebagai pengembang, saya ingin ada aturan tertulis bahwa elemen form admin wajib memakai
    komponen bersama, sehingga konsistensi tidak luntur pada pekerjaan berikutnya.
34. Sebagai pengembang, saya ingin ada kriteria "selesai" yang bisa diperiksa dengan pencarian
    teks, sehingga sisa class mentah mudah ditemukan.
35. Sebagai pengembang, saya ingin migrasi dilakukan bertahap per file dengan build tetap
    hijau, sehingga tidak ada momen di mana seluruh halaman admin rusak bersamaan.

## Implementation Decisions

### Token styling

Satu modul util berisi fungsi murni yang mengembalikan class Tailwind: basis kontrol,
ukuran kontrol, keadaan (normal/fokus/tidak valid/disabled), label, hint, error, counter,
kartu section, dan baris aksi. Semua string class ditulis sebagai literal di modul itu
sehingga pemindai `@source` Tailwind v4 tetap menemukannya.

Alasan memilih util biasa, bukan `tailwind-variants`/`cva`: tidak menambah dependensi, dan
variasi yang dibutuhkan kecil (ukuran x keadaan). Bila kebutuhan varian tumbuh, modul ini
adalah satu-satunya tempat yang perlu diganti.

### Kontrak komponen

- Semua komponen form memakai `defineModel()` (Vue 3.5 tersedia) untuk `v-model`.
- Semua komponen form memakai `inheritAttrs: false` lalu meneruskan atribut ke elemen native
  di dalam, sehingga `placeholder`, `disabled`, `maxlength`, `autocomplete`, `@blur` bekerja
  tanpa dideklarasikan.
- Setiap komponen yang punya label memakai `useId()` (pola yang sudah dipakai semua modal
  admin) untuk menghasilkan `id` dan menghubungkannya ke `for`. Keterangan bantu memakai
  `aria-describedby`; keadaan salah memakai `aria-invalid`.
- Ukuran kontrol dinormalkan menjadi tiga tingkat: kecil (baris filter/tabel), sedang
  (default form modal), besar (judul/field utama). Pemetaan nilai lama: `h-9` -> kecil,
  `h-10`/`h-[44px]`/`py-2.5` -> sedang.
- Warna wajib memakai variabel tema (`--surface`, `--surface-2`, `--border`, `--text`,
  `--text-secondary`, `--text-muted`). Komponen baru tidak boleh memakai `bg-white` atau
  `slate-*`; dua form besar yang masih hardcoded ikut dinormalkan.

### Katalog komponen

Primitif: field wrapper (label, hint, error, counter, wajib isi), input, textarea, select,
checkbox, toggle (dengan nada warna), tombol (varian primary/secondary/ghost/danger, ukuran,
status loading, lebar penuh).

Komposit: input tag berbentuk chip, pemilih kartu berikon (radio), editor teks kaya, unggah
berkas (multi/single, accept, ukuran maksimum, progres, hapus), kartu section, grid form,
baris aksi (simpan/batal + status loading + pesan error).

Shell: modal tunggal dengan header (judul/subjudul), body yang bisa digulir, slot footer,
props ukuran, dan antarmuka imperatif `open()`/`close()`.

### Nama dan lokasi

Komponen form berada di subfolder `form/` dalam folder komponen admin, sehingga auto-import
Nuxt memberi prefix `AdminForm*` (mis. `AdminFormInput`). Shell dan kartu berada di subfolder
`ui/` sehingga menjadi `AdminModal`, `AdminCard`, `AdminFormSection`. Ini melanjutkan prefix
`Admin*` yang sudah dipakai halaman admin saat ini.

### Kompatibilitas modal

Shell modal wajib mempertahankan kontrak yang dipakai 17 pemanggil:

- `defineExpose({ open })` dengan tanda tangan `open(row?)`, dipanggil sebagai
  `modal.value?.open(row)`.
- Atribut `data-hs-overlay` tetap dipakai agar tombol tutup bawaan Preline berfungsi.
- Inisialisasi Preline (`HSStaticMethods.autoInit()`) dipindahkan ke dalam shell dan ke dalam
  komponen unggah berkas, sehingga halaman tidak lagi memanggilnya.

### Konsolidasi editor teks kaya

Saat ini ada tiga salinan konfigurasi CKEditor (satu komponen yang tidak terpakai dan dua
salinan di dalam form berita dan form layanan), masing-masing dengan adaptor unggah sendiri.
Semua disatukan menjadi satu komponen editor teks kaya dengan adaptor unggah tunggal.
Komponen lama dihapus setelah tidak ada pemanggil (pola expand-contract).

### Urutan pengerjaan

Ini adalah refactor lebar (satu perubahan mekanis yang memotong seluruh halaman admin),
sehingga dijalankan sebagai expand-contract: bangun komponen baru di samping yang lama
tanpa memutus apa pun, migrasikan pemanggil per kelompok file, lalu hapus bentuk lama.
Setiap tiket migrasi harus meninggalkan `npm run test:nuxt` dan typecheck tetap hijau.

## Testing Decisions

**Seam tunggal.** Test dijalankan di tingkat komponen Nuxt (proyek `nuxt` di konfigurasi
Vitest), karena di situlah perilaku yang terlihat pengguna berada: nilai `v-model`, atribut
yang sampai ke elemen native, hubungan label-input, dan atribut aksesibilitas. Tidak ada
seam baru di tingkat halaman; menguji halaman admin penuh akan menyeret mock API dan memberi
nilai lebih kecil daripada biayanya. Typecheck dan pencarian teks menjadi gerbang pelengkap.

**Apa yang diuji.** Hanya perilaku eksternal: mengetik mengubah nilai model, `disabled` dari
pemanggil benar-benar menonaktifkan input, `error` memunculkan pesan dan menandai input tidak
valid, `id`/`for` terhubung, `maxlength` memunculkan counter, toggle mengubah boolean, tombol
loading tidak bisa diklik ulang. Tidak menguji nama class spesifik atau struktur DOM internal,
karena token styling memang dirancang untuk berubah.

**Prior art.** Satu-satunya test komponen yang ada menguji komponen ikon lewat render dan
pemeriksaan atribut; pola itu dipakai ulang. Unit test murni untuk logika non-DOM (bila token
styling perlu diuji) mengikuti pola unit test util yang sudah ada.

**Verifikasi wajib.** Setiap tiket menutup dengan: `npm run test:nuxt` hijau, typecheck hijau
(dengan heap dinaikkan sesuai catatan repo), dan smoke manual terdaftar (buka modal tambah,
isi, simpan; buka edit, ubah, simpan; toggle mode gelap; submit kosong untuk melihat error).

## Out of Scope

- Redesign visual. Yang dilakukan hanya normalisasi; tidak ada perubahan tata letak, warna
  merek, atau tipografi yang disengaja.
- Menambah pustaka UI baru (Nuxt UI, shadcn-vue, tailwind-variants, dan sejenisnya).
- Halaman pengaturan profil dinas (2.814 baris, 105 input) - kandidat tiket lanjutan terpisah.
- Halaman media sosial dan halaman komentar admin - kandidat tiket lanjutan terpisah.
- Halaman publik (`app/pages/*.vue` non-admin, komponen `home/` dan `publik/`). Komponen baru
  hanya untuk admin; halaman publik tidak disentuh.
- Perubahan endpoint API, skema basis data, atau kontrak data.
- Perubahan logika bisnis form berita dan form layanan (autosave, penjadwalan, skor SEO,
  peran penulis). Migrasi hanya menyentuh markup dan class.
- Migrasi komponen `ConfirmDeleteModal` ke shell modal baru (dibiarkan; dapat digabung nanti
  bila shell terbukti setara).

## Further Notes

- Repo ini tidak punya linter; gerbang mutu adalah test dan typecheck. Karena itu test kontrak
  komponen pada tiket fondasi bernilai tinggi: ia satu-satunya jaring pengaman otomatis untuk
  refactor berikutnya.
- Preline mengelola overlay dan unggah berkas lewat atribut data. Membungkusnya di dalam
  komponen berarti inisialisasi harus terjadi setelah DOM komponen ada; ini sumber risiko
  utama dan alasan tiket unggah berkas dipisah dari tiket primitif.
- `BeritaForm` dan `LayananForm` sengaja ditaruh paling akhir: keduanya memuat logika bisnis
  paling banyak dan paling berisiko mengalami regresi.
- Istilah yang dipakai mengikuti `GLOSSARY.md`: `berita`, `layanan`, `pengumuman`, `agenda`,
  `galeri`, `faq`, `slider`, `ppidDokumen`, `ppidPermohonan`, `kategori`.
