import { SUBTIPE, type Soal, type Subtipe } from './soal';
import type { Jawaban } from './sesi';

/** Nilai ambang batas TIU (KepmenPANRB 674/2026). */
export const AMBANG_TIU = 80;
const SOAL_TIU = 35;
export const KUNCI_HASIL = 'tembusskd:hasil';

/** Hasil sesi terakhir, disimpan agar halaman /hasil bisa menampilkan pembahasan. */
export interface HasilSesi {
  pilihan: string;
  soal: Soal[];
  jawaban: Jawaban[];
}

export interface RincianSubtipe {
  subtipe: Subtipe;
  jumlah: number;
  benar: number;
  akurasi: number;
  rataDetik: number;
}

const rata = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

export function ringkas(jawaban: Jawaban[]) {
  const benar = jawaban.filter((x) => x.benar).length;
  const kosong = jawaban.filter((x) => x.dipilih === null).length;
  const akurasi = jawaban.length ? benar / jawaban.length : 0;
  const proyeksi = Math.round(akurasi * SOAL_TIU) * 5;
  const perSubtipe: RincianSubtipe[] = SUBTIPE.flatMap((subtipe) => {
    const xs = jawaban.filter((x) => x.subtipe === subtipe);
    if (!xs.length) return [];
    const b = xs.filter((x) => x.benar).length;
    return [{ subtipe, jumlah: xs.length, benar: b, akurasi: b / xs.length, rataDetik: rata(xs.map((x) => x.detik)) }];
  });
  return {
    benar,
    salah: jawaban.length - benar - kosong,
    kosong,
    skor: benar * 5,
    akurasi,
    rataDetik: rata(jawaban.map((x) => x.detik)),
    perSubtipe,
    proyeksi,
    lulus: proyeksi >= AMBANG_TIU,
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
