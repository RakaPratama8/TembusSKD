import { describe, expect, it } from 'vitest';
import { ribuan } from './generator/opsi';
import type { Soal } from './soal';

// Kunci soal cerita dihitung ulang dari angka di soal, terpisah dari teks pembahasan.
const rp = (n: number) => `Rp${ribuan(n)}`;
const desimal = (n: number) => String(Math.round(n * 100) / 100).replace('.', ',');
const jam = (menit: number) => `${String(Math.floor(menit / 60)).padStart(2, '0')}.${String(menit % 60).padStart(2, '0')}`;

const JAWABAN: Record<string, string> = {
  'soal-cerita-001': `${desimal(1 / (1 / 10 + 1 / 15))} jam`,
  'soal-cerita-002': rp(2_500_000 * 0.8 * 0.9),
  'soal-cerita-003': jam(7 * 60 + 15 + (150 / 60) * 60),
  'soal-cerita-004': String(9 * 76 - 8 * 75),
  'soal-cerita-005': rp((4 / (2 + 3 + 4)) * 4_500_000),
  'soal-cerita-006': `${desimal(((13_500 - 12_000) / 12_000) * 100)}%`,
  // 4x + 5 = 3(x + 5) → x = 10
  'soal-cerita-007': `${[...Array(100).keys()].find((x) => 4 * x + 5 === 3 * (x + 5))} tahun`,
  'soal-cerita-008': rp(6_000_000 * (1 + 0.06 * (8 / 12))),
  'soal-cerita-009': `${(12 * 15) / 10 - 12} orang`,
  'soal-cerita-010': `${240 * 0.6 * 0.75} orang`,
};

describe('soal soal-cerita', () => {
  const files = import.meta.glob<Omit<Soal, 'id' | 'sumber'>>('../content/soal/soal-cerita-*.json', {
    eager: true,
    import: 'default',
  });
  const soal = Object.entries(files).map(([f, s]) => ({ id: f.split('/').pop()!.replace('.json', ''), ...s }));

  it('setiap soal punya jawaban hitung ulang', () => {
    expect(soal.map((s) => s.id).sort()).toEqual(Object.keys(JAWABAN).sort());
  });

  it.each(Object.keys(JAWABAN))('%s: opsi kunci sama dengan hasil hitung ulang', (id) => {
    const s = soal.find((x) => x.id === id)!;
    expect(s.opsi[s.kunci!]).toBe(JAWABAN[id]);
    expect(s.opsi.filter((o) => o === JAWABAN[id])).toHaveLength(1);
  });
});
