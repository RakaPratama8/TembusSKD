import { describe, expect, it } from 'vitest';
import { bacaRiwayat, gabungRiwayat, rawan, ringkas, soalSalah, subtipeRawan, urutTerlemah } from './hasil';
import type { Jawaban } from './sesi';

const j = (subtipe: Jawaban['subtipe'], benar: boolean, detik: number, dipilih: number | null = benar ? 0 : 1): Jawaban => ({
  soalId: `${subtipe}-${detik}`,
  subtipe,
  dipilih,
  benar,
  detik,
  waktu: '2027-01-01T00:00:00.000Z',
});

describe('ringkas', () => {
  const jawaban = [
    j('deret-angka', true, 30),
    j('deret-angka', true, 50),
    j('deret-angka', false, 70),
    j('silogisme', false, 20, null),
  ];
  const r = ringkas(jawaban);

  it('skor benar × 5, salah/kosong 0', () => {
    expect(r.benar).toBe(2);
    expect(r.salah).toBe(1);
    expect(r.kosong).toBe(1);
    expect(r.skor).toBe(10);
  });

  it('akurasi dan rata-rata detik', () => {
    expect(r.akurasi).toBe(0.5);
    expect(r.rataDetik).toBe(42.5);
  });

  it('rincian per sub-tipe, urut sesuai SUBTIPE', () => {
    expect(r.perSubtipe).toEqual([
      { subtipe: 'deret-angka', jumlah: 3, benar: 2, akurasi: 2 / 3, rataDetik: 50 },
      { subtipe: 'silogisme', jumlah: 1, benar: 0, akurasi: 0, rataDetik: 20 },
    ]);
  });

  it('proyeksi TIU = akurasi × 35 soal × 5, dibulatkan ke kelipatan 5', () => {
    expect(r.perModul).toEqual([{ modul: 'tiu', jumlah: 4, proyeksi: 90, lulus: true }]); // round(0.5 × 35) = 18 soal → 90
  });

  it('status lulus TIU mengikuti ambang 80', () => {
    // 16/35 benar → 80 (pas ambang = lulus); 15/35 → 75
    const pas = ringkas([...Array(16)].map(() => j('berhitung', true, 1)).concat([...Array(19)].map(() => j('berhitung', false, 1))));
    expect(pas.perModul[0]).toMatchObject({ proyeksi: 80, lulus: true });
    const kurang = ringkas([...Array(15)].map(() => j('berhitung', true, 1)).concat([...Array(20)].map(() => j('berhitung', false, 1))));
    expect(kurang.perModul[0]).toMatchObject({ proyeksi: 75, lulus: false });
  });

  it('daftar kosong tidak menghasilkan NaN', () => {
    const k = ringkas([]);
    expect([k.akurasi, k.rataDetik, k.skor, k.perModul]).toEqual([0, 0, 0, []]);
  });

  it('TKP memakai poin per opsi, TWK ambang 65; tiap modul dinilai terpisah', () => {
    const tkp = (poin: number) => ({ ...j('pelayanan-publik', poin === 5, 10), poin });
    // rata-rata poin TKP 3,6 × 45 = 162 < 166; TWK 13/30 benar → 65 = ambang
    const r = ringkas([tkp(5), tkp(4), tkp(3), tkp(3), tkp(3), j('nasionalisme', true, 5), j('nasionalisme', false, 5), j('berhitung', true, 5)]);
    expect(r.skor).toBe(18 + 5 + 5);
    expect([r.benar, r.salah, r.kosong]).toEqual([2, 1, 0]); // TKP tidak dihitung benar/salah
    expect(r.perModul).toEqual([
      { modul: 'twk', jumlah: 2, proyeksi: 75, lulus: true },
      { modul: 'tiu', jumlah: 1, proyeksi: 175, lulus: true },
      { modul: 'tkp', jumlah: 5, proyeksi: 162, lulus: false },
    ]);
    expect(r.perSubtipe.find((s) => s.subtipe === 'pelayanan-publik')!.akurasi).toBeCloseTo(18 / 25);
  });

  it('riwayat lama tanpa `poin` dihitung dari `benar`', () => {
    const lama = bacaRiwayat(JSON.stringify([{ soalId: 'x', subtipe: 'berhitung', dipilih: 0, benar: true, detik: 3, waktu: 'w' }]));
    expect(ringkas(lama).skor).toBe(5);
    expect(bacaRiwayat(JSON.stringify([{ ...lama[0], poin: 9 }]))).toEqual([]);
  });
});

