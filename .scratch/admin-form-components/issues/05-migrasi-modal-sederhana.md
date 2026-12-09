# 05: Migrasi modal sederhana

**What to build:** Sembilan modal admin bervolume kecil dipindahkan ke komponen bersama: cabang, album galeri, dasar hukum, FAQ, unduhan, konten PPID, dokumen PPID, struktur pejabat, dan pengaduan. Setelah tiket ini, seluruh modal tersebut tampil seragam dan tidak lagi menyimpan salinan markup overlay.

**Blocked by:** 04 (Migrasi pilot - modal bidang).

**Status:** done

- [x] Kesembilan modal memakai shell modal, field, input/textarea/select, toggle, input tag, dan baris aksi bersama sesuai kebutuhan masing-masing.
- [x] Tidak ada lagi salinan markup `hs-overlay` maupun class kontrol mentah di kesembilan file tersebut.
- [x] Perilaku per modal tidak berubah: `open(row?)` mengisi data, payload simpan tetap sama, event `saved`/`reload` tetap terkirim, modal tertutup setelah simpan.
- [x] FAQ memakai input tag dan toggle bersama; unduhan memakai input tag dan select bersama; struktur pejabat dan pengaduan tetap menampilkan datanya seperti sebelumnya.
- [x] Semua modal ikut menyesuaikan diri pada mode gelap.
- [ ] Smoke manual per modal: buka tambah, isi, simpan; buka edit, ubah, simpan; submit kosong untuk memastikan validasi tampil. — belum dijalankan agen (dev server dijalankan manual oleh pengguna sesuai `AGENTS.md`); perlu konfirmasi pengguna.
- [x] `npm run test:nuxt` hijau dan typecheck hijau.

## Comments

### Implementasi (selesai)

Sembilan berkas ditulis ulang. Semuanya kini hanya berisi `AdminModal` + `AdminFormField` + kontrol bersama + `AdminFormActions`; tidak ada satu pun yang masih menyimpan salinan `hs-overlay`, tombol tutup, atau footer sendiri.

| Berkas | Shell | Kontrol bersama yang dipakai | Catatan |
|---|---|---|---|
| `CabangModal.vue` | `size="md"` | Input, Actions | enam field, tombol simpan butuh `nama` |
| `GaleriAlbumModal.vue` | `size="md"` | Input, Textarea, Select, Actions | pratinjau cover + unggah Preline |
| `DasarHukumModal.vue` | `size="md"` | Input, Textarea, Select, Actions | kartu file PDF + unggah Preline |
| `FaqModal.vue` | `size="md"` | Input, Textarea, Select, Tags, Toggle, Button, Grid, Actions | toggle biru + amber, toolbar rich minimal |
| `DownloadModal.vue` | `size="md"` | Input, Textarea, Select, Tags, Actions | unggah drag & drop manual (bukan Preline) |
| `PpidKontenModal.vue` | `size="lg"` | Input, Textarea, Grid, Actions | `open(profilData)` tetap |
| `PpidDokumenModal.vue` | `size="xl"` | Input, Textarea, OptionCards, Actions | dua kolom: form / berkas |
| `StrukturPejabatModal.vue` | `size="md"` | Input, Select, Checkbox, Grid, Actions | avatar + inisial, unggah Preline |
| `PengaduanModal.vue` | `size="lg"` | Input, Textarea, Select, Grid, Actions | detail hanya-baca + form tanggapan |

Test baru: `test/nuxt/components/AdminSimpleModals.spec.ts` (20 test) — isi form dari data lama, bentuk payload simpan, tombol nonaktif saat field wajib kosong, pesan error saat simpan gagal validasi, parsing tag/JSON kontak, dan satu test lintas-modal yang memastikan kesembilan modal berbagi tepat satu shell `.hs-overlay` dengan id `admin-modal-*`.

### Keputusan yang diambil

1. **`@close="resetForm"` di semua modal.** Shell sekarang satu-satunya yang tahu kapan modal tertutup (termasuk lewat Escape/klik latar), jadi reset state dipindahkan ke sana. Sebelumnya reset terjadi di `open()`, yang membuat state lama sempat terlihat sesaat.
2. **Tombol batal memakai `modal?.close()`, bukan `data-hs-overlay`.** Menutup lewat API shell membuat `useScrollLock`/state Preline dan event `close` konsisten; tombol Batal tidak lagi perlu tahu id overlay.
3. **`AdminFormOptionCards` dipakai untuk kategori & status di `PpidDokumenModal`.** Markup aslinya adalah deretan tombol yang saling mengecualikan — itu tepat pola radio berbasis kartu, dan hasilnya langsung mendapat `role="radiogroup"`/`aria-checked`.
4. **`AdminFormCheckbox` menggantikan checkbox ad-hoc di `StrukturPejabatModal`**; di `FaqModal` toggle biru/amber dipetakan ke `AdminFormToggle` (`tone="blue"` dan `tone="amber"`) sehingga markup trek tidak lagi disalin dua kali.
5. **Toolbar rich-minimal `FaqModal` tetap ada, tapi tombolnya `AdminFormButton variant="ghost" size="sm"`.** Ini menjaga perilaku sisip tag tanpa membuat komponen editor penuh — editor penuh adalah tiket 07.
6. **`PpidDokumenModal` memakai `body-class=""`** karena isinya grid dua kolom yang mengatur padding sendiri; shell tetap memberi `overflow-y-auto`.

### Yang sengaja ditunda ke tiket 06

Tiga modal (`GaleriAlbumModal`, `DasarHukumModal`, `StrukturPejabatModal`) masih memuat markup `data-hs-file-upload` Preline secara inline. Itu bukan salinan shell maupun class kontrol, tetapi memang bagian dari komponen unggah berkas yang baru dibangun di tiket 06. Masing-masing sudah diberi komentar `<!-- Unggah Preline: dipindahkan ke AdminFormUpload pada tiket 06. -->` sebagai penanda. Logika polling `setInterval(syncCover|syncUpload|syncFoto, 700)` juga masih tinggal di modal dan akan ikut pindah bersama komponen unggah.

`DownloadModal` tidak terpengaruh: unggahnya manual (`$fetch` + `FormData`), bukan Preline, jadi tidak ada yang perlu dipindahkan.

### Perbaikan mode gelap

- `PpidDokumenModal`: toast `bg-slate-900 text-white` → `bg-[var(--text)] text-[var(--surface)]`.
- `DasarHukumModal`: kartu file `bg-red-50 border-red-200 text-red-600` diberi pasangan `dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400`.
- `PpidDokumenModal`: kartu berkas dan kotak unggah ikut mendapat pasangan `dark:` yang sama.

### Verifikasi

- `npx vitest run --project nuxt test/nuxt/components/AdminSimpleModals.spec.ts` → 20 passed.
- `npm test` → 8 files, 86 tests passed, exit 0.
- `npx nuxt typecheck` → exit 0, tanpa error TS.
- Pemeriksaan statis: `Select-String` untuk `hs-overlay` dan `data-hs-file-upload` di sembilan berkas → nol `hs-overlay`; tiga `data-hs-file-upload` yang tersisa adalah item tiket 06.
