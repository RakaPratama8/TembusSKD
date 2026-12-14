# TembusSKD

Latihan SKD CPNS 2026 gratis, tanpa daftar dan tanpa login: **https://tembusskd.praaatama-raka.workers.dev**

- **Simulasi 110 soal dalam 100 menit:** TWK 30, TIU 35, TKP 45, dengan timer seperti CAT.
- **Latihan per sub-materi:** mengikuti kisi-kisi KepmenPANRB Nomor 674 Tahun 2026.
- **Pembahasan dan analisis:** setiap soal dilengkapi pembahasan. Hasil latihan menampilkan proyeksi skor terhadap ambang batas dan sub-materi terlemah.
- **Soal hitungan dan figural tidak terbatas:** dibuat generator.
- **Bisa dipakai offline dan dipasang sebagai aplikasi (PWA):** progres tersimpan di perangkatmu (`localStorage`).

Tidak berafiliasi dengan BKN maupun KemenPANRB. Materi mengacu pada kisi-kisi SKD resmi, dan semua soal ditulis sendiri.

## Menjalankan secara lokal

Butuh Node.js 22 atau lebih baru.

```bash
npm install
npm run dev      # http://localhost:4321
npm run check    # cek tipe
npm test         # tes Vitest
npm run build    # build statis ke dist/
```

## Struktur

| Lokasi | Isi |
|---|---|
| `src/content/soal/` | Soal manual, satu berkas JSON per soal; nama berkas menjadi id |
| `src/lib/generator/` | Generator soal deterministik `generate(seed)` |
| `src/lib/soal.ts` | Tipe `Soal` dan skema validasi |
| `src/pages/` | Halaman beranda, latihan, hasil, statistik, Kenali SKD |
| `docs/` | Spesifikasi dan riset |

## Berkontribusi

Temukan soal yang keliru? Tekan **Laporkan soal** di halaman latihan atau pembahasan. Untuk kontribusi kode atau soal, baca [CONTRIBUTING.md](CONTRIBUTING.md).

## Lisensi

- Kode: [MIT](LICENSE).
- Isi soal: [CC BY-NC-SA 4.0](LICENSE-SOAL.md).
