import { INFO_MODUL, MODUL, modulDari, SUBTIPE, type Modul, type Soal, type Subtipe } from './soal';
import type { Jawaban } from './sesi';

export const KUNCI_HASIL = 'tembusskd:hasil';

/** Hasil sesi terakhir, disimpan agar halaman /hasil bisa menampilkan pembahasan. */
export interface HasilSesi {
  pilihan: string;
  soal: Soal[];
  jawaban: Jawaban[];
  /** Batas waktu simulasi (detik); tidak ada untuk latihan biasa. */
  batasDetik?: number;
}

export interface RincianSubtipe {
  subtipe: Subtipe;
  jumlah: number;
  benar: number;
  akurasi: number;
  rataDetik: number;
}

export interface RincianModul {
  modul: Modul;
  jumlah: number;
  /** Nilai modul jika semua soalnya dikerjakan dengan rata-rata poin yang sama. Bukan nilai resmi. */
  proyeksi: number;
  lulus: boolean;
}

const rata = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const poinDari = (x: Jawaban) => x.poin ?? (x.benar ? 5 : 0);
/** Akurasi = poin ÷ poin maksimum (5 per soal); untuk TWK/TIU sama dengan benar ÷ jumlah. */
const akurasiDari = (xs: Jawaban[]) => (xs.length ? xs.reduce((a, x) => a + poinDari(x), 0) / (5 * xs.length) : 0);

export function ringkas(jawaban: Jawaban[]) {
  // TKP tidak punya benar/salah, hanya poin; hitungan benar/salah hanya untuk TWK dan TIU.
  const berkunci = jawaban.filter((x) => modulDari(x.subtipe) !== 'tkp' && x.dipilih !== null);
  const benar = berkunci.filter((x) => x.benar).length;
  const kosong = jawaban.filter((x) => x.dipilih === null).length;
  const perSubtipe: RincianSubtipe[] = SUBTIPE.flatMap((subtipe) => {
    const xs = jawaban.filter((x) => x.subtipe === subtipe);
    if (!xs.length) return [];
    const b = xs.filter((x) => x.benar).length;
    return [{ subtipe, jumlah: xs.length, benar: b, akurasi: akurasiDari(xs), rataDetik: rata(xs.map((x) => x.detik)) }];
  });
  const perModul: RincianModul[] = MODUL.flatMap((modul) => {
    const xs = jawaban.filter((x) => modulDari(x.subtipe) === modul);
    if (!xs.length) return [];
    const { soal, ambang } = INFO_MODUL[modul];
    // TWK/TIU: nilai kelipatan 5 (jumlah benar × 5); TKP: jumlah poin.
    const langkah = modul === 'tkp' ? 1 : 5;
    const proyeksi = Math.round((rata(xs.map(poinDari)) / langkah) * soal) * langkah;
    return [{ modul, jumlah: xs.length, proyeksi, lulus: proyeksi >= ambang }];
  });
  return {
    benar,
    salah: berkunci.length - benar,
    kosong,
    skor: jawaban.reduce((a, x) => a + poinDari(x), 0),
    akurasi: akurasiDari(jawaban),
    rataDetik: rata(jawaban.map((x) => x.detik)),
    perSubtipe,
    perModul,
  };
}

/** Ambang status "rawan" per sub-tipe (spec §6). */
export const RAWAN_AKURASI = 0.6;
export const RAWAN_DETIK = 70;

export const rawan = (r: RincianSubtipe) => r.akurasi < RAWAN_AKURASI || r.rataDetik > RAWAN_DETIK;

/** Sub-tipe berstatus rawan dari seluruh riwayat, untuk sesi drill. */
export const subtipeRawan = (riwayat: Jawaban[]): Subtipe[] =>
  ringkas(riwayat).perSubtipe.filter(rawan).map((r) => r.subtipe);

const jawabanSah = (x: unknown): x is Jawaban => {
  const j = x as Jawaban;
  return (
    typeof j === 'object' &&
    j !== null &&
    typeof j.soalId === 'string' &&
    (SUBTIPE as readonly string[]).includes(j.subtipe) &&
    typeof j.benar === 'boolean' &&
    typeof j.waktu === 'string' &&
    (j.poin === undefined || (Number.isInteger(j.poin) && j.poin >= 0 && j.poin <= 5)) &&
    Number.isFinite(j.detik) &&
    j.detik >= 0 &&
    (j.dipilih === null || Number.isInteger(j.dipilih))
  );
};

/** Riwayat dari localStorage; entri rusak dibuang. */
export function bacaRiwayat(json: string | null): Jawaban[] {
  try {
    const data: unknown = JSON.parse(json ?? '[]');
    return Array.isArray(data) ? data.filter(jawabanSah) : [];
  } catch {
    return [];
  }
}

/** Gabung riwayat impor ke riwayat lama; jawaban yang sama (soal + waktu) tidak dihitung dua kali. */
export function gabungRiwayat(lama: Jawaban[], baru: Jawaban[]): Jawaban[] {
  const ada = new Set(lama.map((j) => `${j.soalId}|${j.waktu}`));
  return [...lama, ...baru.filter((j) => !ada.has(`${j.soalId}|${j.waktu}`))].sort((a, b) => a.waktu.localeCompare(b.waktu));
}

/** Sub-tipe dari yang paling lemah: akurasi terendah dulu, lalu yang paling lambat. */
export const urutTerlemah = (xs: RincianSubtipe[]): RincianSubtipe[] =>
  [...xs].sort((a, b) => a.akurasi - b.akurasi || b.rataDetik - a.rataDetik);

/**
 * Id soal TWK/TIU yang jawaban terakhirnya salah atau kosong, terbaru dulu, paling banyak `maks`.
 * TKP tidak ikut karena tidak punya jawaban salah.
 */
export function soalSalah(riwayat: Jawaban[], maks = 10): string[] {
  const terakhir = new Map<string, Jawaban>();
  for (const x of [...riwayat].sort((a, b) => a.waktu.localeCompare(b.waktu))) terakhir.set(x.soalId, x);
  return [...terakhir.values()]
    .filter((x) => modulDari(x.subtipe) !== 'tkp' && !x.benar)
    .sort((a, b) => b.waktu.localeCompare(a.waktu))
    .slice(0, maks)
    .map((x) => x.soalId);
}
