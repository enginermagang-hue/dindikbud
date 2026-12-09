# ADR-0004: Superpowers diambil sebagian, plugin-nya ditolak

**Status:** diterima
**Tanggal:** 2026-12-09

## Konteks

`obra/superpowers` (v7.0.2, MIT) menawarkan 14 skill plus sebuah plugin OpenCode. Instalasi resminya menambahkan `superpowers@git+https://github.com/obra/superpowers.git` ke array `plugins`, yang membuat plugin menyuntikkan sebuah *bootstrap* ke pesan user pertama setiap sesi:

- Menyatakan bahwa jika ada "1% kemungkinan" sebuah skill berlaku, skill itu **wajib** dipanggil.
- Memerintahkan `brainstorming` **sebelum plan mode** dan sebelum skill lain.

Repo ini sudah memakai skill engineering dari `mattpocock/skills`, dengan entry point `/grill-with-docs` dan aturan proyek di `AGENTS.md` (agents.md sebagai otoritas, alur `GLOSSARY.md` + ADR).

## Keputusan

Plugin superpowers **tidak dipasang**. Tiga skill yang tidak punya padanan lokal diambil sebagai berkas biasa di `.agents/skills/`:

| Skill | Alasan diambil |
| --- | --- |
| `verification-before-completion` | Tidak ada padanan. Menutup kegagalan nyata: klaim "typecheck lolos" saat proses sebenarnya exit 134 karena OOM. |
| `receiving-code-review` | `code-review` hanya mengatur cara *memberi* review. Sisi penerima tidak tercakup. |
| `systematic-debugging` (+ 3 doc teknik) | `diagnosing-bugs` mengatur pembuatan feedback loop, tetapi tidak memuat disiplin 4 fase dan teknik `root-cause-tracing` / `defense-in-depth` / `condition-based-waiting`. |

Ditolak: `using-superpowers` (bootstrap), `brainstorming`, `writing-plans`, `executing-plans`, `subagent-driven-development`, `test-driven-development`, `requesting-code-review`, `finishing-a-development-branch`, `writing-skills` — semuanya sudah tercakup atau bertabrakan dengan alur mattpocock.

Ditolak dengan alasan teknis tambahan:

- `dispatching-parallel-agents` — `implement-spec` sudah memakai task graph + frontier + subagent paralel.
- `using-git-worktrees` — seluruh contoh perintahnya bash POSIX (`$GIT_DIR`, `2>/dev/null`), tidak jalan di PowerShell; OpenCode sudah punya worktree native.

## Konsekuensi

- **Nol overhead token** per request. Tidak ada bootstrap yang disuntikkan, tidak ada 14 deskripsi skill tambahan.
- `AGENTS.md` tetap otoritatif; `/grill-with-docs` tetap menjadi pintu masuk perencanaan.
- Skill yang di-vendor **tidak** ada di `skills-lock.json`, sehingga `npx skills@latest update` tidak akan memperbaruinya. Setiap skill membawa `UPSTREAM.md` berisi tag, commit SHA, dan daftar modifikasi lokal.
- Dua referensi antar-skill di `systematic-debugging/SKILL.md` ditulis ulang dari prefiks `superpowers:` ke ID lokal (`tdd`, `verification-before-completion`), karena prefiks itu tidak resolve di sini.
- Bila suatu saat metodologi penuh superpowers diinginkan, jalur bersihnya adalah mencopot skill engineering mattpocock lebih dulu, bukan menjalankan keduanya berdampingan.

## Alternatif yang ditolak

- **Plugin penuh (global atau project).** Bootstrap akan menang atas `AGENTS.md` dan atas `/grill-with-docs` karena ia masuk sebagai pesan user, bukan system prompt. Dua resep untuk fase kerja yang sama membuat model memilih secara arbitrer.
- **Semua 14 skill di-vendor tanpa plugin.** Menghilangkan bentrok bootstrap, tetapi menduplikasi 11 skill yang sudah ada dan menambah ~11 deskripsi skill ke setiap request.
- **Mengganti mattpocock sepenuhnya dengan superpowers.** Layak secara teknis, tetapi membuang setup `GLOSSARY.md`/ADR/tracker lokal yang sudah berjalan dan mengikat ke metodologi yang secara eksplisit "memiliki proses".
