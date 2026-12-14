# Riset UI/UX situs latihan SKD

Diamati 14 Desember 2026, sebagai bahan pertimbangan UI/UX sebelum P2. Situs yang diamati: Simulasi CAT BKN (halaman masuk saja), JadiASN, rekrutmencpns.id, tryout.id, IDCPNS, dan halaman Play Store MisiPNS. Tidak ada akun yang dibuat; pengamatan terbatas pada halaman publik dan latihan gratis tanpa login.

## Pola yang berulang

| Pola | Contoh | TembusSKD sekarang |
|---|---|---|
| Meniru antarmuka CAT BKN: hitung mundur, bilah progres, grid nomor soal berwarna (terjawab, **ragu-ragu**, belum dijawab) | rekrutmencpns.id menampilkan contoh grid biru/oranye/putih | Grid dan timer ada, tetapi timer menghitung maju dan belum ada tanda ragu-ragu |
| Dua mode: **mode belajar** (kunci dan pembahasan langsung per soal) dan **mode tryout** (dinilai di akhir) | tryout.id | Hanya mode tryout |
| Hasil per subtes dibanding ambang batas, ditambah grafik perkembangan skor dan peringkat nasional | rekrutmencpns.id, IDCPNS, MisiPNS | Ada skor dan proyeksi TIU, belum ada grafik perkembangan; peringkat butuh backend |
| Drill soal yang salah sampai benar | JadiASN | Drill per sub-tipe rawan, belum per soal |
| Konten dikelompokkan bertingkat: kelompok, subtes, sub-tipe atau paket, dengan jumlah soal | tryout.id, JadiASN | Daftar sub-tipe tanpa jumlah soal atau akurasi |
| Halaman depan berisi ambang batas tiap subtes dan jadwal resmi BKN | rekrutmencpns.id | Belum ada |
| Freemium: sedikit soal gratis (mis. 5 soal per paket), login wajib, banner pembelian di atas soal | tryout.id, JadiASN, IDCPNS | Semua gratis, tanpa login |
| Pemasaran berat: promo, testimoni, maskot, statistik jumlah pengguna, tombol WhatsApp | JadiASN, rekrutmencpns.id, IDCPNS | Minimal |
| Fitur yang butuh tim atau backend: kelas live, pembahasan AI, notifikasi, peringkat | JadiASN, MisiPNS | Di luar lingkup |

## Rekomendasi untuk TembusSKD

Urut dari nilai tertinggi per usaha:

1. **Tombol "Ragu-ragu"** di sesi, dengan warna grid terpisah dan peringatan saat selesai. Murah, dan membiasakan pengguna dengan CAT asli.
2. **Mode belajar**: pilihan sebelum sesi untuk langsung melihat kunci dan pembahasan setelah menjawab. Cocok untuk sub-tipe yang masih rawan.
3. **Simulasi CAT (P2, #21)** meniru CAT: hitung mundur 100 menit, otomatis selesai saat waktu habis, skor per subtes dibanding ambang.
4. **Grafik perkembangan** skor per sesi di halaman statistik, dari riwayat `localStorage`.
5. **Drill soal salah**: ulang soal yang pernah dijawab salah. ID soal manual dan generator (`<subtipe>:<seed>`) sudah cukup untuk membuat ulang soalnya.
6. **Beranda** menampilkan ambang batas TWK/TIU/TKP dan akurasi per sub-tipe di samping tiap pilihan.

Yang sengaja tidak ditiru: login dan paywall, peringkat nasional, kelas live, pembahasan AI, serta halaman pemasaran yang panjang. Tanpa login dan sepenuhnya gratis adalah pembeda utama TembusSKD.

## Audit UI (skill UI/UX Pro Max), 14 Desember 2026

Diukur di 360 px pada beranda dan halaman latihan.

**Sudah baik:** kontras teks (teks redup 6,4:1; teks putih di tombol utama 6,7:1), semua tap target ≥ 44 px, tidak ada scroll horizontal, fokus keyboard terlihat, tanpa animasi sehingga `prefers-reduced-motion` belum diperlukan.

**Temuan, urut prioritas:**

1. **Batas komponen terlalu pucat.** Warna `--garis` (#d4d4d4) hanya 1,5:1 terhadap putih, padahal batas tombol dan kotak opsi perlu ≥ 3:1 (WCAG 1.4.11). Opsi jawaban paling terdampak karena bentuknya hanya terlihat dari garis.
2. **Opsi terpilih dibedakan dengan warna saja.** Tambahkan penanda bentuk, misalnya lingkaran huruf terisi dan ikon centang.
3. **Sisa waktu simulasi tidak diumumkan ke pembaca layar.** Timer memakai `aria-live="off"` (benar, agar tidak bicara tiap detik), tetapi peringatan 5 menit dan 1 menit perlu diumumkan sekali lewat wilayah `aria-live="polite"`.
4. **Belum ada tanda ragu-ragu** (dari riset situs lain): tombol "Ragu-ragu" dan warna grid ketiga, lengkap dengan legenda grid.
5. **Opsi figural di halaman hasil** membungkus teks alternatif di samping gambar sehingga barisnya berantakan. Taruh teks di bawah gambar atau sembunyikan secara visual.

**Rekomendasi skill yang tidak diambil:** palet ungu dan gaya claymorphism, serta font Baloo 2/Comic Neue. Rekomendasi itu untuk aplikasi belajar anak; pengguna TembusSKD adalah peserta CPNS dewasa yang berlatih untuk antarmuka CAT, jadi gaya minimal dengan font sistem tetap dipakai. Font web juga menambah beban unduhan tanpa manfaat keterbacaan yang berarti.
