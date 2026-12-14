import { describe, expect, it } from 'vitest';
import type { Soal } from './soal';
import { buatSesi, buatSesiUlang, judulPilihan, JUMLAH_SOAL, komposisi, pilih, tandaiRagu, pindah, pulihkan, selesai, soalDariId, subtipeTersedia, totalDetik } from './sesi';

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

describe('simulasi', () => {
  const tkp = (n: number): Soal[] =>
    manual('pelayanan-publik', n).map(({ kunci: _k, ...q }) => ({ ...q, skor: [1, 2, 3, 4, 5] }));
  const bank = [...manual('nasionalisme', 40), ...manual('silogisme', 40), ...tkp(60)];

  it('komposisi sebanding 30 : 35 : 45', () => {
    expect(komposisi(110)).toEqual({ twk: 30, tiu: 35, tkp: 45 });
    expect(komposisi(22)).toEqual({ twk: 6, tiu: 7, tkp: 9 });
  });

  it('110 soal berurutan TWK, TIU, TKP dengan batas 100 menit', () => {
    const s = buatSesi('simulasi', bank, 9, 0);
    expect(s.soal).toHaveLength(110);
    expect(new Set(s.soal.map((q) => q.id)).size).toBe(110);
    const modul = s.soal.map((q) => (q.subtipe === 'nasionalisme' ? 'twk' : q.subtipe === 'pelayanan-publik' ? 'tkp' : 'tiu'));
    expect(modul.join()).toBe([...Array(30).fill('twk'), ...Array(35).fill('tiu'), ...Array(45).fill('tkp')].join());
    expect(s.batasDetik).toBe(6000);
  });

  it('jumlah soal dan menit bisa diatur; latihan biasa tanpa batas waktu', () => {
    const s = buatSesi('simulasi', bank, 9, 0, [], { soal: 22, menit: 20 });
    expect([s.soal.length, s.batasDetik]).toEqual([22, 1200]);
    expect(buatSesi('twk', bank, 1, 0).soal.every((q) => q.subtipe === 'nasionalisme')).toBe(true);
    expect(buatSesi('twk', bank, 1, 0).batasDetik).toBeUndefined();
  });
});

describe('subtipeTersedia', () => {
  it('generator + sub-tipe yang punya soal manual, urut sesuai SUBTIPE', () => {
    expect(subtipeTersedia(manual('silogisme', 1))).toEqual(['deret-angka', 'berhitung', 'perbandingan-kuantitatif', 'soal-cerita', 'silogisme', 'figural']);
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

  it('tanda ragu-ragu bisa dipasang dan dilepas per soal', () => {
    let s = tandaiRagu(awal());
    expect(s.ragu).toEqual([true, false, false]);
    s = tandaiRagu(pindah(s, 2, 0));
    s = tandaiRagu(pindah(s, 0, 0));
    expect(s.ragu).toEqual([false, false, true]);
  });

  it('sesi lama tanpa `ragu` dipulihkan dengan ragu kosong', () => {
    const { ragu: _r, ...lama } = awal();
    expect(pulihkan(JSON.stringify(lama), 5)?.ragu).toEqual([false, false, false]);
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

describe('sesi ulang', () => {
  it('soalDariId membuat ulang soal generated dan mencari soal manual', () => {
    const m = manual('silogisme', 2);
    expect(soalDariId('deret-angka:42', m)?.id).toBe('deret-angka:42');
    expect(soalDariId('deret-angka:42', m)).toEqual(soalDariId('deret-angka:42', []));
    expect(soalDariId('silogisme-1', m)?.pertanyaan).toBe('p1');
    expect(soalDariId('tidak-ada', m)).toBeNull();
    expect(soalDariId('silogisme:1', m)).toBeNull(); // silogisme tidak punya generator
  });

  it('buatSesiUlang melewati id yang hilang; null jika kosong', () => {
    const s = buatSesiUlang(['berhitung:7', 'hilang', 'silogisme-0'], manual('silogisme', 1), 0);
    expect(s?.pilihan).toBe('ulang');
    expect(s?.soal.map((q) => q.id)).toEqual(['berhitung:7', 'silogisme-0']);
    expect(s?.ragu).toEqual([false, false]);
    expect(buatSesiUlang(['hilang'], [], 0)).toBeNull();
  });

  it('judulPilihan', () => {
    expect(judulPilihan('simulasi')).toBe('Simulasi SKD');
    expect(judulPilihan('deret-angka')).toBe('Deret Angka');
  });
});
