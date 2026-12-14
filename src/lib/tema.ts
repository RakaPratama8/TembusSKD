export const KUNCI_TEMA = 'tembusskd:tema';
export type Tema = 'gelap' | 'terang';

/** Tema yang sedang tampil: pilihan pengguna (data-tema), atau pengaturan HP jika belum memilih. */
export const temaAktif = (): Tema =>
  (document.documentElement.dataset.tema as Tema | undefined) ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'gelap' : 'terang');

export function pasangTema(t: Tema) {
  document.documentElement.dataset.tema = t;
}
