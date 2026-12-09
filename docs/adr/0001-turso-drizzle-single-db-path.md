# ADR-0001: Turso + Drizzle sebagai satu-satunya jalur data

**Status:** diterima
**Tanggal:** 2026-12-09

## Konteks

Repo ini butuh database relasional untuk konten dinas (berita, layanan, PPID) yang juga harus jalan di edge/serverless. Drizzle menyediakan tipe TypeScript tanpa langkah build terpisah.

## Keputusan

Semua akses database lewat singleton `useDb()` di `server/utils/db.ts`, yang membungkus `drizzle({ client, schema })` dengan klien `@libsql/client`. Skema ada di `server/db/schema.ts`. Perubahan skema diterapkan dengan `npx drizzle-kit push`; repo tidak menyimpan berkas migrasi.

## Konsekuensi

- Tidak boleh membuat klien Drizzle kedua: koneksi ganda merusak pooling dan membuat transaksi tidak konsisten.
- Tidak ada riwayat migrasi berversi; riwayat perubahan skema hanya ada di git.
- Tes yang butuh database harus memakai `file:./local.db` atau database uji terpisah, bukan database Turso produksi.

## Alternatif yang ditolak

- Prisma: langkah `generate` dan engine biner menambah berat di serverless.
- Query SQL mentah tanpa Drizzle: kehilangan tipe dan menambah risiko salah kolom.
