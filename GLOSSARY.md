# GLOSSARY

Domain vocabulary for this codebase. Read before naming anything. Add an entry before inventing a synonym.

Sumber utama istilah adalah tabel di `server/db/schema.ts` dan endpoint publik di `server/api/*`. Istilah di bawah ini adalah bahasa yang dipakai kode; kolom "Hindari" mencatat sinonim yang sudah muncul di UI atau dokumen dan tidak boleh dipakai lagi.

## Konten publik

| Istilah | Arti di repo ini | Hindari |
| --- | --- | --- |
| **berita** | Artikel berita dinas. Punya kategori (`beritaKategori`), lampiran (`beritaLampiran`), galeri (`beritaGaleri`), komentar (`komentar`), dan log baca (`beritaViewLog`). Bisa terkunci (`berita-unlock.ts`). | news, artikel, post |
| **pengumuman** | Pengumuman resmi dengan masa berlaku (`pengumuman-status.ts`). Berbeda dari berita: tidak berkomentar, punya status aktif/kadaluarsa. | announcement, notifikasi |
| **agenda** | Acara/kegiatan terjadwal dengan tanggal mulai dan selesai. | event, jadwal acara |
| **galeri** | Album (`galeriAlbums`) berisi foto (`galeriFotos`). Album punya slug; foto punya urutan. | album foto, gallery |
| **downloads** | Berkas unduhan publik beserta metadata (ukuran, jenis). | unduhan, file download |
| **faq** | Tanya-jawab publik, diurutkan. | tanya jawab, QnA |
| **slider** | Gambar hero di beranda, berurutan, punya tautan opsional. | banner, carousel |
| **profil** | Halaman profil instansi (sejarah, visi-misi, struktur). Riwayat perubahan disimpan di `profilHistory`. | about, tentang kami |

## Layanan publik

| Istilah | Arti di repo ini | Hindari |
| --- | --- | --- |
| **layanan** | Satu jenis layanan dinas (mis. izin operasional sekolah). Punya meta terstruktur: kategori, badge, unggulan, rating, jumlah pemohon, metode, jam, lokasi, manfaat, sasaran, dasar hukum, dokumen, kontak, tautan ajuan, ulasan. | service, servis |
| **ajuanLayanan** | Permohonan warga atas satu `layanan`. Punya lampiran (`ajuanLayananLampiran`) dan status verifikasi admin. | permohonan, aplikasi, pengajuan |
| **layananUlasan** | Ulasan warga atas satu `layanan` (nama, rating, komentar, tanggal). Rating agregat `layanan` dihitung dari sini. | review, testimoni |
| **LayananMetaView** | Bentuk data `layanan` setelah dinormalisasi untuk tampilan (`app/utils/layanan-display.ts`). Semua section mockup dijamin terisi. | view model layanan |
| **slug layanan** | Identitas URL `layanan`, dihasilkan `server/utils/slug.ts`. | id layanan |

## PPID

| Istilah | Arti di repo ini | Hindari |
| --- | --- | --- |
| **ppidDokumen** | Dokumen keterbukaan informasi publik, berkategori (`app/utils/ppid-kategori.ts`). | dokumen publik, DIP |
| **ppidPermohonan** | Permohonan informasi publik dari warga. Berbeda dari `ajuanLayanan`: ranahnya keterbukaan informasi, bukan perizinan. | permohonan informasi |
| **ppidLampiran** | Lampiran berkas pada `ppidPermohonan`. | |

## Partisipasi warga

| Istilah | Arti di repo ini | Hindari |
| --- | --- | --- |
| **pengaduan** | Aduan warga (bukan permohonan layanan). | complaint, laporan masyarakat |
| **komentar** | Komentar warga pada satu `berita`. | reply, diskusi |
| **newsletterSubscribers** | Email yang berlangganan buletin. | subscriber, mailing list |

## Administrasi

| Istilah | Arti di repo ini | Hindari |
| --- | --- | --- |
| **users** | Akun admin. Peran: `superadmin`, `admin`, `editor`. | akun, user admin |
| **kategori** | Taksonomi bersama untuk `berita` dan `layanan`. | tag, kategori berita |
| **settings** | Konfigurasi situs baris-kunci/nilai (termasuk `google_drive_refresh_token`). | konfigurasi, config situs |
| **activityLogs** | Jejak aksi admin (`server/utils/activity-log.ts`). | audit log, history |
| **translations** | Terjemahan per-field per-entitas (`entity`, `entity_id`, `field`, `locale`, `value`). Lihat `server/utils/i18n-content.ts`. | i18n table, konten en |
| **pageViews** | Penghitung tampilan halaman publik. | statistik kunjungan, hits |

## Mekanisme lintas-potong

| Istilah | Arti di repo ini | Hindari |
| --- | --- | --- |
| **locale konten** | Bahasa yang dipakai untuk mengambil konten: query `?locale=` → cookie `i18n_redirected` → Referer `/en` → `id`. Ditentukan `resolveContentLocale()`. Request dari `/admin` selalu `id`. | bahasa, lang |
| **locale rutin** | Bahasa untuk format tanggal/angka di luar setup, dibaca `dateLocaleTag()`. | locale UI |
| **field yang dapat diterjemahkan** | Daftar field per entitas di `TRANSLATABLE_FIELDS`. Field di luar daftar tidak pernah diterjemahkan. | field i18n |
| **drive** | Penyimpanan berkas di Google Drive (`server/utils/drive.ts`). Utamakan OAuth2 refresh token; fallback service account. | storage, S3, uploads |
| **thumbnail Drive** | URL gambar turunan Drive dari `driveThumbnailUrl`. | preview, resize |
| **berita terkunci** | Berita yang butuh kode akses (`server/utils/berita-unlock.ts`). | private post, premium |

## Kosakata internal skill

| Istilah | Arti |
| --- | --- |
| **spek** | Dokumen hasil `/to-spec` di `.scratch/<fitur>/spec.md`. |
| **tiket** | Irisan vertikal (tracer bullet) hasil `/to-tickets`, satu berkas per tiket di `.scratch/<fitur>/issues/NN-<slug>.md`. |
| **blocking edge** | Baris `Blocked by: NN` pada tiket: tiket lain yang harus selesai lebih dulu. |
| **grilling** | Wawancara ketat untuk mempertajam rencana; menghasilkan ADR dan pembaruan glosarium. |
| **ADR** | Catatan keputusan arsitektur di `docs/adr/NNNN-<slug>.md`. |
| **verification gate** | Kewajiban menjalankan perintah verifikasi (test/typecheck/build) dan membaca output + exit code-nya **sebelum** menyatakan pekerjaan selesai. Klaim tanpa bukti segar dianggap gagal, bukan "seharusnya lolos". Skill: `verification-before-completion`, command `/verify`. |
