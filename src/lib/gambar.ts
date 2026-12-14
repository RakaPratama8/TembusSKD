import type { Soal } from './soal';

/** Satu gambar SVG soal figural. SVG berasal dari generator/berkas soal di repo, bukan dari pengguna. */
export function figur(svg: string): HTMLElement {
  const s = document.createElement('span');
  s.className = 'figur';
  s.innerHTML = svg;
  return s;
}

/** Deret gambar pertanyaan diakhiri kotak tanda tanya; kosong bila soal tidak punya gambar pertanyaan. */
export function gambarPertanyaan(q: Soal): HTMLElement[] {
  const g = q.gambar?.pertanyaan ?? [];
  if (!g.length) return [];
  const tanya = document.createElement('span');
  tanya.className = 'figur tanya';
  tanya.textContent = '?';
  tanya.setAttribute('aria-label', 'gambar yang dicari');
  const d = document.createElement('div');
  d.className = 'deret-gambar';
  d.append(...g.map(figur), tanya);
  return [d];
}
