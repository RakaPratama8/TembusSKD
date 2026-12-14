# Berkontribusi ke TembusSKD

Terima kasih sudah mau membantu! Situs ini gratis untuk semua pejuang CPNS. Panduan ini menjaga mutu soal dan kode tetap tinggi.

Dengan berkontribusi, kamu setuju mengikuti [Kode Etik](CODE_OF_CONDUCT.md). Kamu juga setuju kontribusimu dilisensikan dengan MIT untuk kode dan [CC BY-NC-SA 4.0](LICENSE-SOAL.md) untuk soal.

## Cara membantu

- **Lapor soal keliru:** tekan **Laporkan soal** di situs, atau buka issue dengan templat *Laporkan soal*. Sertakan id soal (contoh: `silogisme-004` atau `deret-angka:1234`) dan sumber rujukannya.
- **Lapor bug:** buka issue dengan templat *Laporkan bug*. Sertakan perangkat, browser, dan langkah untuk mengulanginya.
- **Usul fitur:** buka issue dengan templat *Usul fitur* **sebelum** menulis kode. Lingkup situs dijaga ketat di [`docs/spec-mvp-tiu.md`](docs/spec-mvp-tiu.md), dan fitur di luar prioritas P0 perlu persetujuan pemilik.

## Aturan soal

- **Wajib orisinal.** Jangan menyalin soal dari buku, bimbel, PDF, atau situs lain, termasuk dengan sedikit parafrase. Materi berhak cipta hanya boleh dijadikan rujukan pola dan kisi-kisi.
- Satu soal = satu berkas JSON di `src/content/soal/`, dengan nama `<subtipe>-<nomor>.json`. Bentuknya harus lolos `soalSchema` di `src/lib/soal.ts`.
- **TWK/TIU:** isi `kunci` (0–4) dan 5 opsi yang unik.
- **TKP:** isi `skor` berisi 1–5 masing-masing tepat sekali, tanpa `kunci`. Pembahasan diawali `Urutan poin: ...`.
- **Pembahasan** menjelaskan kenapa jawaban benar *dan* kenapa opsi lain kurang tepat.
- **Fakta** (pasal, tanggal, undang-undang) wajib bisa dicek ke sumber resmi. Cantumkan sumbernya di deskripsi PR.
- **Jangan biarkan pola bocor:** sebarkan posisi kunci di A–E, dan jangan selalu jadikan opsi terbaik sebagai yang terpanjang. Ada tes yang menjaga hal ini.

## Aturan kode

- Astro + TypeScript strict. Situs statis tanpa backend dan tanpa login.
- Teks antarmuka dalam Bahasa Indonesia, dan tampilan harus nyaman di layar 360 px.
- **Generator** berupa fungsi murni deterministik dan wajib punya tes Vitest yang menjalankan minimal 1.000 seed. Tes memeriksa kunci benar dan 5 opsi unik.
- Sebelum membuka PR, pastikan ketiganya hijau:

  ```bash
  npm run check && npm test && npm run build
  ```

- Pesan commit memakai [Conventional Commits](https://www.conventionalcommits.org/id/v1.0.0/), contoh: `feat(tiu): ...`, `fix(tkp): ...`, `docs: ...`, `test: ...`, `chore: ...`.

## Alur PR

1. Fork repositori, lalu buat branch dari `main`.
2. Buat perubahan kecil yang fokus. Satu PR untuk satu hal.
3. Isi templat PR, lalu tautkan issue terkait (`closes #n`).
