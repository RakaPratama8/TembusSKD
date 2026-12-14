import { describe, expect, it } from 'vitest';
import { modulDari, poin, soalSchema } from './soal';

const valid = {
  subtipe: 'silogisme',
  pertanyaan: 'p',
  opsi: ['a', 'b', 'c', 'd', 'e'],
  kunci: 0,
  pembahasan: 'x',
};

describe('soalSchema', () => {
  it('menerima soal valid', () => {
    expect(soalSchema.safeParse(valid).success).toBe(true);
  });
  it('menolak opsi kembar', () => {
    expect(soalSchema.safeParse({ ...valid, opsi: ['a', 'a', 'c', 'd', 'e'] }).success).toBe(false);
  });
  it('menolak jumlah opsi selain 5', () => {
    expect(soalSchema.safeParse({ ...valid, opsi: ['a', 'b', 'c', 'd'] }).success).toBe(false);
  });
  it('menolak kunci di luar 0–4', () => {
    expect(soalSchema.safeParse({ ...valid, kunci: 5 }).success).toBe(false);
  });
  it('soal TKP wajib skor 1–5 masing-masing sekali, tanpa kunci', () => {
    const { kunci: _k, ...tanpaKunci } = valid;
    const tkp = { ...tanpaKunci, subtipe: 'jejaring-kerja', skor: [3, 5, 1, 4, 2] };
    expect(soalSchema.safeParse(tkp).success).toBe(true);
    expect(soalSchema.safeParse({ ...tkp, skor: [5, 5, 1, 4, 2] }).success).toBe(false);
    expect(soalSchema.safeParse({ ...tkp, kunci: 1 }).success).toBe(false);
    expect(soalSchema.safeParse(tanpaKunci).success).toBe(false); // TIU tanpa kunci
    expect(soalSchema.safeParse({ ...valid, skor: [1, 2, 3, 4, 5] }).success).toBe(false); // TIU dengan skor
  });
  it('poin: TKP dari skor, TWK/TIU 5 jika benar, kosong 0', () => {
    expect(poin({ skor: [3, 5, 1, 4, 2] }, 3)).toBe(4);
    expect(poin({ kunci: 2 }, 2)).toBe(5);
    expect(poin({ kunci: 2 }, 1)).toBe(0);
    expect(poin({ skor: [3, 5, 1, 4, 2] }, null)).toBe(0);
    expect([modulDari('bela-negara'), modulDari('silogisme'), modulDari('tik')]).toEqual(['twk', 'tiu', 'tkp']);
  });
  it('semua soal manual valid', () => {
    const files = import.meta.glob('../content/soal/*.json', { eager: true, import: 'default' });
    expect(Object.keys(files).length).toBeGreaterThan(0);
    for (const [f, data] of Object.entries(files)) {
      expect(soalSchema.safeParse(data).success, f).toBe(true);
    }
  });
});
