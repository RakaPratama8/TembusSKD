import type { Rng } from './rng';

export const validAngka = (n: number) => Number.isInteger(n) && n > 0 && n <= 999_999;

/** Format angka gaya Indonesia: pemisah ribuan titik (1.296). */
export const ribuan = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

/**
 * Susun 5 opsi: jawaban + 4 pengecoh. Pengecoh `naif` (kesalahan umum) didahulukan,
 * lalu angka dekat jawaban.
 */
export function susunOpsi(rng: Rng, jawab: number, naif: number[], format: (n: number) => string = String) {
  const dekat = rng.acak([jawab + 1, jawab - 1, jawab + 2, jawab - 2, jawab + 10, jawab - 10]);
  const pengecoh: number[] = [];
  for (const n of [...naif, ...dekat, jawab + 3, jawab + 5, jawab + 7]) {
    if (validAngka(n) && n !== jawab && !pengecoh.includes(n)) pengecoh.push(n);
    if (pengecoh.length === 4) break;
  }
  const opsi = rng.acak([jawab, ...pengecoh]);
  return { opsi: opsi.map(format), kunci: opsi.indexOf(jawab) };
}
