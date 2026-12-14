import type { Soal } from '../soal';
import { PECAHAN, PERSEN } from './angka';
import { ribuan, validAngka } from './opsi';
import { buatRng, type Rng } from './rng';

export const JENIS_PERBANDINGAN = ['persen-pecahan', 'pangkat-akar', 'akar-kuadrat', 'sistem-persamaan'] as const;
type Jenis = (typeof JENIS_PERBANDINGAN)[number];

/** Opsi baku soal perbandingan kuantitatif SKD, selalu dalam urutan ini. */
export const OPSI_PERBANDINGAN = ['P > Q', 'P < Q', 'P = Q', 'P = 2Q', 'Hubungan P dan Q tidak dapat ditentukan'] as const;
const [LEBIH, KURANG, SAMA, DUA_KALI, TAK_TENTU] = [0, 1, 2, 3, 4];

const SUPER: Record<number, string> = { 2: '²', 3: '³', 4: '⁴' };

/** Nilai Q yang membuat relasi P–Q sesuai target (P = 2Q dianggap lebih spesifik daripada P > Q). */
function nilaiQ(rng: Rng, p: number, target: number): number | null {
  switch (target) {
    case SAMA:
      return p;
    case DUA_KALI:
      return p % 2 === 0 ? p / 2 : null;
    case LEBIH: {
      if (p < 3) return null;
      const q = rng.int(Math.ceil(p * 0.6), p - 1);
      return q * 2 === p ? q + 1 < p ? q + 1 : null : q;
    }
    default:
      return rng.int(p + 1, Math.ceil(p * 1.4) + 1);
  }
}

interface Draf {
  teks: string;
  kunci: number;
  pembahasan: string;
}

const penutup = (kunci: number) => `Jadi, ${OPSI_PERBANDINGAN[kunci]!.replace(/^Hubungan/, 'hubungan')}.`;

function persenPecahan(rng: Rng, target: number): Draf | null {
  const kp = rng.pilih(PERSEN);
  const x = kp.q * rng.int(1, Math.floor(600 / kp.q));
  const p = (kp.p * x) / kp.q;
  if (!Number.isInteger(p)) return null;
  const q = nilaiQ(rng, p, target);
  if (q === null) return null;
  const kq = rng.pilih(PECAHAN.filter((k) => (q * k.q) % k.p === 0));
  const y = (q * kq.q) / kq.p;
  return {
    teks: `P = ${kp.teks} dari ${ribuan(x)}\nQ = ${kq.teks} dari ${ribuan(y)}`,
    kunci: target,
    pembahasan: `P = ${kp.teks} × ${ribuan(x)} = ${ribuan(p)}. Q = ${kq.teks} × ${ribuan(y)} = ${ribuan(q)}. ${penutup(target)}`,
  };
}

function pangkatAkar(rng: Rng, target: number): Draf | null {
  const n = rng.int(2, 4);
  const a = rng.int(2, n === 2 ? 30 : n === 3 ? 9 : 5);
  const p = a ** n;
  const q = nilaiQ(rng, p, target);
  if (q === null || q * q > 999_999) return null;
  return {
    teks: `P = ${a}${SUPER[n]}\nQ = √${ribuan(q * q)}`,
    kunci: target,
    pembahasan: `P = ${a}${SUPER[n]} = ${ribuan(p)}. Q = √${ribuan(q * q)} = ${ribuan(q)} (karena ${ribuan(q)} × ${ribuan(q)} = ${ribuan(q * q)}). ${penutup(target)}`,
  };
}

