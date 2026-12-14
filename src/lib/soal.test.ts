import { describe, expect, it } from 'vitest';
import { modulDari, pisahBacaan, poin, soalSchema } from './soal';

const valid = {
  subtipe: 'silogisme',
  pertanyaan: 'p',
  opsi: ['a', 'b', 'c', 'd', 'e'],
  kunci: 0,
  pembahasan: 'x',
};

describe('pisahBacaan', () => {
  it('memisah teks bacaan dari pertanyaan di paragraf terakhir', () => {
    expect(pisahBacaan('Bacalah.\n\nTeks satu.\nlanjut\n\nTanya?')).toEqual({ bacaan: 'Bacalah.\n\nTeks satu.\nlanjut', tanya: 'Tanya?' });
    expect(pisahBacaan('Premis 1\nPremis 2')).toEqual({ bacaan: null, tanya: 'Premis 1\nPremis 2' });
  });
});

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
  it('pembahasan TKP menyebut urutan poin yang sama dengan `skor`', () => {
    const files = import.meta.glob<{ skor?: number[]; pembahasan: string }>('../content/soal/*.json', { eager: true, import: 'default' });
    const tkp = Object.entries(files).filter(([, d]) => d.skor);
    expect(tkp.length).toBeGreaterThanOrEqual(45);
    for (const [f, d] of tkp) {
      const urut = [5, 4, 3, 2, 1].map((p) => `${'ABCDE'[d.skor!.indexOf(p)]} (${p})`).join(', ');
      expect(d.pembahasan.startsWith(`Urutan poin: ${urut}.`), f).toBe(true);
    }
  });
  it('TKP: opsi skor 5 tidak bisa ditebak dari panjangnya', () => {
    // Bila opsi terbaik hampir selalu paling panjang, peserta bisa menebak tanpa menimbang isinya.
    const files = import.meta.glob<{ skor?: number[]; opsi: string[] }>('../content/soal/*.json', { eager: true, import: 'default' });
    const tkp = Object.values(files).filter((d) => d.skor);
    const terpanjang = tkp.filter((d) => {
      const p = d.opsi.map((o) => o.length);
      return p[d.skor!.indexOf(5)] === Math.max(...p);
    }).length;
    expect(terpanjang / tkp.length).toBeLessThanOrEqual(0.35);
    // Tebakan "terpanjang kedua" juga tidak boleh hampir selalu benar.
    const duaBesar = tkp.filter((d) => {
      const p = d.opsi.map((o) => o.length);
      return p.filter((x) => x > p[d.skor!.indexOf(5)]!).length < 2;
    }).length;
    expect(duaBesar / tkp.length).toBeLessThanOrEqual(0.65);
  });
  it('semua soal manual valid', () => {
    const files = import.meta.glob('../content/soal/*.json', { eager: true, import: 'default' });
    expect(Object.keys(files).length).toBeGreaterThan(0);
    for (const [f, data] of Object.entries(files)) {
      expect(soalSchema.safeParse(data).success, f).toBe(true);
    }
  });
});
