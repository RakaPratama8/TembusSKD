import type { Soal } from '../soal';
import { buatRng, type Rng } from './rng';

type PolaDasar = { jenis: 'aritmetika'; a: number; b: number } | { jenis: 'geometri'; a: number; r: number };

export type Pola =
  | PolaDasar
  | { jenis: 'kali-tambah'; a: number; k: number; c: number }
  | { jenis: 'selisih-bertingkat'; a: number; d: number; e: number }
  | { jenis: 'selisih-kuadrat'; a: number; m: number }
  | { jenis: 'fibonacci'; a: number; b: number }
  | { jenis: 'bergantian'; a: number; tambah: number; kali: number }
  | { jenis: 'loncat'; ganjil: PolaDasar; genap: PolaDasar };

export const JENIS_POLA = [
  'aritmetika',
  'geometri',
  'kali-tambah',
  'selisih-bertingkat',
  'selisih-kuadrat',
  'fibonacci',
  'bergantian',
  'loncat',
] as const satisfies readonly Pola['jenis'][];

/** n suku pertama dari sebuah pola. */
export function suku(p: Pola, n: number): number[] {
  const x: number[] = [];
  for (let i = 0; i < n; i++) {
    switch (p.jenis) {
      case 'aritmetika':
        x.push(p.a + i * p.b);
        break;
      case 'geometri':
        x.push(p.a * p.r ** i);
        break;
      case 'kali-tambah':
        x.push(i === 0 ? p.a : x[i - 1]! * p.k + p.c);
        break;
      case 'selisih-bertingkat':
        x.push(i === 0 ? p.a : x[i - 1]! + p.d + (i - 1) * p.e);
        break;
      case 'selisih-kuadrat':
        x.push(i === 0 ? p.a : x[i - 1]! + (p.m + i - 1) ** 2);
        break;
      case 'fibonacci':
        x.push(i === 0 ? p.a : i === 1 ? p.b : x[i - 1]! + x[i - 2]!);
        break;
      case 'bergantian':
        x.push(i === 0 ? p.a : i % 2 === 1 ? x[i - 1]! + p.tambah : x[i - 1]! * p.kali);
        break;
      case 'loncat':
        x.push(suku(i % 2 === 0 ? p.ganjil : p.genap, Math.floor(i / 2) + 1)[Math.floor(i / 2)]!);
        break;
    }
  }
  return x;
}

const TAMPIL: Record<Pola['jenis'], number> = {
  aritmetika: 5,
  geometri: 5,
  'kali-tambah': 5,
  'selisih-bertingkat': 5,
  'selisih-kuadrat': 5,
  fibonacci: 6,
  bergantian: 6,
  loncat: 7,
};

function polaDasar(rng: Rng): PolaDasar {
  return rng.next() < 0.6
    ? { jenis: 'aritmetika', a: rng.int(1, 30), b: rng.int(2, 10) }
    : { jenis: 'geometri', a: rng.int(1, 5), r: rng.int(2, 3) };
}

function acakPola(rng: Rng): Pola {
  const jenis = rng.pilih(JENIS_POLA);
  switch (jenis) {
    case 'aritmetika':
      return rng.next() < 0.7
        ? { jenis, a: rng.int(2, 60), b: rng.int(2, 15) }
        : { jenis, a: rng.int(80, 150), b: -rng.int(2, 12) };
    case 'geometri':
      return { jenis, a: rng.int(1, 9), r: rng.int(2, 4) };
    case 'kali-tambah':
      return { jenis, a: rng.int(1, 9), k: rng.int(2, 3), c: rng.pilih([-3, -2, -1, 1, 2, 3, 4, 5]) };
    case 'selisih-bertingkat':
      return { jenis, a: rng.int(1, 20), d: rng.int(1, 8), e: rng.int(1, 5) };
    case 'selisih-kuadrat':
      return { jenis, a: rng.int(1, 20), m: rng.int(1, 4) };
    case 'fibonacci':
      return { jenis, a: rng.int(1, 9), b: rng.int(1, 9) };
    case 'bergantian':
      return { jenis, a: rng.int(2, 20), tambah: rng.pilih([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6]), kali: rng.int(2, 3) };
    case 'loncat':
      return { jenis, ganjil: polaDasar(rng), genap: polaDasar(rng) };
  }
}

const valid = (n: number) => Number.isInteger(n) && n > 0 && n <= 999_999;

const tanda = (n: number) => (n < 0 ? `− ${-n}` : `+ ${n}`);

