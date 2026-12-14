import { describe, expect, it } from 'vitest';
import { soalSchema } from '../soal';
import { buatSoal, JENIS_POLA, suku, type Pola } from './deret-angka';

describe('suku: aturan tiap pola', () => {
  const kasus: [Pola, number[]][] = [
    [{ jenis: 'aritmetika', a: 12, b: 5 }, [12, 17, 22, 27]],
    [{ jenis: 'geometri', a: 1, r: 3 }, [1, 3, 9, 27, 81, 243, 729]],
    // PDF latihan TIU 2026 no. 13: 2, 5, 11, 23, 47 → 95
    [{ jenis: 'kali-tambah', a: 2, k: 2, c: 1 }, [2, 5, 11, 23, 47, 95]],
    // LS-DERET no. 8: 1, 5, 11, 19, 29 (selisih 4, 6, 8, 10)
    [{ jenis: 'selisih-bertingkat', a: 1, d: 4, e: 2 }, [1, 5, 11, 19, 29, 41]],
    // PDF latihan TIU 2026 no. 15: 1, 2, 6, 15, 31 → 56
    [{ jenis: 'selisih-kuadrat', a: 1, m: 1 }, [1, 2, 6, 15, 31, 56]],
    [{ jenis: 'fibonacci', a: 2, b: 3 }, [2, 3, 5, 8, 13, 21]],
    // LS-DERET no. 24: 9, 6, 12, 9, 18, 15 → 30
    [{ jenis: 'bergantian', a: 9, tambah: -3, kali: 2 }, [9, 6, 12, 9, 18, 15, 30]],
    // PDF latihan TIU 2026 no. 14: 3, 8, 6, 12, 12, 16, 24 → 20, 48
    [
      {
        jenis: 'loncat',
        ganjil: { jenis: 'geometri', a: 3, r: 2 },
        genap: { jenis: 'aritmetika', a: 8, b: 4 },
      },
      [3, 8, 6, 12, 12, 16, 24, 20, 48],
    ],
  ];

  it.each(kasus)('%o', (pola, harapan) => {
    expect(suku(pola, harapan.length)).toEqual(harapan);
  });
});

describe('buatSoal', () => {
  const SEED = 2000;
  const semua = Array.from({ length: SEED }, (_, seed) => ({ seed, soal: buatSoal(seed) }));

  it('lolos soalSchema dan id sesuai seed', () => {
    for (const { seed, soal } of semua) {
      expect(soalSchema.safeParse(soal).success, `seed ${seed}`).toBe(true);
      expect(soal.id).toBe(`deret-angka:${seed}`);
      expect(soal.sumber).toBe('generated');
    }
  });

  it('kunci adalah suku berikutnya dari pola yang sama', () => {
    for (const { seed, soal } of semua) {
      const { pola, tampil } = soal.meta;
      const deret = suku(pola, tampil + 1);
      expect(soal.pertanyaan, `seed ${seed}`).toBe(`${deret.slice(0, tampil).join(', ')}, ....`);
      expect(soal.opsi[soal.kunci!], `seed ${seed}`).toBe(String(deret[tampil]));
    }
  });

  it('semua angka bilangan bulat positif ≤ 6 digit', () => {
    for (const { seed, soal } of semua) {
      const deret = suku(soal.meta.pola, soal.meta.tampil + 1);
      const angka = [...deret, ...soal.opsi.map(Number)];
      for (const n of angka) {
        expect(Number.isInteger(n) && n > 0 && n <= 999_999, `seed ${seed}: ${n}`).toBe(true);
      }
    }
  });

  it('deterministik untuk seed yang sama', () => {
    expect(buatSoal(42)).toEqual(buatSoal(42));
  });

  it('memakai semua jenis pola dan posisi kunci tersebar', () => {
    const jenis = new Set(semua.map(({ soal }) => soal.meta.pola.jenis));
    expect([...jenis].sort()).toEqual([...JENIS_POLA].sort());
    const posisi = new Set(semua.map(({ soal }) => soal.kunci));
    expect(posisi.size).toBe(5);
  });

  it('pembahasan menyebut jawaban', () => {
    for (const { seed, soal } of semua) {
      expect(soal.pembahasan.includes(soal.opsi[soal.kunci!]), `seed ${seed}`).toBe(true);
    }
  });
});
