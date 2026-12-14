# Spec: MVP Modul TIU — TembusSKD

Status: draft · Dibuat: 14 Des 2026 · Pemilik: Raka

## 1. Masalah

Peserta SKD CPNS gugur jika **satu** subtes di bawah nilai ambang batas (KepmenPANRB 674/2026: TWK 65, TIU 80, TKP 166). TIU punya 35 soal × 5 poin dan bergantung pada kecepatan (~1 menit per soal). Soal latihan gratis sudah banyak, tetapi peserta tidak tahu **sub-tipe TIU mana** yang membuat skornya jatuh: salah konsep atau terlalu lambat.

SKD berlangsung 2–21 Feb 2027. Situs yang terbit setelah pertengahan Januari hampir tidak terpakai pada siklus ini.

## 2. Tujuan

1. Pengguna bisa berlatih TIU per sub-tipe dan melihat **akurasi + detik per soal** untuk setiap sub-tipe.
2. Pengguna tahu apakah skor latihannya sudah melewati ambang 80 (proyeksi ke 35 soal).
3. Soal numerik tidak pernah habis (dihasilkan generator), tanpa memakai ulang materi berhak cipta.
4. Pemilik (Raka) memakai situs ini setiap hari untuk persiapan SKD-nya sendiri.

## 3. Bukan tujuan (v1)

| Tidak dibangun | Alasan |
|---|---|
| Soal figural (serial, analogi, matriks) | Butuh gambar; mahal dibuat. Latihan dari PDF. |
| TWK dan TKP | Modul berikutnya, setelah TIU terbukti dipakai. |
| Simulasi CAT penuh 110 soal | Stok soal verbal belum cukup. |
| Login, akun, sinkron antarperangkat, leaderboard | Butuh backend; tidak perlu untuk tujuan di atas. |
| Mengunggah ulang soal dari PDF pihak ketiga | Risiko hak cipta. PDF hanya rujukan pola. |

## 4. Taksonomi sub-tipe TIU

Mengikuti rincian TIU terbaru (dirujuk dari materi latihan 2026).

| Kelompok | Sub-tipe (`subtipe`) | Sumber soal v1 |
|---|---|---|
| Numerik | `deret-angka` | Generator |
| Numerik | `berhitung` | Generator |
| Numerik | `perbandingan-kuantitatif` | Generator |
| Numerik | `soal-cerita` | Manual (generator templat di P1) |
| Verbal | `silogisme` | Manual |
| Verbal | `penalaran-induktif` | Manual |
| Verbal | `penalaran-analitis` | Manual |
| Figural | — | Di luar v1 |

## 5. Model data

```ts
type Subtipe =
  | 'deret-angka' | 'berhitung' | 'perbandingan-kuantitatif' | 'soal-cerita'
  | 'silogisme' | 'penalaran-induktif' | 'penalaran-analitis';

interface Soal {
  id: string;            // manual: 'silogisme-001'; generated: 'deret-angka:<seed>'
  subtipe: Subtipe;
  pertanyaan: string;
  opsi: [string, string, string, string, string]; // A–E, harus unik
  kunci: 0 | 1 | 2 | 3 | 4;
  pembahasan: string;
  sumber: 'generated' | 'manual';
}

interface Jawaban {        // disimpan di localStorage
  soalId: string;
  subtipe: Subtipe;
  dipilih: number | null;  // null = kosong
  benar: boolean;
  detik: number;
  waktu: string;           // ISO timestamp
}
```

- Soal manual disimpan di Astro content collection, divalidasi Zod saat build.
- Generator: `generate(seed: number): Soal`, deterministik. Seed yang sama menghasilkan soal yang sama, jadi soal hasil generator bisa dilaporkan dengan ID-nya.

## 6. Alur pengguna

1. **Beranda** → pilih sub-tipe atau "Campuran".
2. **Sesi latihan**: 10 soal, timer total terlihat, satu soal per layar, bisa lompat antarsoal, tombol "Selesai".
3. **Hasil**: skor, akurasi, detik rata-rata per soal, rincian per sub-tipe, proyeksi skor TIU (akurasi × 35 × 5) dibanding ambang 80. Pembahasan setiap soal. Link traktir di sini.
4. **Statistik saya**: akurasi dan kecepatan per sub-tipe dari seluruh riwayat; sub-tipe ditandai **rawan** jika akurasi < 60% atau rata-rata > 70 detik.

