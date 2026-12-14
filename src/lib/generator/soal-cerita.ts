import type { Soal } from '../soal';
import { ribuan, susunOpsi, validAngka } from './opsi';
import { buatRng, type Rng } from './rng';

export const JENIS_CERITA = ['kerja-bersama', 'diskon', 'rata-rata', 'perbandingan', 'pekerja', 'umur', 'waktu-tempuh'] as const;
type Jenis = (typeof JENIS_CERITA)[number];

interface Draf {
  pertanyaan: string;
  jawab: number;
  /** Jawaban dari kesalahan umum; dipakai sebagai pengecoh. */
  naif: number[];
  format: (n: number) => string;
  pembahasan: string;
}

const NAMA = ['Rani', 'Tono', 'Sari', 'Bayu', 'Dewi', 'Agus', 'Lina', 'Fajar', 'Nina', 'Hendra'];
const rupiah = (n: number) => `Rp${ribuan(n)}`;
const jam = (menit: number) => `${String(Math.floor(menit / 60)).padStart(2, '0')}.${String(menit % 60).padStart(2, '0')}`;
const duaNama = (rng: Rng) => {
  const [a, b] = rng.acak(NAMA);
  return [a!, b!] as const;
};

// Pasangan (a, b, t) dengan 1/a + 1/b = 1/t, agar waktu kerja bersama bulat.
const KERJA: [number, number, number][] = [
  [3, 6, 2], [4, 12, 3], [6, 12, 4], [10, 15, 6], [12, 24, 8], [6, 30, 5], [20, 30, 12], [9, 18, 6],
  [8, 24, 6], [12, 36, 9], [15, 30, 10], [18, 36, 12], [14, 35, 10], [10, 40, 8], [21, 42, 14], [12, 60, 10],
];

