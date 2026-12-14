import { INFO_MODUL, LABEL_SUBTIPE, MODUL, modulDari, poin, SUBTIPE, type Modul, type Soal, type Subtipe } from './soal';
import { buatSoal as buatBerhitung } from './generator/berhitung';
import { buatSoal as buatDeret } from './generator/deret-angka';
import { buatSoal as buatFigural } from './generator/figural';
import { buatSoal as buatPerbandingan } from './generator/perbandingan-kuantitatif';
import { buatRng } from './generator/rng';
import { buatSoal as buatCerita } from './generator/soal-cerita';

export const JUMLAH_SOAL = 10;
export const KUNCI_SESI = 'tembusskd:sesi';
export const KUNCI_RIWAYAT = 'tembusskd:riwayat';

/**
 * `campuran`: semua sub-tipe TIU; `twk`/`tkp`: semua sub-tipe modul itu;
 * `rawan`: drill dari sub-tipe berstatus rawan di statistik; `simulasi`: TWK, TIU, TKP berurutan seperti CAT;
 * `ulang`: soal yang terakhir dijawab salah atau dikosongkan (lihat `soalSalah` di hasil.ts).
 */
export type Pilihan = Subtipe | Exclude<Modul, 'tiu'> | 'campuran' | 'rawan' | 'simulasi' | 'ulang';

const JUDUL: Record<Exclude<Pilihan, Subtipe>, string> = {
  campuran: 'Campuran TIU',
  twk: 'Campuran TWK',
  tkp: 'Campuran TKP',
  rawan: 'Drill sub-tipe rawan',
  simulasi: 'Simulasi SKD',
  ulang: 'Ulangi soal yang salah',
};
export const judulPilihan = (p: Pilihan): string => (p in JUDUL ? JUDUL[p as keyof typeof JUDUL] : LABEL_SUBTIPE[p as Subtipe]);

/** Simulasi CAT penuh: 110 soal dalam 100 menit. */
export const SIMULASI = { soal: 110, menit: 100 };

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
  /** Soal yang ditandai ragu-ragu (seperti CAT BKN); tidak memengaruhi nilai. */
  ragu: boolean[];
  /** Batas waktu sesi (detik); sesi berhenti otomatis saat habis. */
  batasDetik?: number;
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
  figural: tanpaMeta(buatFigural),
};

export function subtipeTersedia(manual: Soal[]): Subtipe[] {
  return SUBTIPE.filter((t) => GENERATOR[t] || manual.some((s) => s.subtipe === t));
}

const subtipeModul = (m: Modul) => SUBTIPE.filter((t) => modulDari(t) === m);

/** Jumlah soal per modul untuk simulasi `n` soal, sebanding dengan komposisi SKD (30 : 35 : 45). */
export function komposisi(n: number): Record<Modul, number> {
  const twk = Math.round((n * INFO_MODUL.twk.soal) / SIMULASI.soal);
  const tiu = Math.round((n * INFO_MODUL.tiu.soal) / SIMULASI.soal);
  return { twk, tiu, tkp: n - twk - tiu };
}

/** Ambil `jumlah` soal acak dari sub-tipe `cakupan`. Bila ada generator, separuhnya dari soal manual. */
function ambil(rng: ReturnType<typeof buatRng>, cakupan: readonly Subtipe[], manual: Soal[], jumlah: number): Soal[] {
  const gens = cakupan.flatMap((t) => GENERATOR[t] ?? []);
  const pool = rng.acak(manual.filter((s) => cakupan.includes(s.subtipe)));
  const soal = pool.slice(0, gens.length ? Math.floor(jumlah / 2) : jumlah);
  for (let i = 0; gens.length && soal.length < jumlah; i++) {
    const baru = gens[i % gens.length]!(rng.int(0, 2 ** 31 - 1));
    if (!soal.some((s) => s.id === baru.id)) soal.push(baru);
  }
  return rng.acak(soal);
}

/** `simulasi`: `opsi.soal` soal dalam `opsi.menit` menit. */
export function buatSesi(
  pilihan: Exclude<Pilihan, 'ulang'>,
  manual: Soal[],
  seed: number,
  nowMs: number,
  rawan: Subtipe[] = [],
  opsi: { soal: number; menit: number } = SIMULASI,
): Sesi {
  const rng = buatRng(seed);
  const soal =
    pilihan === 'simulasi'
      ? MODUL.flatMap((m) => ambil(rng, subtipeModul(m), manual, komposisi(opsi.soal)[m]))
      : ambil(
          rng,
          pilihan === 'campuran' ? subtipeModul('tiu') : pilihan === 'twk' || pilihan === 'tkp' ? subtipeModul(pilihan) : pilihan === 'rawan' ? rawan : [pilihan],
          manual,
          JUMLAH_SOAL,
        );
  return {
    pilihan,
    soal,
    dipilih: soal.map(() => null),
    detik: soal.map(() => 0),
    ragu: soal.map(() => false),
    aktif: 0,
    masukMs: nowMs,
    ...(pilihan === 'simulasi' && { batasDetik: opsi.menit * 60 }),
  };
}

/** Soal dari id-nya: id generated `<subtipe>:<seed>` dibuat ulang dari generator, id manual dicari di daftar manual. */
export function soalDariId(id: string, manual: Soal[]): Soal | null {
  const [subtipe, seed] = id.split(':');
  if (seed === undefined) return manual.find((s) => s.id === id) ?? null;
  const gen = GENERATOR[subtipe as Subtipe];
  const n = Number(seed);
  return gen && Number.isInteger(n) ? gen(n) : null;
}

/** Sesi `ulang` berisi soal dengan id tertentu (urutan dipertahankan); id yang tidak dikenali dilewati. */
export function buatSesiUlang(ids: string[], manual: Soal[], nowMs: number): Sesi | null {
  const soal = ids.flatMap((id) => soalDariId(id, manual) ?? []);
  if (!soal.length) return null;
  return {
    pilihan: 'ulang',
    soal,
    dipilih: soal.map(() => null),
    detik: soal.map(() => 0),
    ragu: soal.map(() => false),
    aktif: 0,
    masukMs: nowMs,
  };
}

export function pilih(s: Sesi, opsi: number | null): Sesi {
  const dipilih = [...s.dipilih];
  dipilih[s.aktif] = opsi;
  return { ...s, dipilih };
}

/** Balik tanda ragu-ragu pada soal aktif. */
export function tandaiRagu(s: Sesi): Sesi {
  const ragu = [...s.ragu];
  ragu[s.aktif] = !ragu[s.aktif];
  return { ...s, ragu };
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
    // Sesi tersimpan sebelum ada fitur ragu-ragu belum punya `ragu`.
    return ok ? { ...s, ragu: s.ragu?.length === n ? s.ragu : s.soal.map(() => false), masukMs: nowMs } : null;
  } catch {
    return null;
  }
}
