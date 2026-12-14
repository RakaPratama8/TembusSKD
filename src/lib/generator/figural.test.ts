import { describe, expect, it } from 'vitest';
import { soalSchema } from '../soal';
import { buatSoal, deskripsi, JENIS_FIGURAL, terapkan, type Figur } from './figural';

const SEED = 2000;

/** Jawaban dihitung ulang dari gambar soal (meta), tanpa memakai `d.jawab` generator. */
function jawaban(meta: ReturnType<typeof buatSoal>['meta']): string[] {
  const f = meta.figur;
  if (meta.jenis === 'serial') return [deskripsi(terapkan(f[3]!, meta.aturan!))];
  if (meta.jenis === 'analogi') return [deskripsi(terapkan(f[2]!, meta.aturan!))];
  if (meta.jenis === 'matriks') {
    // Kedua jalur (dari kiri dengan aturan baris, dari atas dengan aturan kolom) harus sampai di jawaban yang sama.
    const dariKiri = deskripsi(terapkan(f[7]!, meta.aturan!));
    expect(deskripsi(terapkan(f[5]!, meta.aturanKolom!))).toBe(dariKiri);
    return [dariKiri];
  }
  // ketidaksamaan: jawaban adalah satu-satunya opsi yang titik/arsirannya beda dari kelompok.
  return [];
}

const ciri = (f: Pick<Figur, 'titik' | 'isi'>) => `${f.titik}|${f.isi}`;

describe('generator figural', () => {
  it(`${SEED} seed: skema valid, 5 opsi unik secara visual, kunci benar`, () => {
    for (let seed = 1; seed <= SEED; seed++) {
      const q = buatSoal(seed);
      expect(soalSchema.safeParse(q).success, `seed ${seed}`).toBe(true);
      expect(new Set(q.opsi).size, `seed ${seed}`).toBe(5);
      expect(new Set(q.gambar!.opsi).size, `seed ${seed}`).toBe(5);
      expect(q.id).toBe(`figural:${seed}`);
      const harap = jawaban(q.meta);
      if (harap.length) {
        expect(q.opsi[q.kunci!], `seed ${seed}`).toBe(harap[0]);
      } else {
        // Ketidaksamaan: keempat gambar lain berciri sama, opsi kunci berciri lain.
        const kelompok = q.meta.figur.map(ciri);
        expect(new Set(kelompok).size, `seed ${seed}`).toBe(1);
        const parse = (t: string) => {
          const m = /(\d) titik, kotak (diarsir|polos)/.exec(t)!;
          return `${m[1]}|${m[2] === 'diarsir'}`;
        };
        q.opsi.forEach((o, i) => expect(parse(o) === kelompok[0], `seed ${seed} opsi ${i}`).toBe(i !== q.kunci));
      }
    }
  });

  it('deterministik dan semua jenis muncul', () => {
    expect(buatSoal(7)).toEqual(buatSoal(7));
    const jenis = new Set(Array.from({ length: 200 }, (_, i) => buatSoal(i).meta.jenis));
    expect([...jenis].sort()).toEqual([...JENIS_FIGURAL].sort());
  });

  it('matriks: 8 gambar dalam kisi 3 kolom, pola baris dan kolom konsisten', () => {
    let n = 0;
    for (let seed = 1; seed <= SEED; seed++) {
      const q = buatSoal(seed);
      if (q.meta.jenis !== 'matriks') continue;
      n++;
      const f = q.meta.figur;
      expect(f).toHaveLength(8);
      expect(q.gambar!.kolom).toBe(3);
      for (let i = 0; i < 8; i++) {
        if (i % 3) expect(f[i]).toEqual(terapkan(f[i - 1]!, q.meta.aturan!));
        if (i >= 3) expect(f[i]).toEqual(terapkan(f[i - 3]!, q.meta.aturanKolom!));
      }
      // Tiap baris dan kolom berisi 3 gambar yang berbeda, agar polanya terlihat.
      for (let k = 0; k < 3; k++) {
        expect(new Set([f[k * 3], f[k * 3 + 1], f[k * 3 + 2] ?? null].filter(Boolean).map((g) => deskripsi(g!))).size).toBe(k === 2 ? 2 : 3);
        expect(new Set([f[k], f[k + 3], f[k + 6] ?? null].filter(Boolean).map((g) => deskripsi(g!))).size).toBe(k === 2 ? 2 : 3);
      }
    }
    expect(n).toBeGreaterThan(300);
  });

  it('setiap gambar punya teks alternatif', () => {
    const q = buatSoal(3);
    for (const s of [...q.gambar!.pertanyaan, ...q.gambar!.opsi]) expect(s).toMatch(/role="img" aria-label="panah ke /);
  });
});
