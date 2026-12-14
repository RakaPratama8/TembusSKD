# TembusSKD

Situs latihan SKD CPNS 2026, gratis untuk publik (ada link traktir). Pemilik juga ikut SKD 2–21 Feb 2027 dan memakai situs ini untuk belajar sendiri. Lingkup, prioritas, dan jadwal ada di `docs/spec-mvp-tiu.md`. Baca spec itu sebelum menambah fitur. Fitur di luar P0 menunggu persetujuan pemilik.

## Arsitektur

- Astro + TypeScript strict, situs statis. Tanpa backend dan tanpa login. Progres pengguna disimpan di `localStorage`.
- `src/lib/soal.ts` adalah sumber tunggal tipe `Soal` dan `soalSchema`. Content collection dan generator memakai skema yang sama.
- Soal manual: satu file JSON per soal di `src/content/soal/`, dan nama file menjadi id.
- Soal generated: fungsi murni deterministik `generate(seed)`, dengan id `<subtipe>:<seed>`.

## Aturan

- Konten soal harus orisinal. PDF di `~/Documents/CPNS/SKD` hanya rujukan pola dan kisi-kisi, karena isinya berhak cipta.
- Setiap generator punya tes Vitest yang menjalankan ≥ 1.000 seed: kunci benar dan 5 opsi unik.
- Teks UI dalam Bahasa Indonesia. Layout harus nyaman di layar 360 px.
- Commit memakai Conventional Commits (`feat(tiu): ...`, `docs: ...`, `test: ...`, `chore: ...`).
- Progres dilacak di GitHub Issues dengan milestone "Rilis publik" dan "Feature freeze". Commit yang menyelesaikan sebuah issue menulis `(closes #n)` di pesannya. Setelah push, centang checklist issue itu (`gh issue edit n --body-file ...`), karena `closes` tidak mencentangnya.
- Sebelum commit, jalankan `npm run check`, `npm test`, dan `npm run build` sampai hijau.
