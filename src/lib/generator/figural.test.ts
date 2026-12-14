import { describe, expect, it } from 'vitest';
import { soalSchema } from '../soal';
import { buatSoal, deskripsi, JENIS_FIGURAL, terapkan, type Figur } from './figural';

const SEED = 2000;

/** Jawaban dihitung ulang dari gambar soal (meta), tanpa memakai `d.jawab` generator. */
function jawaban(meta: ReturnType<typeof buatSoal>['meta']): string[] {
  const f = meta.figur;
  if (meta.jenis === 'serial') return [deskripsi(terapkan(f[3]!, meta.aturan!))];
  if (meta.jenis === 'analogi') return [deskripsi(terapkan(f[2]!, meta.aturan!))];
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

  it('setiap gambar punya teks alternatif', () => {
    const q = buatSoal(3);
    for (const s of [...q.gambar!.pertanyaan, ...q.gambar!.opsi]) expect(s).toMatch(/role="img" aria-label="panah ke /);
  });
});
