/** Koefisien p/q beserta tampilannya (desimal, pecahan, atau persen). */
export interface Koef {
  teks: string;
  p: number;
  q: number;
}

export const fpb = (a: number, b: number): number => (b ? fpb(b, a % b) : a);

export const DESIMAL: Koef[] = [
  ['0,2', 1, 5], ['0,25', 1, 4], ['0,4', 2, 5], ['0,5', 1, 2], ['0,6', 3, 5],
  ['0,75', 3, 4], ['0,8', 4, 5], ['1,5', 3, 2], ['2,5', 5, 2],
].map(([teks, p, q]) => ({ teks, p, q }) as Koef);

export const PECAHAN: Koef[] = [
  ['½', 1, 2], ['⅓', 1, 3], ['⅔', 2, 3], ['¼', 1, 4], ['¾', 3, 4], ['⅕', 1, 5], ['⅖', 2, 5], ['⅗', 3, 5],
  ['⅘', 4, 5], ['⅙', 1, 6], ['⅚', 5, 6], ['⅛', 1, 8], ['⅜', 3, 8], ['⅝', 5, 8], ['⅞', 7, 8],
].map(([teks, p, q]) => ({ teks, p, q }) as Koef);

export const PERSEN: Koef[] = [5, 10, 15, 20, 25, 30, 40, 45, 50, 60, 75, 80, 120, 150].map((k) => {
  const g = fpb(k, 100);
  return { teks: `${k}%`, p: k / g, q: 100 / g };
});
