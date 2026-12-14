import type { Soal } from '../soal';
import { DESIMAL, fpb, PECAHAN, PERSEN, type Koef } from './angka';
import { ribuan, susunOpsi, validAngka } from './opsi';
import { buatRng, type Rng } from './rng';

export const JENIS_BERHITUNG = ['campuran', 'urutan-operasi', 'persen-bertingkat'] as const;
type Jenis = (typeof JENIS_BERHITUNG)[number];

/** Suku koef × basis dengan hasil bulat; basis kelipatan penyebut. */
function suku(rng: Rng, k: Koef, maksBasis = 400) {
  const basis = k.q * rng.int(1, Math.max(1, Math.floor(maksBasis / k.q)));
  return { teks: `${k.teks} × ${ribuan(basis)}`, nilai: (k.p * basis) / k.q };
}

const SUPER: Record<number, string> = { 2: '²', 3: '³' };
const op = (tambah: boolean) => (tambah ? '+' : '−');
const terap = (a: number, tambah: boolean, b: number) => (tambah ? a + b : a - b);

interface Draf {
  ekspresi: string;
  jawab: number;
  naif: number[];
  pembahasan: string;
}

function campuran(rng: Rng): Draf {
  const [t1, t2, t3] = rng.acak([DESIMAL, PECAHAN, PERSEN]).map((daftar) => suku(rng, rng.pilih(daftar)));
  const [o1, o2] = [rng.next() < 0.6, rng.next() < 0.4];
  const jawab = terap(terap(t1!.nilai, o1, t2!.nilai), o2, t3!.nilai);
  return {
    ekspresi: `${t1!.teks} ${op(o1)} ${t2!.teks} ${op(o2)} ${t3!.teks}`,
    jawab,
    naif: [terap(terap(t1!.nilai, o1, t2!.nilai), !o2, t3!.nilai), terap(t1!.nilai, o1, t2!.nilai)],
    pembahasan: `Hitung tiap perkalian dulu: ${[t1!, t2!, t3!].map((t) => `${t.teks} = ${ribuan(t.nilai)}`).join('; ')}. Hasil: ${ribuan(t1!.nilai)} ${op(o1)} ${ribuan(t2!.nilai)} ${op(o2)} ${ribuan(t3!.nilai)} = ${ribuan(jawab)}.`,
  };
}

function urutanOperasi(rng: Rng): Draf {
  const r = rng.int(4, 40);
  const p = rng.pilih([2, 3]);
  const a = rng.int(2, p === 3 ? 6 : 9);
  const c = rng.int(2, 9);
  const e = rng.int(2, 9);
  const k = rng.int(2, 15);
  const d = e * k;
  const [o1, o2] = [rng.next() < 0.7, rng.next() < 0.3];
  const pangkat = a ** p;
  const jawab = terap(terap(r, o1, pangkat * c), o2, k);
  const kiriKeKanan = terap(terap(r, o1, pangkat) * c, o2, d) / e; // abaikan urutan operasi
  const pangkatSalah = terap(terap(r, o1, a * p * c), o2, k); // a^p dibaca a × p
  return {
    ekspresi: `√${ribuan(r * r)} ${op(o1)} ${a}${SUPER[p]} × ${c} ${op(o2)} ${d} : ${e}`,
    jawab,
    naif: [kiriKeKanan, pangkatSalah],
    pembahasan: `Kerjakan akar dan pangkat dahulu, lalu perkalian dan pembagian, terakhir penjumlahan dan pengurangan. √${ribuan(r * r)} = ${r}; ${a}${SUPER[p]} × ${c} = ${ribuan(pangkat)} × ${c} = ${ribuan(pangkat * c)}; ${d} : ${e} = ${k}. Hasil: ${r} ${op(o1)} ${ribuan(pangkat * c)} ${op(o2)} ${k} = ${ribuan(jawab)}.`,
  };
}

function persenBertingkat(rng: Rng): Draf {
  const k1 = rng.pilih(rng.next() < 0.5 ? PECAHAN : PERSEN);
  const k2 = rng.pilih(PERSEN.filter((k) => k.p < k.q));
  const penyebut = (k1.q * k2.q) / fpb(k1.p * k2.p, k1.q * k2.q);
  // Angka dasar bulat (kelipatan 100) seperti di soal ujian, jika masih ≤ 20.000.
  const kelipatan = (penyebut * 100) / fpb(penyebut, 100) <= 20_000 ? (penyebut * 100) / fpb(penyebut, 100) : penyebut;
  const n = kelipatan * rng.int(1, Math.max(1, Math.floor(20_000 / kelipatan)));
  const langkah1 = (k2.p * n) / k2.q;
  const jawab = (k1.p * langkah1) / k1.q;
  return {
    ekspresi: `${k1.teks} dari ${k2.teks} dari ${ribuan(n)}`,
    jawab,
    naif: [Number.isInteger(langkah1) ? langkah1 : 0],
    pembahasan: `Kerjakan dari kanan: ${k2.teks} dari ${ribuan(n)} = ${ribuan(langkah1)}. Lalu ${k1.teks} dari ${ribuan(langkah1)} = ${ribuan(jawab)}.`,
  };
}

const BUAT: Record<Jenis, (rng: Rng) => Draf> = {
  campuran,
  'urutan-operasi': urutanOperasi,
  'persen-bertingkat': persenBertingkat,
};

export type SoalBerhitung = Soal & { meta: { jenis: Jenis } };

export function buatSoal(seed: number): SoalBerhitung {
  const rng = buatRng(seed);
  let jenis: Jenis;
  let draf: Draf;
  do {
    jenis = rng.pilih(JENIS_BERHITUNG);
    draf = BUAT[jenis](rng);
  } while (!validAngka(draf.jawab));

  const { opsi, kunci } = susunOpsi(rng, draf.jawab, draf.naif.filter(Number.isInteger), ribuan);
  return {
    id: `berhitung:${seed}`,
    sumber: 'generated',
    subtipe: 'berhitung',
    pertanyaan: `Hasil dari ${draf.ekspresi} adalah ....`,
    opsi,
    kunci,
    pembahasan: draf.pembahasan,
    meta: { jenis },
  };
}
