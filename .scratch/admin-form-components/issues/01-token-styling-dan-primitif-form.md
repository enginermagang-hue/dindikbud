# 01: Token styling dan primitif form

**What to build:** Satu modul token styling (class untuk kontrol, ukuran, keadaan, label, hint, error, counter, kartu section) plus lima komponen primitif: field wrapper, input, textarea, select, dan tombol. Setelah tiket ini, seorang pengembang bisa membangun satu form kecil yang tampil konsisten tanpa menulis class Tailwind sendiri, dan kontrak komponennya dikunci oleh test.

**Blocked by:** None (can start immediately).

**Status:** done

- [x] Modul token styling berisi literal class (agar terdeteksi pemindai `@source` Tailwind v4) dan mengekspor fungsi untuk basis kontrol, ukuran (kecil/sedang/besar), keadaan (fokus/tidak valid/disabled), label, hint, error, counter, kartu section, baris aksi.
- [x] Semua token memakai variabel tema (`--surface`, `--surface-2`, `--border`, `--text`, `--text-secondary`, `--text-muted`); tidak ada `bg-white` atau `slate-*`.
- [x] Field wrapper merender label, penanda wajib isi, hint, pesan error, dan counter karakter; label terhubung ke kontrol lewat `id`/`for`; hint memakai `aria-describedby`; error memakai `aria-invalid`.
- [x] Input mendukung `v-model`, tipe teks/email/url/number/password/date/datetime-local, slot prefix dan suffix, serta meneruskan atribut lain (`placeholder`, `disabled`, `maxlength`, `autocomplete`, listener) ke elemen `<input>`.
- [x] Textarea mendukung `v-model`, jumlah baris, dan atribut native yang sama.
- [x] Select mendukung `v-model`, daftar opsi terstruktur maupun slot `<option>` manual.
- [x] Tombol mendukung varian primary/secondary/ghost/danger, tiga ukuran, status loading (tidak bisa diklik ulang, menampilkan indikator), dan mode lebar penuh.
- [x] Test komponen Nuxt mengunci: `v-model` dua arah, atribut jatuh ke elemen native, `disabled` menonaktifkan kontrol, error memunculkan pesan dan `aria-invalid`, `id`/`for` terhubung, `maxlength` memunculkan counter, tombol loading tidak bisa diklik ulang.
- [x] `npm run test:nuxt` hijau dan typecheck hijau (heap dinaikkan sesuai catatan repo).
- [x] Tidak ada halaman admin yang diubah pada tiket ini.

## Comments

### Implementasi (selesai)

Berkas baru:

- `app/utils/form-styles.ts` - token styling. Mengekspor `controlClass(size, tone, extra)`, `textareaClass(tone, extra)`, `buttonClass(variant, size, block)`, konstanta `labelClass`, `hintClass`, `errorClass`, `counterClass`, `requiredMarkClass`, `sectionCardClass`, `actionBarClass`, serta tipe `ControlSize`, `ControlTone`, `ButtonVariant`, `SelectOption`.
- `app/composables/useFormField.ts` - injection key `formFieldKey` + `useFormField()`. Dipakai kontrol untuk mengambil `controlId`, `describedBy`, `invalid`, `required` dari field wrapper.
- `app/components/admin/form/Field.vue` (`AdminFormField`) - label + wajib isi + hint + error + counter; menyediakan konteks ke kontrol di dalamnya.
- `app/components/admin/form/Input.vue` (`AdminFormInput`), `Textarea.vue`, `Select.vue`, `Button.vue`.
- `test/nuxt/components/AdminFormPrimitives.spec.ts` - 19 test.

Keputusan yang diambil saat implementasi:

1. `defineModel()` dipakai di semua kontrol. Modifier `.number` ditangani manual di `AdminFormInput` (nilai kosong jadi string kosong, bukan `0`), karena field angka di modal admin memang opsional.
2. `SelectOption` diletakkan di modul token, bukan diekspor dari `<script setup>` komponen, karena tipe dari `<script setup>` tidak bisa diimpor.
3. Penghubung label-kontrol memakai `provide`/`inject` (`useFormField`), bukan `$attrs` parsing. Dengan begitu pemanggil tidak perlu menyambungkan `id`/`aria-describedby` sendiri, dan kontrol tetap bekerja saat dipakai di luar field wrapper (atribut aksesibilitas jadi `undefined`, bukan error).
4. Ukuran `md` disamakan ke `h-11` (setara `h-[44px]` lama) sebagai default form modal; `sm` = `h-9` untuk baris filter/tabel; `lg` = `h-12` untuk field utama.

Bukti verifikasi:

- `npx vitest run --project nuxt test/nuxt/components/AdminFormPrimitives.spec.ts` -> 19 passed.
- `npm test` -> 4 files, 36 tests passed, exit 0.
- `npx nuxt typecheck` -> exit 0, tanpa error TS.
- Tidak ada berkas di `app/pages/admin` atau `app/components/admin` lama yang tersentuh (`git status` hanya menampilkan berkas baru).
