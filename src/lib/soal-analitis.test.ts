import { describe, expect, it } from 'vitest';
import type { Soal } from './soal';

// Kunci soal penalaran analitis diperiksa ulang dengan mencoba semua susunan (brute force).
// Setiap teka-teki: daftar nama, posisi 1..n, aturan soal, dan predikat untuk opsi A–E sesuai urutan di JSON.
type Posisi = Record<string, number>;
interface Teka {
  nama: string[];
  aturan: (p: Posisi) => boolean;
  /** pasti: tepat satu opsi benar di semua susunan. tidak-mungkin: tepat satu opsi salah di semua susunan. */
  jenis: 'pasti' | 'tidak-mungkin';
  opsi: ((p: Posisi) => boolean)[];
}

const di = (nama: string, n: number) => (p: Posisi) => p[nama] === n;

const TEKA: Record<string, Teka> = {
  'penalaran-analitis-001': {
    nama: ['Ani', 'Budi', 'Cahya', 'Dini', 'Eko'],
    aturan: (p) => p.Budi === 3 && p.Dini === p.Ani! + 1 && p.Eko !== 1 && p.Eko !== 5 && p.Cahya! > p.Budi!,
    jenis: 'pasti',
    opsi: ['Budi', 'Cahya', 'Ani', 'Dini', 'Eko'].map((n) => di(n, 1)),
  },
  'penalaran-analitis-002': {
    nama: ['Kepegawaian', 'Logistik', 'Humas', 'Pengawasan', 'Teknologi'],
    aturan: (p) =>
      p.Humas === 4 && p.Logistik! < p.Kepegawaian! && p.Teknologi === p.Logistik! + 2 && p.Pengawasan !== 1 && p.Kepegawaian !== 5,
    jenis: 'pasti',
    opsi: ['Logistik', 'Kepegawaian', 'Teknologi', 'Pengawasan', 'Humas'].map((n) => di(n, 2)),
  },
  'penalaran-analitis-003': {
    // posisi 1 = nilai tertinggi
    nama: ['Fani', 'Gilang', 'Hana', 'Indra', 'Joko'],
    aturan: (p) => p.Hana! < p.Gilang! && p.Fani! < p.Indra! && p.Indra! < p.Hana! && p.Joko !== 1 && p.Joko !== 5,
    jenis: 'pasti',
    opsi: [di('Joko', 3), di('Hana', 2), (p) => p.Gilang! < p.Joko!, (p) => p.Indra! > p.Joko!, di('Fani', 1)],
  },
  'penalaran-analitis-004': {
    // posisi 1 = lantai paling bawah
    nama: ['Arsip', 'Bendahara', 'Diklat', 'Perizinan', 'Sekretariat'],
    aturan: (p) =>
      p.Perizinan === 1 && p.Sekretariat === p.Bendahara! + 1 && p.Arsip !== 5 && p.Diklat! > p.Sekretariat! && p.Bendahara !== 2,
    jenis: 'pasti',
    opsi: ['Arsip', 'Bendahara', 'Diklat', 'Perizinan', 'Sekretariat'].map((n) => di(n, 4)),
  },
  'penalaran-analitis-005': {
    nama: ['Kiki', 'Lina', 'Mira', 'Nino', 'Oki', 'Putu'],
    aturan: (p) => p.Nino === 2 && p.Mira === p.Oki! + 1 && p.Putu! > p.Lina! + 1 && p.Kiki === 6 && p.Oki !== p.Nino! + 1,
    jenis: 'pasti',
    opsi: ['Oki', 'Putu', 'Lina', 'Mira', 'Kiki'].map((n) => di(n, 5)),
  },
  'penalaran-analitis-006': {
    nama: ['merah', 'putih', 'hitam', 'biru', 'abu'],
    aturan: (p) =>
      (p.hitam === 1 || p.hitam === 5) && Math.abs(p.putih! - p.biru!) === 1 && p.merah === 3 && Math.abs(p.abu! - p.hitam!) === 1,
    jenis: 'pasti',
    opsi: [di('hitam', 1), (p) => Math.abs(p.abu! - p.merah!) === 1, (p) => p.putih === 1 || p.putih === 5, (p) => Math.abs(p.biru! - p.merah!) === 1, di('putih', 4)],
  },
  'penalaran-analitis-007': {
    nama: ['Rani', 'Sandi', 'Tari', 'Umar', 'Vina'],
    aturan: (p) => p.Rani! < p.Tari! && p.Umar === 3 && Math.abs(p.Sandi! - p.Umar!) !== 1 && p.Vina !== 1,
    jenis: 'tidak-mungkin',
    opsi: [di('Rani', 1), di('Sandi', 5), di('Tari', 2), di('Vina', 4), di('Tari', 1)],
  },
  'penalaran-analitis-008': {
    // posisi 1 = rak paling atas
    nama: ['Kamus', 'Novel', 'Atlas', 'Komik', 'Ensiklopedia'],
    aturan: (p) => p.Ensiklopedia === 5 && p.Kamus! < p.Novel! && p.Komik !== 4 && p.Atlas === p.Kamus! + 1 && p.Komik !== 1,
    jenis: 'pasti',
    opsi: ['Atlas', 'Kamus', 'Novel', 'Komik', 'Ensiklopedia'].map((n) => di(n, 2)),
  },
  'penalaran-analitis-009': {
    // posisi 1..5 = kamar 101..105
    nama: ['Wawan', 'Yudi', 'Zaki', 'Bayu', 'Dodi'],
    aturan: (p) =>
      p.Yudi! % 2 === 0 && Math.abs(p.Zaki! - p.Dodi!) === 1 && p.Wawan === 5 && p.Bayu! < p.Yudi! && p.Zaki! % 2 === 1 && p.Dodi !== 2,
    jenis: 'pasti',
    opsi: ['Bayu', 'Yudi', 'Dodi', 'Zaki', 'Wawan'].map((n) => di(n, 3)),
  },
  'penalaran-analitis-010': {
    nama: ['Fikri', 'Gita', 'Hadi', 'Intan', 'Joni'],
    aturan: (p) => (p.Gita === 1 || p.Gita === 5) && (p.Gita !== 1 || p.Hadi === 5) && p.Joni === p.Intan! + 1 && p.Fikri === 3,
    jenis: 'pasti',
    opsi: ['Intan', 'Joni', 'Hadi', 'Gita', 'Fikri'].map((n) => di(n, 2)),
  },
  'penalaran-analitis-011': {
    // posisi 1 = paling tinggi
    nama: ['Ayu', 'Bimo', 'Cici', 'Dewa', 'Elsa'],
    aturan: (p) => p.Bimo! < p.Ayu! && p.Dewa! < p.Cici! && p.Dewa! < p.Elsa! && p.Elsa! < p.Bimo!,
    jenis: 'pasti',
    opsi: [di('Dewa', 1), di('Ayu', 5), (p) => p.Cici! < p.Elsa!, di('Bimo', 3), di('Elsa', 2)],
  },
  'penalaran-analitis-012': {
    // 1 Barat, 2 Timur, 3 Utara, 4 Selatan, 5 Tengah
    nama: ['Lukman', 'Mega', 'Nanda', 'Oka', 'Pras'],
    aturan: (p) =>
      p.Mega === 3 && p.Lukman !== 1 && p.Lukman !== 2 && (p.Nanda === 1 || p.Nanda === 4) && p.Oka !== 5 && (p.Nanda !== 1 || p.Pras === 2),
    jenis: 'pasti',
    opsi: ['Lukman', 'Mega', 'Nanda', 'Oka', 'Pras'].map((n) => di(n, 5)),
  },
  'penalaran-analitis-013': {
    nama: ['Gani', 'Hari', 'Ilham', 'Jaka', 'Koko'],
    aturan: (p) => p.Hari === p.Gani! + 1 && p.Ilham! < p.Gani! && p.Jaka !== 1 && p.Jaka !== 5 && p.Koko! > p.Hari!,
    jenis: 'pasti',
    opsi: [di('Gani', 2), di('Jaka', 4), di('Ilham', 1), di('Hari', 3), (p) => p.Jaka! < p.Gani!],
  },
  'penalaran-analitis-014': {
    nama: ['Alif', 'Bunga', 'Candra', 'Dian', 'Erik'],
    aturan: (p) => p.Bunga! < p.Candra! && p.Dian! > p.Alif! && p.Erik === 3,
    jenis: 'tidak-mungkin',
    opsi: [di('Alif', 1), di('Candra', 2), di('Bunga', 4), di('Dian', 1), di('Alif', 4)],
  },
  'penalaran-analitis-015': {
    // 1 Senin ... 5 Jumat
    nama: ['Matematika', 'Fisika', 'Kimia', 'Biologi', 'Bahasa'],
    aturan: (p) =>
      p.Kimia === p.Fisika! + 1 &&
      p.Bahasa === 5 &&
      Math.abs(p.Matematika! - p.Bahasa!) !== 1 &&
      p.Biologi! < p.Fisika! &&
      p.Matematika !== 1,
    jenis: 'pasti',
    opsi: ['Biologi', 'Matematika', 'Fisika', 'Kimia', 'Bahasa'].map((n) => di(n, 3)),
  },
};