const BUAT: Record<Jenis, (rng: Rng) => Draf | null> = {
  'kerja-bersama': (rng) => {
    const [a, b, t] = rng.pilih(KERJA);
    const [x, y] = duaNama(rng);
    const tugas = rng.pilih(['menginput data pelamar', 'memeriksa berkas', 'merekap laporan', 'menyusun arsip']);
    return {
      pertanyaan: `${x} dapat ${tugas} seorang diri dalam ${a} jam, sedangkan ${y} dalam ${b} jam. Jika mereka bekerja bersama, pekerjaan itu selesai dalam waktu ....`,
      jawab: t,
      naif: [(a + b) / 2, b - a, a + b],
      format: (n) => `${n} jam`,
      pembahasan: `Dalam 1 jam, ${x} menyelesaikan 1/${a} bagian dan ${y} 1/${b} bagian. Bersama: 1/${a} + 1/${b} = 1/${t} bagian per jam. Jadi pekerjaan selesai dalam ${t} jam.`,
    };
  },

  diskon: (rng) => {
    const harga = rng.int(2, 60) * 50_000;
    const d1 = rng.pilih([10, 20, 25, 30, 40]);
    const d2 = rng.pilih([10, 20, 25]);
    const setelah1 = (harga * (100 - d1)) / 100;
    const bayar = (setelah1 * (100 - d2)) / 100;
    if (!Number.isInteger(bayar / 1_000)) return null;
    const barang = rng.pilih(['printer', 'lemari arsip', 'kursi kantor', 'proyektor', 'meja rapat']);
    // Opsi dalam ribuan rupiah agar pengecoh dekat tetap bulat.
    return {
      pertanyaan: `Harga sebuah ${barang} ${rupiah(harga)}. Toko memberi diskon ${d1}%, lalu diskon tambahan ${d2}% dari harga setelah diskon pertama. Harga yang harus dibayar adalah ....`,
      jawab: bayar / 1_000,
      naif: [(harga * (100 - d1 - d2)) / 100_000, setelah1 / 1_000, (harga * (100 - d2)) / 100_000],
      format: (n) => rupiah(n * 1_000),
      pembahasan: `Setelah diskon ${d1}%: ${100 - d1}% × ${rupiah(harga)} = ${rupiah(setelah1)}. Setelah diskon tambahan ${d2}%: ${100 - d2}% × ${rupiah(setelah1)} = ${rupiah(bayar)}. Diskon bertingkat tidak sama dengan diskon ${d1 + d2}% sekaligus.`,
    };
  },

  'rata-rata': (rng) => {
    const n = rng.int(4, 12);
    const r = rng.int(60, 85);
    const naik = rng.int(1, 3);
    const baru = (n + 1) * (r + naik) - n * r;
    if (baru > 100) return null;
    return {
      pertanyaan: `Nilai rata-rata ${n} peserta pelatihan adalah ${r}. Setelah satu peserta baru bergabung, nilai rata-rata menjadi ${r + naik}. Nilai peserta baru tersebut adalah ....`,
      jawab: baru,
      naif: [r + naik, r + naik * n, baru - naik],
      format: String,
      pembahasan: `Jumlah nilai ${n} peserta = ${n} × ${r} = ${n * r}. Jumlah nilai ${n + 1} peserta = ${n + 1} × ${r + naik} = ${(n + 1) * (r + naik)}. Nilai peserta baru = ${(n + 1) * (r + naik)} − ${n * r} = ${baru}.`,
    };
  },

  perbandingan: (rng) => {
    const rasio = [rng.int(1, 6), rng.int(1, 6), rng.int(1, 6)];
    if (new Set(rasio).size < 3) return null;
    const jumlah = rasio[0]! + rasio[1]! + rasio[2]!;
    const satuan = rng.int(1, 6) * 100_000;
    const total = jumlah * satuan;
    const i = rng.int(0, 2);
    const kelompok = ['A', 'B', 'C'];
    // Opsi dalam kelipatan Rp50.000.
    return {
      pertanyaan: `Dana bantuan sebesar ${rupiah(total)} dibagikan kepada tiga kelompok tani, yaitu A, B, dan C, dengan perbandingan ${rasio.join(' : ')}. Bagian kelompok ${kelompok[i]} adalah ....`,
      jawab: (rasio[i]! * satuan) / 50_000,
      naif: [...rasio.filter((_, k) => k !== i).map((r) => (r * satuan) / 50_000), total / 3 / 50_000],
      format: (n) => rupiah(n * 50_000),
      pembahasan: `Jumlah perbandingan = ${rasio.join(' + ')} = ${jumlah}. Bagian ${kelompok[i]} = ${rasio[i]}/${jumlah} × ${rupiah(total)} = ${rupiah(rasio[i]! * satuan)}.`,
    };
  },

  pekerja: (rng) => {
    const p = rng.int(4, 30);
    const d = rng.int(6, 40);
    const d2 = rng.int(Math.ceil(d / 2), d - 1);
    const total = (p * d) / d2;
    if (!Number.isInteger(total)) return null;
    return {
      pertanyaan: `Sebuah pekerjaan dapat diselesaikan oleh ${p} pekerja dalam ${d} hari. Agar pekerjaan itu selesai dalam ${d2} hari, banyak pekerja tambahan yang diperlukan adalah ....`,
      jawab: total - p,
      naif: [total, d - d2, (p * d2) / d],
      format: (n) => `${n} orang`,
      pembahasan: `Perbandingan berbalik nilai: ${p} × ${d} = n × ${d2}, sehingga n = ${total} pekerja. Pekerja tambahan = ${total} − ${p} = ${total - p} orang.`,
    };
  },

  umur: (rng) => {
    const k = rng.int(3, 6);
    const m = rng.int(2, k - 1);
    const n = rng.int(2, 12);
    const x = (n * (m - 1)) / (k - m);
    if (!Number.isInteger(x) || x < 3 || x > 20) return null;
    return {
      pertanyaan: `Umur seorang ibu sekarang ${k} kali umur anaknya. ${n} tahun lagi, umur ibu menjadi ${m} kali umur anaknya. Umur anak sekarang adalah ....`,
      jawab: x,
      naif: [x + n, k * x, n],
      format: (v) => `${v} tahun`,
      pembahasan: `Misalkan umur anak x, maka umur ibu ${k}x. ${n} tahun lagi: ${k}x + ${n} = ${m}(x + ${n}) → ${k}x + ${n} = ${m}x + ${m * n} → ${k - m === 1 ? '' : k - m}x = ${m * n - n}${k - m === 1 ? '' : ` → x = ${x}`}. Umur anak sekarang ${x} tahun.`,
    };
  },

  'waktu-tempuh': (rng) => {
    const v = rng.pilih([40, 45, 50, 60, 75, 80]);
    const menitTempuh = rng.int(3, 16) * 15;
    const jarak = (v * menitTempuh) / 60;
    if (!Number.isInteger(jarak)) return null;
    const berangkat = rng.int(5 * 4, 14 * 4) * 15;
    const tiba = berangkat + menitTempuh;
    const lama = `${Math.floor(menitTempuh / 60)} jam${menitTempuh % 60 ? ` ${menitTempuh % 60} menit` : ''}`;
    return {
      pertanyaan: `Sebuah mobil dinas berangkat pukul ${jam(berangkat)} dan menempuh jarak ${jarak} km dengan kecepatan rata-rata ${v} km/jam tanpa berhenti. Mobil itu tiba di tujuan pukul ....`,
      jawab: tiba,
      naif: [tiba - 30, tiba + 30, tiba + 15, tiba - 15],
      format: jam,
      pembahasan: `Waktu tempuh = jarak : kecepatan = ${jarak} : ${v} jam = ${lama}. Pukul ${jam(berangkat)} + ${lama} = pukul ${jam(tiba)}.`,
    };
  },
};

export type SoalCerita = Soal & { meta: { jenis: Jenis } };

export function buatSoal(seed: number): SoalCerita {
  const rng = buatRng(seed);
  for (;;) {
    const jenis = rng.pilih(JENIS_CERITA);
    const draf = BUAT[jenis](rng);
    if (!draf || !validAngka(draf.jawab)) continue;
    const { opsi, kunci } = susunOpsi(rng, draf.jawab, draf.naif.filter(Number.isInteger), draf.format);
    return {
      id: `soal-cerita:${seed}`,
      sumber: 'generated',
      subtipe: 'soal-cerita',
      pertanyaan: draf.pertanyaan,
      opsi,
      kunci,
      pembahasan: draf.pembahasan,
      meta: { jenis },
    };
  }
}
