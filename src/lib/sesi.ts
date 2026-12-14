import { modulDari, poin, SUBTIPE, type Soal, type Subtipe } from './soal';
import { buatSoal as buatBerhitung } from './generator/berhitung';
import { buatSoal as buatDeret } from './generator/deret-angka';
import { buatSoal as buatPerbandingan } from './generator/perbandingan-kuantitatif';
import { buatRng } from './generator/rng';
import { buatSoal as buatCerita } from './generator/soal-cerita';

export const JUMLAH_SOAL = 10;
export const KUNCI_SESI = 'tembusskd:sesi';
export const KUNCI_RIWAYAT = 'tembusskd:riwayat';

/** `rawan`: drill dari sub-tipe berstatus rawan di statistik. */
export type Pilihan = Subtipe | 'campuran' | 'rawan';

/** Satu jawaban dalam riwayat (localStorage). */
export interface Jawaban {
  soalId: string;
  subtipe: Subtipe;
  dipilih: number | null;
  /** TKP: poin 5. */
  benar: boolean;
  /** Poin 0–5; tidak ada di riwayat lama (sebelum TKP), dihitung dari `benar`. */
  poin?: number;
  detik: number;
  waktu: string;
}

export interface Sesi {
  pilihan: Pilihan;
  soal: Soal[];
  dipilih: (number | null)[];
  detik: number[];
  aktif: number;
  /** Waktu (ms) soal aktif mulai dilihat. */
  masukMs: number;
}

const tanpaMeta =
  (buat: (seed: number) => Soal & { meta: unknown }) =>
  (seed: number): Soal => {
    const { meta: _meta, ...soal } = buat(seed);
    return soal;
  };

const GENERATOR: Partial<Record<Subtipe, (seed: number) => Soal>> = {
  'deret-angka': tanpaMeta(buatDeret),
  berhitung: tanpaMeta(buatBerhitung),
  'perbandingan-kuantitatif': tanpaMeta(buatPerbandingan),
  'soal-cerita': tanpaMeta(buatCerita),
};

export function subtipeTersedia(manual: Soal[]): Subtipe[] {
  return SUBTIPE.filter((t) => GENERATOR[t] || manual.some((s) => s.subtipe === t));
}

export function buatSesi(pilihan: Pilihan, manual: Soal[], seed: number, nowMs: number, rawan: Subtipe[] = []): Sesi {
  const rng = buatRng(seed);
  const cakupan: readonly Subtipe[] = pilihan === 'campuran' ? SUBTIPE.filter((t) => modulDari(t) === 'tiu') : pilihan === 'rawan' ? rawan : [pilihan];
  const gens = cakupan.flatMap((t) => GENERATOR[t] ?? []);
  const pool = rng.acak(manual.filter((s) => cakupan.includes(s.subtipe)));
  // Bila ada generator, separuh sesi campuran dari soal manual; sisanya dari generator.
  const soal = pool.slice(0, gens.length ? Math.floor(JUMLAH_SOAL / 2) : JUMLAH_SOAL);
  for (let i = 0; gens.length && soal.length < JUMLAH_SOAL; i++) {
    const baru = gens[i % gens.length]!(rng.int(0, 2 ** 31 - 1));
    if (!soal.some((s) => s.id === baru.id)) soal.push(baru);
  }
  const acak = rng.acak(soal);
  return {
    pilihan,
    soal: acak,
    dipilih: acak.map(() => null),
    detik: acak.map(() => 0),
    aktif: 0,
    masukMs: nowMs,
  };
}

export function pilih(s: Sesi, opsi: number | null): Sesi {
  const dipilih = [...s.dipilih];
  dipilih[s.aktif] = opsi;
  return { ...s, dipilih };
}

function catatWaktu(s: Sesi, nowMs: number): number[] {
  const detik = [...s.detik];
  detik[s.aktif]! += Math.max(0, nowMs - s.masukMs) / 1000;
  return detik;
}

export function pindah(s: Sesi, ke: number, nowMs: number): Sesi {
  return { ...s, detik: catatWaktu(s, nowMs), aktif: ke, masukMs: nowMs };
}

export function totalDetik(s: Sesi, nowMs: number): number {
  return catatWaktu(s, nowMs).reduce((a, b) => a + b, 0);
}

export function selesai(s: Sesi, nowMs: number, waktu: string): Jawaban[] {
  const detik = catatWaktu(s, nowMs);
  return s.soal.map((q, i) => ({
    soalId: q.id,
    subtipe: q.subtipe,
    dipilih: s.dipilih[i]!,
    benar: poin(q, s.dipilih[i]!) === 5,
    poin: poin(q, s.dipilih[i]!),
    detik: Math.round(detik[i]! * 10) / 10,
    waktu,
  }));
}

/**
 * Pulihkan sesi dari localStorage. Jam soal aktif dimulai ulang saat halaman dibuka.
 * shortcut: waktu selama halaman tertutup tidak dihitung; cukup untuk latihan.
 */
export function pulihkan(json: string | null, nowMs: number): Sesi | null {
  if (!json) return null;
  try {
    const s = JSON.parse(json) as Sesi;
    const n = s.soal?.length;
    const ok =
      Array.isArray(s.soal) && n > 0 && s.dipilih?.length === n && s.detik?.length === n && Number.isInteger(s.aktif) && s.aktif >= 0 && s.aktif < n;
    return ok ? { ...s, masukMs: nowMs } : null;
  } catch {
    return null;
  }
}