function permutasi<T>(xs: T[]): T[][] {
  if (xs.length <= 1) return [xs];
  return xs.flatMap((x, i) => permutasi([...xs.slice(0, i), ...xs.slice(i + 1)]).map((r) => [x, ...r]));
}

/** Semua susunan yang memenuhi aturan. */
function solusi(t: Teka): Posisi[] {
  const slot = t.nama.map((_, i) => i + 1);
  return permutasi(slot)
    .map((ps) => Object.fromEntries(t.nama.map((n, i) => [n, ps[i]!])) as Posisi)
    .filter(t.aturan);
}

/** Indeks opsi yang menjadi jawaban, atau -1 jika jawabannya tidak tunggal. */
function jawaban(t: Teka): number {
  const sol = solusi(t);
  if (!sol.length) return -1;
  const cocok = t.opsi
    .map((f, i) => ({ i, semua: sol.every(f), tidakPernah: !sol.some(f) }))
    .filter((o) => (t.jenis === 'pasti' ? o.semua : o.tidakPernah));
  return cocok.length === 1 ? cocok[0]!.i : -1;
}

describe('soal penalaran-analitis', () => {
  const files = import.meta.glob<Omit<Soal, 'id' | 'sumber'>>('../content/soal/penalaran-analitis-*.json', {
    eager: true,
    import: 'default',
  });
  const soal = Object.entries(files).map(([f, s]) => ({ id: f.split('/').pop()!.replace('.json', ''), ...s }));

  it('setiap soal punya teka-teki yang dapat diperiksa', () => {
    expect(soal.map((s) => s.id).sort()).toEqual(Object.keys(TEKA).sort());
  });

  it.each(Object.keys(TEKA))('%s: aturan punya solusi dan kunci tunggal', (id) => {
    const s = soal.find((x) => x.id === id)!;
    expect(jawaban(TEKA[id]!), `solusi: ${JSON.stringify(solusi(TEKA[id]!))}`).toBe(s.kunci);
  });
});
