# 09: Sapu bersih halaman daftar dan kunci aturan

**What to build:** Kotak pencarian dan filter di halaman daftar admin memakai komponen input/select bersama, sisa class kontrol mentah dibersihkan, dan aturan pemakaian komponen dicatat sebagai panduan agar konsistensi bertahan pada pekerjaan berikutnya.

**Blocked by:** 08 (Migrasi form berita dan form layanan).

**Status:** ready-for-agent

- [ ] Kotak pencarian dan filter pada halaman daftar admin (berita, pengumuman, unduhan, komentar, log aktivitas, pengguna, FAQ, galeri, data pengunjung, kategori) memakai komponen input/select/tombol bersama.
- [ ] Pencarian teks menyisakan nol class kontrol mentah di halaman admin dan komponen admin; sisa yang memang bukan kontrol form (mis. kartu statistik, badge, tabel) didaftarkan sebagai pengecualian.
- [ ] Aturan "elemen form admin wajib memakai komponen bersama; class mentah hanya untuk tata letak" ditambahkan ke panduan agen di repo.
- [ ] Ringkasan komponen yang tersedia beserta props utamanya didokumentasikan agar pengembang berikutnya tidak membuat komponen serupa.
- [ ] Tidak ada perubahan perilaku pencarian/filter: query, debounce, dan parameter URL tetap sama.
- [ ] Smoke manual: buka setiap halaman daftar, lakukan pencarian dan filter, pastikan hasil berubah seperti sebelumnya, dan cek mode gelap.
- [ ] `npm run test:nuxt` hijau dan typecheck hijau.