## 7. Kebutuhan

### P0 — wajib untuk rilis

| # | Kebutuhan | Kriteria penerimaan |
|---|---|---|
| P0-1 | Generator `deret-angka`, `berhitung`, `perbandingan-kuantitatif` | Tiap generator punya tes Vitest yang menjalankan ≥ 1.000 seed: kunci benar, 5 opsi unik, tidak ada `NaN`/`Infinity`, angka tidak lebih dari 6 digit. |
| P0-2 | Minimal 15 soal manual per sub-tipe verbal (45 total) dan 10 `soal-cerita` | Build gagal jika skema Zod tidak terpenuhi. Semua soal ditulis sendiri. |
| P0-3 | Sesi latihan 10 soal | Bisa memilih, mengubah, dan mengosongkan jawaban. Waktu per soal tercatat walau berpindah soal. Muat ulang halaman tidak menghapus sesi yang sedang berjalan. |
| P0-4 | Halaman hasil + pembahasan | Skor dihitung benar × 5, salah/kosong 0. Proyeksi TIU dan status vs ambang 80 tampil. |
| P0-5 | Statistik per sub-tipe | Dihitung dari `localStorage`. Status **rawan** sesuai aturan di §6. Tampilan kosong yang jelas jika belum ada riwayat. |
| P0-6 | Tombol "Laporkan soal" | Membuka form eksternal dengan `soalId` sudah terisi. |
| P0-7 | Tampil baik di layar 360 px | Semua alur bisa diselesaikan di HP tanpa scroll horizontal. |
| P0-8 | Deploy ke Cloudflare Workers (static assets, `wrangler.jsonc`) | Setiap push ke `main` ter-deploy otomatis. |

### P1 — setelah rilis

- Generator `soal-cerita` berbasis templat.
- Mode "drill rawan": sesi otomatis dari sub-tipe berstatus rawan.
- Ekspor/impor riwayat (file JSON) sebagai pengganti sinkron akun.
- Cloudflare Web Analytics.

### P2 — jangan dihalangi oleh desain v1

- Modul TWK dan TKP dengan model `Soal` yang sama (TKP perlu skor per opsi 1–5, jadi `kunci` nanti bisa diganti `skor: number[]`).
- Simulasi CAT 110 soal / 100 menit.
- Figural dengan gambar SVG.

## 8. Metrik keberhasilan

| Metrik | Target | Cara ukur |
|---|---|---|
| Pemakaian pribadi | Raka berlatih ≥ 5 hari/minggu sampai SKD | Riwayat `localStorage` |
| Akurasi TIU pribadi | Proyeksi ≥ 100 (aman di atas 80) sebelum 25 Jan 2027 | Halaman statistik |
| Validitas generator | Waktu & akurasi pada 20 soal generator tidak berbeda jauh (± 20%) dari 20 soal PDF sejenis | Uji manual sekali, minggu pertama |
| Pengguna publik | 300 sesi selesai dalam 2 minggu setelah rilis | Analitik (P1) |
| Kualitas | < 2% soal dilaporkan salah | Jumlah laporan / jumlah soal |

## 9. Pertanyaan terbuka

| Pertanyaan | Penjawab | Memblokir? |
|---|---|---|
| ~~Form laporan: Google Form atau Tally?~~ Diputuskan: Tally, dengan hidden field `soalId`. | Raka | Tidak |
| Nama domain: tetap `tembusskd.praaatama-raka.workers.dev` atau beli domain? | Raka | Tidak |
| Batas angka dan tingkat kesulitan generator agar mirip ujian? | Raka, uji dengan PDF | Ya, untuk P0-1 |
| Apakah soal manual perlu ditinjau orang lain sebelum rilis? | Raka | Tidak |

## 10. Jadwal

| Tanggal | Target |
|---|---|
| s.d. 21 Des 2026 | **Pendaftaran CPNS Raka selesai.** Scaffold Astro + deploy kosong. Generator `deret-angka` + tes. |
| 22–28 Des | Generator `berhitung`, `perbandingan-kuantitatif`. Sesi latihan + halaman hasil. |
| 29 Des – 4 Jan | Soal manual verbal + `soal-cerita`. Statistik. **Rilis publik.** |
| 5–11 Jan | Perbaikan dari laporan. P1 jika ada waktu. |
| 12 Jan → SKD | **Feature freeze.** Hanya perbaikan bug. |
