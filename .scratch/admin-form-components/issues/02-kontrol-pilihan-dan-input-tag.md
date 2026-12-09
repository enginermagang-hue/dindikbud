# 02: Kontrol pilihan dan input tag

**What to build:** Empat komponen tambahan yang menutup pola berulang di modal admin: toggle sakelar (dengan nada warna), checkbox berlabel plus deskripsi, input tag berbentuk chip (Enter untuk menambah, klik untuk menghapus), dan pemilih kartu berikon berbasis radio. Setelah tiket ini, semua kontrol pilihan di modal admin bisa dibangun tanpa markup ad-hoc.

**Blocked by:** 01 (Token styling dan primitif form).

**Status:** done

- [x] Toggle mendukung `v-model` boolean, label, deskripsi, nada warna (biru dan amber), serta keadaan disabled; seluruh area kartu dapat diklik.
- [x] Checkbox mendukung `v-model`, label, dan deskripsi opsional; label terhubung ke input lewat `id`/`for`.
- [x] Input tag mendukung `v-model` berupa array string, menambah tag lewat Enter, menolak duplikat dan nilai kosong, menghapus tag lewat tombol chip, serta meneruskan atribut `placeholder` dan `disabled`.
- [x] Pemilih kartu berikon mendukung `v-model` nilai tunggal, daftar opsi berisi nilai/judul/deskripsi/ikon, penanda terpilih yang jelas, dan navigasi keyboard (dapat difokus dan dipilih dengan Enter/Spasi).
- [x] Test komponen Nuxt mengunci: toggle mengubah boolean, checkbox mengubah boolean, tag bertambah saat Enter dan hilang saat tombol chip ditekan, kartu terpilih memperbarui model dan menandai pilihan aktif secara aksesibel.
- [x] `npm run test:nuxt` hijau dan typecheck hijau.
- [x] Tidak ada halaman admin yang diubah pada tiket ini.

## Comments

### Implementasi (selesai)

Berkas baru:

- `app/components/admin/form/Toggle.vue` (`AdminFormToggle`) - kartu label + deskripsi + sakelar; nada `blue`/`amber`/`emerald`.
- `app/components/admin/form/Checkbox.vue` (`AdminFormCheckbox`) - checkbox dengan label dan deskripsi.
- `app/components/admin/form/Tags.vue` (`AdminFormTags`) - chip tag + input; Enter dan koma menambah, Backspace pada input kosong menghapus tag terakhir, `max` membatasi jumlah.
- `app/components/admin/form/OptionCards.vue` (`AdminFormOptionCards`) - radio berbentuk kartu dengan slot `icon`, `columns` 1/2/3, `role="radiogroup"` + `role="radio"` + `aria-checked`.
- `test/nuxt/components/AdminFormChoice.spec.ts` - 12 test.

Keputusan yang diambil:

1. Tipe `OptionCard` ditaruh di `app/utils/form-styles.ts` (bukan diekspor dari `<script setup>`), mengikuti alasan yang sama seperti `SelectOption` pada tiket 01.
2. Toggle memakai `<input type="checkbox" class="peer sr-only">` + span trek, bukan tombol kustom, agar perilaku keyboard dan `Space` gratis dari browser.
3. `AdminFormTags` memakai satu handler `onKeydown` (bukan tiga direktif `@keydown.enter`/`@keydown.,`/`@keydown.backspace`) karena tiga direktif pada elemen yang sama saling menimpa saat digabung dengan `v-bind="$attrs"`.
4. Backspace pada input kosong menghapus tag terakhir - perilaku yang lazim pada input chip dan menghindari kebutuhan tombol hapus per chip saat mengedit cepat.

Bukti verifikasi:

- `npx vitest run --project nuxt test/nuxt/components/AdminFormChoice.spec.ts` -> 12 passed.
- `npm test` -> 6 files, 60 tests passed, exit 0.
- `npx nuxt typecheck` -> exit 0, tanpa error TS.
