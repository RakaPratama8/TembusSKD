import { describe, expect, it } from 'vitest';
import { soalSchema } from './soal';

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
  it('semua soal manual valid', () => {
    const files = import.meta.glob('../content/soal/*.json', { eager: true, import: 'default' });
    expect(Object.keys(files).length).toBeGreaterThan(0);
    for (const [f, data] of Object.entries(files)) {
      expect(soalSchema.safeParse(data).success, f).toBe(true);
    }
  });
});
