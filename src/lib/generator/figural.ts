import type { Soal } from '../soal';
import { buatRng, type Rng } from './rng';

export const JENIS_FIGURAL = ['serial', 'analogi', 'matriks', 'ketidaksamaan'] as const;
type Jenis = (typeof JENIS_FIGURAL)[number];

/** Satu gambar: panah dalam kotak, titik di sudut kotak, kotak polos atau diarsir. */
export interface Figur {
  /** Arah panah, kelipatan 45° searah jarum jam dari atas (0–7). */
  arah: number;
  /** Jumlah titik di sudut kotak (1–4). */
  titik: number;
  isi: boolean;
}

const ARAH = ['atas', 'kanan atas', 'kanan', 'kanan bawah', 'bawah', 'kiri bawah', 'kiri', 'kiri atas'];
const SUDUT: [number, number][] = [
  [12, 12],
  [48, 12],
  [48, 48],
  [12, 48],
];

const mod = (a: number, n: number) => ((a % n) + n) % n;

/** Teks alternatif; unik untuk setiap figur, jadi opsi yang teksnya beda pasti beda secara visual. */
export const deskripsi = (f: Figur) => `panah ke ${ARAH[f.arah]}, ${f.titik} titik, kotak ${f.isi ? 'diarsir' : 'polos'}`;

