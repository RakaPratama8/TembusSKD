// Khusus tes: hitung ulang ekspresi yang ditampilkan ke pengguna, terpisah dari logika generator.
const PECAHAN: Record<string, string> = {
  '½': '(1/2)', '⅓': '(1/3)', '⅔': '(2/3)', '¼': '(1/4)', '¾': '(3/4)', '⅕': '(1/5)', '⅖': '(2/5)', '⅗': '(3/5)',
  '⅘': '(4/5)', '⅙': '(1/6)', '⅚': '(5/6)', '⅛': '(1/8)', '⅜': '(3/8)', '⅝': '(5/8)', '⅞': '(7/8)',
};
const PANGKAT: Record<string, string> = { '²': '**2', '³': '**3', '⁴': '**4' };

export function hitung(teks: string): number {
  const ekspresi = teks
    .replace(/(\d)\.(?=\d{3})/g, '$1') // pemisah ribuan
    .replace(/(\d),(\d)/g, '$1.$2') // koma desimal
    .replace(/[½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞]/g, (c) => PECAHAN[c]!)
    .replace(/(\d+)%/g, '($1/100)')
    .replace(/ dari /g, ' * ')
    .replace(/√(\d+)/g, 'Math.sqrt($1)')
    .replace(/[²³⁴]/g, (c) => PANGKAT[c]!)
    .replace(/×/g, '*')
    .replace(/:/g, '/')
    .replace(/−/g, '-');
  if (!/^[\d\s.+\-*/()Mathsqr]+$/.test(ekspresi)) throw new Error(`ekspresi tidak dikenal: ${teks}`);
  return Function(`return ${ekspresi}`)() as number;
}
