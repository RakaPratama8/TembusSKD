import { describe, expect, it } from 'vitest';
import { soalSchema } from '../soal';
import { buatSoal, JENIS_CERITA } from './soal-cerita';

const angka = (s: string) => Number(s.replace(/\./g, ''));
const jam = (s: string) => {
  const [h, m] = s.split('.').map(Number);
  return h! * 60 + m!;
};

/** Hitung ulang jawaban langsung dari teks soal (tanpa logika generator), dalam bentuk teks opsi. */
function jawabanDariTeks(t: string): string {
  let m: RegExpMatchArray | null;
  if ((m = t.match(/dalam (\d+) jam, sedangkan \w+ dalam (\d+) jam/))) {
    const [a, b] = [Number(m[1]), Number(m[2])];
    return `${(a * b) / (a + b)} jam`;
  }
  if ((m = t.match(/Rp([\d.]+)\. Toko memberi diskon (\d+)%, lalu diskon tambahan (\d+)%/))) {
    const bayar = (angka(m[1]!) * (100 - Number(m[2])) * (100 - Number(m[3]))) / 10_000;
    return `Rp${bayar.toLocaleString('id-ID')}`;
  }
  if ((m = t.match(/rata-rata (\d+) peserta pelatihan adalah (\d+)\. .* menjadi (\d+)\./))) {
    const [n, r, r2] = [Number(m[1]), Number(m[2]), Number(m[3])];
    return String((n + 1) * r2 - n * r);
  }
  if ((m = t.match(/sebesar Rp([\d.]+) .* perbandingan (\d+) : (\d+) : (\d+)\. Bagian kelompok ([ABC])/))) {
    const rasio = [Number(m[2]), Number(m[3]), Number(m[4])];
    const bagian = (angka(m[1]!) * rasio['ABC'.indexOf(m[5]!)]!) / (rasio[0]! + rasio[1]! + rasio[2]!);
    return `Rp${bagian.toLocaleString('id-ID')}`;
  }
  if ((m = t.match(/oleh (\d+) pekerja dalam (\d+) hari\. Agar pekerjaan itu selesai dalam (\d+) hari/))) {
    const [p, d, d2] = [Number(m[1]), Number(m[2]), Number(m[3])];
    return `${(p * d) / d2 - p} orang`;
  }
  if ((m = t.match(/sekarang (\d+) kali umur anaknya\. (\d+) tahun lagi, umur ibu menjadi (\d+) kali/))) {
    const [k, n, k2] = [Number(m[1]), Number(m[2]), Number(m[3])];
    const x = [...Array(100).keys()].find((v) => k * v + n === k2 * (v + n));
    return `${x} tahun`;
  }
  if ((m = t.match(/pukul (\d\d\.\d\d) dan menempuh jarak (\d+) km dengan kecepatan rata-rata (\d+) km\/jam/))) {
    const tiba = jam(m[1]!) + (Number(m[2]) / Number(m[3])) * 60;
    return `${String(Math.floor(tiba / 60)).padStart(2, '0')}.${String(tiba % 60).padStart(2, '0')}`;
  }
  throw new Error(`templat tidak dikenal: ${t}`);
}

describe('buatSoal soal-cerita', () => {
  const semua = Array.from({ length: 2000 }, (_, seed) => ({ seed, soal: buatSoal(seed) }));

  it('lolos soalSchema dan id sesuai seed', () => {
    for (const { seed, soal } of semua) {
      expect(soalSchema.safeParse(soal).success, `seed ${seed}`).toBe(true);
      expect(soal.id).toBe(`soal-cerita:${seed}`);
    }
  });

  it('kunci sama dengan jawaban yang dihitung ulang dari teks soal', () => {
    for (const { seed, soal } of semua) {
      expect(soal.opsi[soal.kunci!], `seed ${seed}: ${soal.pertanyaan}`).toBe(jawabanDariTeks(soal.pertanyaan));
    }
  });

  it('tanpa NaN/Infinity; angka ≤ 6 digit kecuali rupiah (< Rp10 juta)', () => {
    for (const { seed, soal } of semua) {
      const teks = [soal.pertanyaan, ...soal.opsi, soal.pembahasan].join(' ');
      expect(teks, `seed ${seed}`).not.toMatch(/NaN|Infinity|undefined/);
      for (const [, rp, n] of teks.matchAll(/(Rp)?(\d[\d.]*\d|\d)/g)) {
        const v = angka(n!);
        expect(v < (rp ? 10_000_000 : 1_000_000), `seed ${seed}: ${rp ?? ''}${n}`).toBe(true);
      }
      for (const o of soal.opsi) expect(o, `seed ${seed}`).not.toMatch(/(^|\D)-\d|Rp0\b|^0 /);
    }
  });

  it('deterministik dan semua jenis terpakai', () => {
    expect(buatSoal(11)).toEqual(buatSoal(11));
    expect(new Set(semua.map(({ soal }) => soal.meta.jenis))).toEqual(new Set(JENIS_CERITA));
  });
});