describe('rawan', () => {
  const r = (akurasi: number, rataDetik: number) => ({ subtipe: 'berhitung' as const, jumlah: 10, benar: 0, akurasi, rataDetik });

  it('rawan jika akurasi < 60% atau rata-rata > 70 detik', () => {
    expect(rawan(r(0.6, 70))).toBe(false);
    expect(rawan(r(0.59, 30))).toBe(true);
    expect(rawan(r(0.9, 70.1))).toBe(true);
  });
});

describe('bacaRiwayat', () => {
  it('membuang entri yang rusak dan JSON yang tidak valid', () => {
    const baik = j('silogisme', true, 10);
    expect(bacaRiwayat(JSON.stringify([baik, { soalId: 1 }, null, 'x']))).toEqual([baik]);
    expect(bacaRiwayat('bukan json')).toEqual([]);
    expect(bacaRiwayat(JSON.stringify({ a: 1 }))).toEqual([]);
    expect(bacaRiwayat(null)).toEqual([]);
  });
});

describe('subtipeRawan', () => {
  it('mengambil sub-tipe yang rawan saja', () => {
    const riwayat = [j('silogisme', false, 30), j('silogisme', true, 30), j('berhitung', true, 90), j('deret-angka', true, 20)];
    expect(subtipeRawan(riwayat)).toEqual(['berhitung', 'silogisme']);
  });
});

describe('gabungRiwayat', () => {
  it('menambah jawaban baru, membuang duplikat, dan mengurutkan menurut waktu', () => {
    const a = { ...j('silogisme', true, 10), waktu: '2026-12-01T00:00:00Z' };
    const b = { ...j('berhitung', false, 20), waktu: '2026-12-02T00:00:00Z' };
    const c = { ...j('deret-angka', true, 30), waktu: '2026-11-30T00:00:00Z' };
    expect(gabungRiwayat([a, b], [b, c])).toEqual([c, a, b]);
  });
});

describe('urutTerlemah', () => {
  it('akurasi terendah dulu, seri: yang lebih lambat dulu', () => {
    const r = ringkas([j('deret-angka', true, 10), j('berhitung', false, 20), j('silogisme', false, 90), j('figural', true, 5)]);
    expect(urutTerlemah(r.perSubtipe).map((x) => x.subtipe)).toEqual(['silogisme', 'berhitung', 'deret-angka', 'figural']);
  });
});

describe('soalSalah', () => {
  const x = (soalId: string, benar: boolean, waktu: string, subtipe: Jawaban['subtipe'] = 'deret-angka'): Jawaban => ({
    soalId,
    subtipe,
    dipilih: 0,
    benar,
    detik: 10,
    waktu,
  });

  it('memakai jawaban terakhir tiap soal, terbaru dulu, tanpa TKP', () => {
    const riwayat = [
      x('a', false, '2027-01-01'),
      x('a', true, '2027-01-02'), // sudah dibetulkan
      x('b', false, '2027-01-03'),
      x('c', false, '2027-01-04'),
      x('t', false, '2027-01-05', 'pelayanan-publik'),
    ];
    expect(soalSalah(riwayat)).toEqual(['c', 'b']);
  });

  it('dibatasi maks', () => {
    const riwayat = Array.from({ length: 15 }, (_, i) => x(`s${i}`, false, `2027-01-${String(i + 1).padStart(2, '0')}`));
    expect(soalSalah(riwayat, 3)).toEqual(['s14', 's13', 's12']);
  });
});
