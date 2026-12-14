import { describe, expect, it } from 'vitest';
import { soalSchema } from '../soal';
import { buatSoal, JENIS_BERHITUNG } from './berhitung';
import { hitung as hitungEkspresi } from './uji-hitung';

const hitung = (teks: string) => hitungEkspresi(teks.replace(/^Hasil dari /, '').replace(/ adalah \.\.\.\.$/, ''));

const angka = (s: string) => Number(s.replace(/\./g, ''));

describe('buatSoal berhitung', () => {
  const semua = Array.from({ length: 2000 }, (_, seed) => ({ seed, soal: buatSoal(seed) }));

  it('lolos soalSchema dan id sesuai seed', () => {
    for (const { seed, soal } of semua) {
      expect(soalSchema.safeParse(soal).success, `seed ${seed}`).toBe(true);
      expect(soal.id).toBe(`berhitung:${seed}`);
      expect(soal.subtipe).toBe('berhitung');
    }
  });

  it('kunci sama dengan hasil hitung ulang ekspresi', () => {
    for (const { seed, soal } of semua) {
      const hasil = hitung(soal.pertanyaan);
      expect(Math.abs(hasil - angka(soal.opsi[soal.kunci!]!)), `seed ${seed}: ${soal.pertanyaan}`).toBeLessThan(1e-9);
    }
  });

  it('jawaban dan opsi bilangan bulat positif ≤ 6 digit', () => {
    for (const { seed, soal } of semua) {
      for (const o of soal.opsi) {
        const n = angka(o);
        expect(Number.isInteger(n) && n > 0 && n <= 999_999, `seed ${seed}: ${o}`).toBe(true);
      }
    }
  });

  it('deterministik, semua jenis terpakai, posisi kunci tersebar', () => {
    expect(buatSoal(7)).toEqual(buatSoal(7));
    expect(new Set(semua.map(({ soal }) => soal.meta.jenis))).toEqual(new Set(JENIS_BERHITUNG));
    expect(new Set(semua.map(({ soal }) => soal.kunci)).size).toBe(5);
  });

  it('pembahasan menyebut jawaban', () => {
    for (const { seed, soal } of semua) {
      expect(soal.pembahasan.includes(soal.opsi[soal.kunci!]!), `seed ${seed}`).toBe(true);
    }
  });
});
