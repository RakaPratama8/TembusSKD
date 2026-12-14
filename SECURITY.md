# Kebijakan Keamanan

TembusSKD adalah situs statis tanpa backend dan tanpa akun. Data latihan pengguna hanya tersimpan di `localStorage` perangkat masing-masing.

Meski begitu, celah keamanan tetap mungkin ada, misalnya:

- XSS;
- kebocoran data `localStorage`;
- service worker yang menyajikan konten berbahaya;
- dependensi yang rentan.

## Melaporkan celah keamanan

**Jangan laporkan celah keamanan lewat issue publik.**

Gunakan **Report a vulnerability** di tab [Security](https://github.com/RakaPratama8/TembusSKD/security/advisories/new) repositori ini. Laporanmu hanya bisa dilihat oleh pengelola.

Sertakan:

- jenis celah dan halaman atau berkas yang terdampak;
- langkah untuk mengulanginya;
- dampak yang mungkin terjadi.

Laporan akan ditanggapi secepatnya, biasanya dalam 7 hari. Perbaikan dirilis lewat branch `main`, yang otomatis ter-deploy.

## Versi yang didukung

Hanya versi terbaru di branch `main` (yang sedang live) yang menerima perbaikan keamanan.
