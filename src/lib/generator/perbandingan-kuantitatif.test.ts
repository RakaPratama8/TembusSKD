import { describe, expect, it } from 'vitest';
import { soalSchema } from '../soal';
import { buatSoal, JENIS_PERBANDINGAN, OPSI_PERBANDINGAN } from './perbandingan-kuantitatif';
import { hitung } from './uji-hitung';

const angka = (s: string) => Number(s.replace(/\./g, ''));

/** Relasi P dan Q menurut konvensi soal SKD: P = 2Q lebih spesifik daripada P > Q. */
function relasi(p: number, q: number): number {
  if (p === q) return 2;
  if (p === 2 * q) return 3;
  return p > q ? 0 : 1;
}

/** Hitung jawaban yang benar langsung dari teks soal, tanpa logika generator. */
function jawabanDariTeks(teks: string): number {
  const baris = teks.split('\n');
  const nilai = (awalan: string) => baris.find((b) => b.startsWith(awalan))!.slice(awalan.length);

  const kuadrat = teks.match(/x² − (\d+)x \+ (\d+) = 0/);
  if (kuadrat) {
    const [s, t] = [Number(kuadrat[1]), Number(kuadrat[2])];
    const d = Math.sqrt(s * s - 4 * t);
    const akar = [(s - d) / 2, (s + d) / 2];
    const q = hitung(nilai('Q = '));
    const rel = new Set(akar.map((x) => relasi(x, q)));
    return rel.size === 1 ? [...rel][0]! : 4;
  }

  const sistem = teks.match(/Harga (\d+) (\w+) dan (\d+) (\w+) adalah Rp([\d.]+)\. Harga (\d+) \w+ dan (\d+) \w+ adalah Rp([\d.]+)\./);
  if (sistem) {
    const [a1, b1, c1, a2, b2, c2] = [sistem[1], sistem[3], sistem[5], sistem[6], sistem[7], sistem[8]].map((x) => angka(x!));
    const det = a1! * b2! - a2! * b1!;
    const x = (c1! * b2! - c2! * b1!) / det;
    const y = (a1! * c2! - a2! * c1!) / det;
    const p = nilai('P = harga 1 ') === sistem[2] ? x : y;
    const [, m, barang] = nilai('Q = harga ').match(/(\d+) (\w+)/)!;
    return relasi(p, Number(m) * (barang === sistem[2] ? x : y));
  }

  return relasi(hitung(nilai('P = ')), hitung(nilai('Q = ')));
}

describe('buatSoal perbandingan-kuantitatif', () => {
  const semua = Array.from({ length: 2000 }, (_, seed) => ({ seed, soal: buatSoal(seed) }));

  it('lolos soalSchema, id sesuai seed, opsi baku A–E', () => {
    for (const { seed, soal } of semua) {
      expect(soalSchema.safeParse(soal).success, `seed ${seed}`).toBe(true);
      expect(soal.id).toBe(`perbandingan-kuantitatif:${seed}`);
      expect(soal.opsi).toEqual([...OPSI_PERBANDINGAN]);
    }
  });

  it('kunci sama dengan relasi yang dihitung ulang dari teks soal', () => {
    for (const { seed, soal } of semua) {
      expect(soal.kunci, `seed ${seed}:\n${soal.pertanyaan}`).toBe(jawabanDariTeks(soal.pertanyaan));
    }
  });

  it('semua angka di soal bulat positif ≤ 6 digit', () => {
    for (const { seed, soal } of semua) {
      for (const n of soal.pertanyaan.replace(/ = 0\.$/m, '').match(/\d[\d.]*/g)!.map(angka)) {
        expect(Number.isInteger(n) && n > 0 && n <= 999_999, `seed ${seed}: ${n}`).toBe(true);
      }
    }
  });

  it('deterministik, semua jenis terpakai, kelima jawaban muncul', () => {
    expect(buatSoal(9)).toEqual(buatSoal(9));
    expect(new Set(semua.map(({ soal }) => soal.meta.jenis))).toEqual(new Set(JENIS_PERBANDINGAN));
    const sebaran = [0, 1, 2, 3, 4].map((k) => semua.filter(({ soal }) => soal.kunci === k).length);
    for (const n of sebaran) expect(n, `sebaran ${sebaran}`).toBeGreaterThan(150);
  });

  it('pembahasan menyebut jawaban', () => {
    for (const { seed, soal } of semua) {
      const jawab = soal.opsi[soal.kunci!]!.toLowerCase();
      expect(soal.pembahasan.toLowerCase().includes(jawab), `seed ${seed}`).toBe(true);
    }
  });
});
