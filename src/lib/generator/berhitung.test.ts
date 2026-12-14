import { describe, expect, it } from 'vitest';
import { soalSchema } from '../soal';
import { buatSoal, JENIS_BERHITUNG } from './berhitung';

const PECAHAN: Record<string, string> = {
  '½': '(1/2)', '⅓': '(1/3)', '⅔': '(2/3)', '¼': '(1/4)', '¾': '(3/4)', '⅕': '(1/5)', '⅖': '(2/5)', '⅗': '(3/5)',
  '⅘': '(4/5)', '⅙': '(1/6)', '⅚': '(5/6)', '⅛': '(1/8)', '⅜': '(3/8)', '⅝': '(5/8)', '⅞': '(7/8)',
};

/** Hitung ulang ekspresi yang ditampilkan, terpisah dari logika generator. */
function hitung(teks: string): number {
  const ekspresi = teks
    .replace(/^Hasil dari /, '')
    .replace(/ adalah \.\.\.\.$/, '')
    .replace(/(\d)\.(?=\d{3})/g, '$1') // pemisah ribuan
    .replace(/(\d),(\d)/g, '$1.$2') // koma desimal
    .replace(/[½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞]/g, (c) => PECAHAN[c]!)
    .replace(/(\d+)%/g, '($1/100)')
    .replace(/ dari /g, ' * ')
    .replace(/√(\d+)/g, 'Math.sqrt($1)')
    .replace(/²/g, '**2')
    .replace(/³/g, '**3')
    .replace(/×/g, '*')
    .replace(/:/g, '/')
    .replace(/−/g, '-');
  expect(ekspresi, teks).toMatch(/^[\d\s.+\-*/()Mathsqr]+$/);
  return Function(`return ${ekspresi}`)() as number;
}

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
      expect(Math.abs(hasil - angka(soal.opsi[soal.kunci]!)), `seed ${seed}: ${soal.pertanyaan}`).toBeLessThan(1e-9);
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
      expect(soal.pembahasan.includes(soal.opsi[soal.kunci]!), `seed ${seed}`).toBe(true);
    }
  });
});