function jelaskanDasar(p: PolaDasar): string {
  return p.jenis === 'aritmetika' ? `selalu ${tanda(p.b)}` : `selalu × ${p.r}`;
}

function jelaskan(p: Pola, deret: number[], tampil: number): string {
  const jawab = deret[tampil]!;
  const akhir = deret[tampil - 1]!;
  const selisih = deret.slice(1, tampil).map((v, i) => v - deret[i]!);
  switch (p.jenis) {
    case 'aritmetika':
    case 'geometri':
      return `Pola: setiap suku ${jelaskanDasar(p)}. Suku berikutnya: ${akhir} ${p.jenis === 'aritmetika' ? tanda(p.b) : `× ${p.r}`} = ${jawab}.`;
    case 'kali-tambah':
      return `Pola: setiap suku dikali ${p.k} lalu ${tanda(p.c)}. Suku berikutnya: ${akhir} × ${p.k} ${tanda(p.c)} = ${jawab}.`;
    case 'selisih-bertingkat':
      return `Lihat selisih antarsuku: ${selisih.join(', ')}, yang selalu bertambah ${p.e}. Selisih berikutnya ${jawab - akhir}. Suku berikutnya: ${akhir} + ${jawab - akhir} = ${jawab}.`;
    case 'selisih-kuadrat':
      return `Lihat selisih antarsuku: ${selisih.join(', ')}, yaitu bilangan kuadrat ${selisih.map((_, i) => `${p.m + i}²`).join(', ')}. Selisih berikutnya ${p.m + tampil - 1}² = ${jawab - akhir}. Suku berikutnya: ${akhir} + ${jawab - akhir} = ${jawab}.`;
    case 'fibonacci':
      return `Pola: setiap suku adalah jumlah dua suku sebelumnya. Suku berikutnya: ${deret[tampil - 2]} + ${akhir} = ${jawab}.`;
    case 'bergantian':
      return `Pola: operasi bergantian ${tanda(p.tambah)}, lalu × ${p.kali}. Suku ke-${tampil + 1} mendapat × ${p.kali}: ${akhir} × ${p.kali} = ${jawab}.`;
    case 'loncat': {
      const ganjil = deret.filter((_, i) => i % 2 === 0 && i < tampil);
      const genap = deret.filter((_, i) => i % 2 === 1 && i < tampil);
      return `Ini deret loncat (dua deret bergantian). Suku ganjil: ${ganjil.join(', ')} (${jelaskanDasar(p.ganjil)}). Suku genap: ${genap.join(', ')} (${jelaskanDasar(p.genap)}). Suku ke-${tampil + 1} termasuk suku ${tampil % 2 === 0 ? 'ganjil' : 'genap'}, jadi jawabannya ${jawab}.`;
    }
  }
}

/** 4 pengecoh: kesalahan umum (lanjutkan selisih terakhir) lalu angka dekat jawaban. */
function pengecoh(rng: Rng, deret: number[], tampil: number): number[] {
  const jawab = deret[tampil]!;
  const naif = 2 * deret[tampil - 1]! - deret[tampil - 2]!;
  const dekat = rng.acak([jawab + 1, jawab - 1, jawab + 2, jawab - 2, jawab + 10, jawab - 10]);
  const hasil: number[] = [];
  for (const n of [naif, ...dekat, jawab + 3, jawab + 5, jawab + 7]) {
    if (valid(n) && n !== jawab && !hasil.includes(n)) hasil.push(n);
    if (hasil.length === 4) break;
  }
  return hasil;
}

export type SoalDeret = Soal & { meta: { pola: Pola; tampil: number } };

export function buatSoal(seed: number): SoalDeret {
  const rng = buatRng(seed);
  let pola: Pola;
  let deret: number[];
  let tampil: number;
  do {
    pola = acakPola(rng);
    tampil = TAMPIL[pola.jenis];
    deret = suku(pola, tampil + 1);
  } while (!deret.every(valid) || new Set(deret).size < 3);

  const jawab = deret[tampil]!;
  const opsi = rng.acak([jawab, ...pengecoh(rng, deret, tampil)]);
  return {
    id: `deret-angka:${seed}`,
    sumber: 'generated',
    subtipe: 'deret-angka',
    pertanyaan: `${deret.slice(0, tampil).join(', ')}, ....`,
    opsi: opsi.map(String),
    kunci: opsi.indexOf(jawab),
    pembahasan: jelaskan(pola, deret, tampil),
    meta: { pola, tampil },
  };
}