function akarKuadrat(rng: Rng): Draf | null {
  const r1 = rng.int(1, 8);
  const r2 = rng.int(r1 + 1, 9);
  const target = rng.pilih([LEBIH, KURANG, TAK_TENTU, TAK_TENTU]);
  const c =
    target === LEBIH ? (r1 > 1 ? rng.int(1, r1 - 1) : null) : target === KURANG ? rng.int(r2 + 1, r2 + 4) : rng.int(r1, r2);
  // Akar = 2Q membuat "P > Q" tetap selalu benar tapi bentrok dengan opsi P = 2Q; hindari.
  if (c === null || r1 === 2 * c || r2 === 2 * c) return null;
  const relasiAkar = [r1, r2].map((x) => (x === c ? SAMA : x === 2 * c ? DUA_KALI : x > c ? LEBIH : KURANG));
  const kunci = relasiAkar[0] === relasiAkar[1] ? relasiAkar[0]! : TAK_TENTU;
  const alasan =
    kunci === TAK_TENTU
      ? `Untuk x = ${r1} hubungannya ${OPSI_PERBANDINGAN[relasiAkar[0]!]}, untuk x = ${r2} hubungannya ${OPSI_PERBANDINGAN[relasiAkar[1]!]}. Karena ada dua kemungkinan, hubungan tidak bisa dipastikan.`
      : `Kedua nilai x menghasilkan hubungan yang sama.`;
  return {
    teks: `Diketahui x² − ${r1 + r2}x + ${r1 * r2} = 0.\nP = x\nQ = ${c}`,
    kunci,
    pembahasan: `Faktorkan: (x − ${r1})(x − ${r2}) = 0, sehingga x = ${r1} atau x = ${r2}. ${alasan} ${penutup(kunci)}`,
  };
}

const BARANG = [
  ['buku', 'pensil'],
  ['kopi', 'teh'],
  ['apel', 'jeruk'],
  ['map', 'spidol'],
] as const;

function sistemPersamaan(rng: Rng, target: number): Draf | null {
  const [x, y] = rng.pilih(BARANG);
  const satuan = 500;
  const px = rng.int(4, 30) * satuan;
  const m = rng.int(1, 3);
  const qNilai = nilaiQ(rng, px / satuan, target);
  if (qNilai === null || (qNilai * satuan) % m !== 0) return null;
  const py = (qNilai * satuan) / m;
  if (py % satuan !== 0 || py <= 0) return null;
  const [a1, b1] = [rng.int(1, 4), rng.int(1, 4)];
  const [a2, b2] = [rng.int(1, 4), rng.int(1, 4)];
  if (a1 * b2 === a2 * b1) return null;
  const [c1, c2] = [a1 * px + b1 * py, a2 * px + b2 * py];
  const q = m * py;
  const suku = (k: number, v: string) => (k === 1 ? v : `${k}${v}`);
  return {
    teks: `Harga ${a1} ${x} dan ${b1} ${y} adalah Rp${ribuan(c1)}. Harga ${a2} ${x} dan ${b2} ${y} adalah Rp${ribuan(c2)}.\nP = harga 1 ${x}\nQ = harga ${m} ${y}`,
    kunci: target,
    pembahasan: `Misalkan harga ${x} = a dan harga ${y} = b. ${suku(a1, 'a')} + ${suku(b1, 'b')} = ${ribuan(c1)} dan ${suku(a2, 'a')} + ${suku(b2, 'b')} = ${ribuan(c2)}. Dengan eliminasi didapat a = ${ribuan(px)} dan b = ${ribuan(py)}. P = ${ribuan(px)}, Q = ${m === 1 ? '' : `${m} × ${ribuan(py)} = `}${ribuan(q)}. ${penutup(target)}`,
  };
}

export type SoalPerbandingan = Soal & { meta: { jenis: Jenis } };

export function buatSoal(seed: number): SoalPerbandingan {
  const rng = buatRng(seed);
  for (;;) {
    const jenis = rng.pilih(JENIS_PERBANDINGAN);
    // Pertanyaan akar kuadrat memilih targetnya sendiri (termasuk "tidak dapat ditentukan").
    const target = rng.pilih([LEBIH, KURANG, SAMA, DUA_KALI]);
    const draf =
      jenis === 'persen-pecahan'
        ? persenPecahan(rng, target)
        : jenis === 'pangkat-akar'
          ? pangkatAkar(rng, target)
          : jenis === 'akar-kuadrat'
            ? akarKuadrat(rng)
            : sistemPersamaan(rng, target);
    const angka = draf?.teks.replace(/ = 0\./, '').match(/\d[\d.]*/g)?.map((s) => Number(s.replace(/\./g, '')));
    if (!draf || !angka?.every(validAngka)) continue;
    return {
      id: `perbandingan-kuantitatif:${seed}`,
      sumber: 'generated',
      subtipe: 'perbandingan-kuantitatif',
      pertanyaan: `${draf.teks}\nHubungan yang tepat antara P dan Q adalah ....`,
      opsi: [...OPSI_PERBANDINGAN],
      kunci: draf.kunci,
      pembahasan: draf.pembahasan,
      meta: { jenis },
    };
  }
}
