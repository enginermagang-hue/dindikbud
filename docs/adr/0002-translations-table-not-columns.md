# ADR-0002: Terjemahan disimpan di tabel `translations`, bukan kolom ganda

**Status:** diterima
**Tanggal:** 2026-12-09

## Konteks

Situs ini bilingual (`id` default di root, `en` di `/en/`). Konten berasal dari database, jadi terjemahan harus bisa diedit admin tanpa mengubah skema setiap kali ada field baru.

## Keputusan

Teks Inggris disimpan per field di tabel `translations` (`entity`, `entity_id`, `field`, `locale`, `value`). Setiap endpoint publik memanggil `applyTranslations()`, `applyKeyValueTranslations()`, atau `applyCategoryTranslations()` dari `server/utils/i18n-content.ts`. Locale konten ditentukan `resolveContentLocale()`: query `?locale=` → cookie `i18n_redirected` → Referer `/en` → `id`. Request dari `/admin` selalu `id`. Hanya field di `TRANSLATABLE_FIELDS` yang boleh diterjemahkan.

## Konsekuensi

- Menambah field yang bisa diterjemahkan berarti menambah entri di `TRANSLATABLE_FIELDS`, bukan mengubah skema.
- Endpoint publik baru wajib memanggil fungsi `apply*` yang sesuai, kalau tidak konten `en` akan tampil dalam bahasa Indonesia.
- Baris yatim bisa muncul saat entitas dihapus; pembersihan adalah tanggung jawab kode penghapus.
- Field di luar daftar diterjemahkan tidak akan pernah muncul terjemahannya.

## Alternatif yang ditolak

- Kolom `title_en`, `content_en`, dst.: skema harus berubah setiap ada field baru, dan jumlah kolom berlipat.
- File JSON per entitas: tidak bisa diedit admin lewat UI dan rawan konflik saat banyak penulis.
