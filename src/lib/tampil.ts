import { INFO_MODUL, type Modul } from './soal';

/** Detik → "mm:ss". */
export const mmss = (detik: number) => {
  const d = Math.floor(detik);
  return `${String(Math.floor(d / 60)).padStart(2, '0')}:${String(d % 60).padStart(2, '0')}`;
};

export function el<K extends keyof HTMLElementTagNameMap>(tag: K, kelas = '', ...isi: (Node | string)[]) {
  const e = document.createElement(tag);
  if (kelas) e.className = kelas;
  e.append(...isi);
  return e;
}

const CENTANG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 5 5 9-10"></path></svg>';

/**
 * Batang skor satu tes dengan garis ambang batas. Lolos: batang navy + centang; belum: batang amber tua + "kurang n".
 * Status tidak hanya dari warna: selalu ada teks "lolos"/"kurang".
 */
export function batangSkor(modul: Modul, nilai: number, rinci = false): HTMLElement {
  const { label, soal, ambang } = INFO_MODUL[modul];
  const maks = soal * 5;
  const lolos = nilai >= ambang;
  const status = el('span', `status ${lolos ? 'lolos' : 'kurang'}`);
  if (lolos) status.innerHTML = CENTANG;
  status.append(rinci ? (lolos ? 'Lolos' : `Kurang ${ambang - nilai}`) : lolos ? `${nilai} · lolos ambang ${ambang}` : `${nilai} · kurang ${ambang - nilai} dari ${ambang}`);
  const nama = el('strong', '', label);
  if (rinci) nama.append(' ', el('span', 'redup', `${nilai}/${maks}`));
  const jalur = el('div', 'jalur');
  jalur.setAttribute('role', 'img');
  jalur.setAttribute('aria-label', `${label} ${nilai} dari ${maks}, ambang ${ambang}, ${lolos ? 'lolos' : `kurang ${ambang - nilai}`}`);
  const isi = el('div', `isi${lolos ? ' lolos' : ''}`);
  isi.style.width = `${Math.min(100, (Math.max(0, nilai) / maks) * 100)}%`;
  const garis = el('div', 'ambang');
  garis.style.left = `${(ambang / maks) * 100}%`;
  jalur.append(isi, garis);
  return el('div', 'batang-skor', el('div', 'kepala-batang', nama, status), jalur);
}
