import { describe, expect, it } from 'vitest';
import type { Soal } from './soal';
import { buatSesi, JUMLAH_SOAL, pilih, pindah, pulihkan, selesai, subtipeTersedia, totalDetik } from './sesi';

const manual = (subtipe: Soal['subtipe'], n: number): Soal[] =>
  Array.from({ length: n }, (_, i) => ({
    id: `${subtipe}-${i}`,
    sumber: 'manual',
    subtipe,
    pertanyaan: `p${i}`,
    opsi: ['a', 'b', 'c', 'd', 'e'],
    kunci: 2,
    pembahasan: 'x',
  }));

describe('buatSesi', () => {
  it('sub-tipe bergenerator selalu berisi 10 soal', () => {
    const s = buatSesi('deret-angka', [], 1, 0);
    expect(s.soal).toHaveLength(JUMLAH_SOAL);
    expect(s.soal.every((q) => q.subtipe === 'deret-angka')).toBe(true);
    expect(s.dipilih).toEqual(Array(JUMLAH_SOAL).fill(null));
  });

  it('sub-tipe manual memakai soal yang ada, tanpa duplikat', () => {
    const s = buatSesi('silogisme', manual('silogisme', 3), 1, 0);
    expect(s.soal.map((q) => q.id).sort()).toEqual(['silogisme-0', 'silogisme-1', 'silogisme-2']);
  });

  it('campuran mengisi 10 soal dari manual + generator', () => {
    const s = buatSesi('campuran', [...manual('silogisme', 20), ...manual('penalaran-induktif', 2)], 7, 0);
    expect(s.soal).toHaveLength(JUMLAH_SOAL);
    expect(new Set(s.soal.map((q) => q.id)).size).toBe(JUMLAH_SOAL);
    expect(s.soal.some((q) => q.sumber === 'generated')).toBe(true);
    expect(s.soal.some((q) => q.sumber === 'manual')).toBe(true);
  });

  it('deterministik untuk seed yang sama', () => {
    expect(buatSesi('campuran', manual('silogisme', 5), 3, 0)).toEqual(buatSesi('campuran', manual('silogisme', 5), 3, 0));
  });
});

describe('drill rawan', () => {
  it('hanya memakai sub-tipe rawan, termasuk generatornya', () => {
    const s = buatSesi('rawan', [...manual('silogisme', 20), ...manual('penalaran-induktif', 20)], 5, 0, ['berhitung', 'silogisme']);
    expect(s.soal).toHaveLength(JUMLAH_SOAL);
    expect(new Set(s.soal.map((q) => q.subtipe))).toEqual(new Set(['berhitung', 'silogisme']));
  });
});

describe('subtipeTersedia', () => {
  it('generator + sub-tipe yang punya soal manual, urut sesuai SUBTIPE', () => {
    expect(subtipeTersedia(manual('silogisme', 1))).toEqual(['deret-angka', 'berhitung', 'perbandingan-kuantitatif', 'soal-cerita', 'silogisme']);
  });
});

describe('jawaban dan waktu', () => {
  const awal = () => buatSesi('silogisme', manual('silogisme', 3), 1, 0);

  it('memilih, mengubah, dan mengosongkan jawaban', () => {
    let s = pilih(awal(), 1);
    s = pilih(s, 3);
    expect(s.dipilih[0]).toBe(3);
    s = pilih(s, null);
    expect(s.dipilih[0]).toBeNull();
  });

  it('waktu per soal terakumulasi walau bolak-balik', () => {
    let s = awal(); // masuk soal 0 pada t=0
    s = pindah(s, 1, 10_000); // soal 0: 10 dtk
    s = pindah(s, 0, 25_000); // soal 1: 15 dtk
    s = pindah(s, 2, 30_000); // soal 0: +5 dtk
    expect(s.detik).toEqual([15, 15, 0]);
    expect(totalDetik(s, 32_000)).toBe(32);
  });

  it('selesai menghasilkan riwayat jawaban dengan skor dan waktu', () => {
    let s = pilih(awal(), 2); // benar (kunci 2)
    s = pindah(s, 1, 4_000);
    s = pilih(s, 0); // salah
    const hasil = selesai(s, 10_000, '2027-01-01T00:00:00.000Z');
    expect(hasil.map((j) => [j.dipilih, j.benar, j.detik])).toEqual([
      [2, true, 4],
      [0, false, 6],
      [null, false, 0],
    ]);
    expect(hasil[0]).toMatchObject({ soalId: s.soal[0]!.id, subtipe: 'silogisme', waktu: '2027-01-01T00:00:00.000Z' });
  });
});

describe('pulihkan', () => {
  it('memulihkan sesi tersimpan dan memulai ulang jam soal aktif', () => {
    const s = pindah(buatSesi('deret-angka', [], 1, 0), 4, 9_000);
    const p = pulihkan(JSON.stringify(s), 50_000);
    expect(p?.aktif).toBe(4);
    expect(p?.masukMs).toBe(50_000);
    expect(p?.detik[0]).toBe(9);
  });

  it('menolak data rusak', () => {
    expect(pulihkan('bukan json', 0)).toBeNull();
    expect(pulihkan(JSON.stringify({ soal: 'x' }), 0)).toBeNull();
    expect(pulihkan(null, 0)).toBeNull();
  });
});
