# ADR-0003: Vitest dengan pemisahan proyek unit vs nuxt

**Status:** diterima
**Tanggal:** 2026-12-09

## Konteks

Repo tidak punya test runner, sehingga skill `tdd`, `implement`, dan `code-review` (yang mengasumsikan verifikasi otomatis) tidak bisa dipakai dengan benar. Kandidat utama yang mudah diuji adalah fungsi murni (`app/utils/*`, `server/utils/*`) dan komponen Vue.

Ada dua jenis tes yang kebutuhannya berbeda tajam: tes fungsi murni yang tidak butuh runtime Nuxt, dan tes komponen/composable yang butuh auto-import, plugin, dan injeksi Nuxt.

## Keputusan

Pakai Vitest 5 dengan dua proyek terpisah, dikonfigurasi di `vitest.config.ts`:

- `unit` — `test/unit/**`, environment `node`, tanpa runtime Nuxt. Cepat, untuk fungsi murni.
- `nuxt` — `test/nuxt/**`, environment `nuxt` lewat `defineVitestProject()` dari `@nuxt/test-utils/config`. Butuh `@vue/test-utils` dan `happy-dom`.

Script: `npm test` (semua), `npm run test:unit`, `npm run test:nuxt`, `npm run test:watch`.

`@nuxt/test-utils/module` tidak ditambahkan ke `nuxt.config.ts`; integrasi DevTools tidak dibutuhkan dan menambah berat build.

## Konsekuensi

- Sebuah berkas tes hanya boleh memakai satu environment. Helper dari `@nuxt/test-utils/runtime` (`mountSuspended`, `mockNuxtImport`) hanya boleh muncul di `test/nuxt/`.
- Modul `unit` sengaja tidak mengimpor `#imports`, jadi tes unit harus mengimpor fungsi secara eksplisit dengan path relatif.
- Proyek `nuxt` menaikkan `hookTimeout` ke 120 detik dan `testTimeout` ke 30 detik: inisialisasi Nuxt melewati batas default 10 detik saat cache Vite dingin, dan kegagalannya muncul sebagai `HookTimeoutError` yang menyesatkan.
- Menjalankan `npm test` tetap memicu inisialisasi Nuxt untuk proyek `nuxt`, sehingga log peringatan modul SEO/i18n ikut tercetak. Ini normal, bukan kegagalan.
- `@nuxt/test-utils` menulis `.nuxtrc` (`setups.@nuxt/test-utils`). Berkas itu di-commit agar versi integrasi konsisten antar mesin.
- E2E browser belum dicakup; bila dibutuhkan nanti, tambahkan proyek `e2e` dengan environment `node` dan `@nuxt/test-utils/e2e`.

## Alternatif yang ditolak

- Satu environment `nuxt` untuk semua tes: setiap tes membayar biaya inisialisasi Nuxt, dan tes fungsi murni jadi rapuh terhadap konfigurasi modul.
- Jest: tidak terintegrasi dengan Vite/Nuxt 4 dan butuh konfigurasi transform ganda.