export function svg(f: Figur): string {
  const titik = SUDUT.slice(0, f.titik)
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="currentColor"/>`)
    .join('');
  return (
    `<svg viewBox="0 0 60 60" width="56" height="56" role="img" aria-label="${deskripsi(f)}">` +
    `<rect x="3" y="3" width="54" height="54" rx="4" fill="currentColor" fill-opacity="${f.isi ? 0.25 : 0}" stroke="currentColor" stroke-width="2"/>` +
    titik +
    `<g transform="rotate(${f.arah * 45} 30 30)" stroke="currentColor" stroke-width="3" stroke-linecap="round" fill="none">` +
    `<path d="M30 42V16M22 24l8-8 8 8"/></g></svg>`
  );
}

/** Aturan perubahan: putar `putar`×45°, titik bertambah `tambah` (siklus 1–4), arsiran dibalik bila `balik`. */
export interface Aturan {
  putar: number;
  tambah: number;
  balik: boolean;
}

export const terapkan = (f: Figur, a: Aturan): Figur => ({
  arah: mod(f.arah + a.putar, 8),
  titik: mod(f.titik - 1 + a.tambah, 4) + 1,
  isi: a.balik ? !f.isi : f.isi,
});

const acakFigur = (rng: Rng): Figur => ({ arah: rng.int(0, 7), titik: rng.int(1, 4), isi: rng.next() < 0.5 });
const sama = (a: Figur, b: Figur) => deskripsi(a) === deskripsi(b);

function uraiAturan(a: Aturan): string {
  const bagian = [
    a.putar ? `panah berputar ${Math.abs(a.putar) * 45}° ${a.putar > 0 ? 'searah' : 'berlawanan arah'} jarum jam` : 'arah panah tetap',
    a.tambah ? `titik bertambah ${a.tambah} (setelah 4 kembali ke 1)` : 'jumlah titik tetap',
    a.balik ? 'arsiran kotak berganti' : 'arsiran kotak tetap',
  ];
  return bagian.join(', ');
}

/** 4 pengecoh: jawaban yang diubah satu atau dua ciri, semuanya berbeda. */
function pengecoh(rng: Rng, jawab: Figur, hindari: Figur[] = []): Figur[] {
  const calon = rng.acak([
    { ...jawab, arah: mod(jawab.arah + 1, 8) },
    { ...jawab, arah: mod(jawab.arah - 1, 8) },
    { ...jawab, arah: mod(jawab.arah + 4, 8) },
    { ...jawab, titik: mod(jawab.titik, 4) + 1 },
    { ...jawab, titik: mod(jawab.titik - 2, 4) + 1 },
    { ...jawab, isi: !jawab.isi },
    { ...jawab, arah: mod(jawab.arah + 2, 8), isi: !jawab.isi },
  ]);
  const hasil: Figur[] = [];
  for (const f of calon) {
    if (hasil.length < 4 && ![jawab, ...hasil, ...hindari].some((g) => sama(f, g))) hasil.push(f);
  }
  return hasil;
}

const acakAturan = (rng: Rng): Aturan => ({
  putar: rng.int(1, 3) * rng.pilih([1, -1]),
  tambah: rng.int(0, 1),
  balik: rng.next() < 0.5,
});

interface Draf {
  pertanyaan: string;
  gambar: Figur[];
  /** Jumlah kolom tata letak gambar pertanyaan (matriks); tanpa nilai berarti satu deret. */
  kolom?: number;
  jawab: Figur;
  salah: Figur[];
  pembahasan: string;
  meta: { jenis: Jenis; aturan?: Aturan; aturanKolom?: Aturan; figur: Figur[] };
}

function serial(rng: Rng): Draf {
  const aturan = acakAturan(rng);
  const deret = [acakFigur(rng)];
  for (let i = 1; i < 5; i++) deret.push(terapkan(deret[i - 1]!, aturan));
  const jawab = deret[4]!;
  return {
    pertanyaan: 'Perhatikan deret gambar berikut. Gambar yang tepat untuk menggantikan tanda tanya adalah ....',
    gambar: deret.slice(0, 4),
    jawab,
    salah: pengecoh(rng, jawab),
    pembahasan: `Dari satu gambar ke gambar berikutnya: ${uraiAturan(aturan)}. Gambar kelima: ${deskripsi(jawab)}.`,
    meta: { jenis: 'serial', aturan, figur: deret.slice(0, 4) },
  };
}

function analogi(rng: Rng): Draf {
  const aturan = acakAturan(rng);
  const a = acakFigur(rng);
  let c = acakFigur(rng);
  while (sama(a, c)) c = acakFigur(rng);
  const jawab = terapkan(c, aturan);
  return {
    pertanyaan:
      'Gambar 1 berubah menjadi gambar 2. Dengan aturan perubahan yang sama, gambar 3 berubah menjadi gambar ....',
    gambar: [a, terapkan(a, aturan), c],
    jawab,
    salah: pengecoh(rng, jawab),
    pembahasan: `Dari gambar 1 ke gambar 2: ${uraiAturan(aturan)}. Terapkan aturan yang sama pada gambar 3: ${deskripsi(jawab)}.`,
    meta: { jenis: 'analogi', aturan, figur: [a, terapkan(a, aturan), c] },
  };
}

/**
 * Matriks 3×3: ke kanan berlaku aturan baris, ke bawah aturan kolom; sel kanan bawah dicari.
 * Satu arah hanya memutar panah, arah lain mengubah titik (dan mungkin arsiran), agar kedua pola terbaca.
 */
function matriks(rng: Rng): Draf {
  const putar: Aturan = { putar: rng.int(1, 3) * rng.pilih([1, -1]), tambah: 0, balik: false };
  const ubah: Aturan = { putar: 0, tambah: 1, balik: rng.next() < 0.5 };
  const [baris, kolom] = rng.next() < 0.5 ? [putar, ubah] : [ubah, putar];
  const awal = acakFigur(rng);
  const sel: Figur[] = [];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) sel.push(c ? terapkan(sel[sel.length - 1]!, baris) : r ? terapkan(sel[(r - 1) * 3]!, kolom) : awal);
  }
  const jawab = sel[8]!;
  const figur = sel.slice(0, 8);
  return {
    pertanyaan: 'Perhatikan susunan gambar 3 × 3 berikut. Gambar yang tepat untuk menggantikan tanda tanya adalah ....',
    gambar: figur,
    kolom: 3,
    jawab,
    salah: pengecoh(rng, jawab),
    pembahasan: `Ke kanan pada setiap baris: ${uraiAturan(baris)}. Ke bawah pada setiap kolom: ${uraiAturan(kolom)}. Terapkan aturan baris pada gambar di kiri tanda tanya (atau aturan kolom pada gambar di atasnya): ${deskripsi(jawab)}.`,
    meta: { jenis: 'matriks', aturan: baris, aturanKolom: kolom, figur },
  };
}

function ketidaksamaan(rng: Rng): Draf {
  const titik = rng.int(1, 4);
  const isi = rng.next() < 0.5;
  const arah = rng.acak([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, 5);
  const kelompok = arah.slice(0, 4).map((a) => ({ arah: a, titik, isi }));
  const ubahTitik = rng.next() < 0.5;
  const jawab: Figur = ubahTitik ? { arah: arah[4]!, titik: mod(titik + rng.int(0, 2), 4) + 1, isi } : { arah: arah[4]!, titik, isi: !isi };
  return {
    pertanyaan: 'Gambar yang berbeda dari keempat gambar lainnya adalah ....',
    gambar: [],
    jawab,
    salah: kelompok,
    pembahasan: `Arah panah selalu berbeda-beda, jadi bukan pembeda. Empat gambar memiliki ${titik} titik dan kotak ${isi ? 'diarsir' : 'polos'}; hanya satu gambar yang ${
      ubahTitik ? `memiliki ${jawab.titik} titik` : `kotaknya ${jawab.isi ? 'diarsir' : 'polos'}`
    }.`,
    meta: { jenis: 'ketidaksamaan', figur: kelompok },
  };
}

const BUAT: Record<Jenis, (rng: Rng) => Draf> = { serial, analogi, matriks, ketidaksamaan };

export type SoalFigural = Soal & { meta: Draf['meta'] };

export function buatSoal(seed: number): SoalFigural {
  const rng = buatRng(seed);
  const d = BUAT[rng.pilih(JENIS_FIGURAL)](rng);
  const kunci = rng.int(0, 4);
  const opsi = [...d.salah];
  opsi.splice(kunci, 0, d.jawab);
  return {
    id: `figural:${seed}`,
    sumber: 'generated',
    subtipe: 'figural',
    pertanyaan: d.pertanyaan,
    opsi: opsi.map(deskripsi),
    kunci,
    pembahasan: d.pembahasan,
    gambar: { pertanyaan: d.gambar.map(svg), opsi: opsi.map(svg), ...(d.kolom && { kolom: d.kolom }) },
    meta: d.meta,
  };
}
