import { INFO_MODUL, type Modul } from './soal';

export interface IsiKartu {
  judul: string;
  skor: number;
  maks: number;
  /** Sembunyikan angka skor; hanya status lolos per tes. */
  sembunyi: boolean;
  tes: { modul: Modul; nilai: number }[];
  situs: string;
}

const UKURAN = 1080;
const NAVY = '#163A6B';
const HURUF = "'Plus Jakarta Sans', system-ui, sans-serif";
const LOGO =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#FFFFFF"/><circle cx="15" cy="17" r="9" fill="none" stroke="#163A6B" stroke-width="2"/><circle cx="15" cy="17" r="4" fill="none" stroke="#163A6B" stroke-width="2"/><path d="M7 25 26 6m0 0h-6.5M26 6v6.5" fill="none" stroke="#A86100" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function muatLogo(): Promise<HTMLImageElement> {
  return new Promise((ok, gagal) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = gagal;
    img.src = `data:image/svg+xml,${encodeURIComponent(LOGO)}`;
  });
}

function bulat(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
}

/** Kartu hasil 1080×1080 (PNG) untuk dibagikan; tata letak mengikuti mockup "06 Bagikan hasil". */
export async function gambarKartu(isi: IsiKartu): Promise<Blob> {
  await Promise.all([document.fonts.load(`800 40px ${HURUF}`), document.fonts.load(`600 40px ${HURUF}`)]).catch(() => {});
  const kanvas = document.createElement('canvas');
  kanvas.width = kanvas.height = UKURAN;
  const c = kanvas.getContext('2d')!;
  const P = 72; // jarak tepi

  c.fillStyle = NAVY;
  c.fillRect(0, 0, UKURAN, UKURAN);

  c.drawImage(await muatLogo(), P, P, 84, 84);
  c.textBaseline = 'middle';
  c.font = `800 52px ${HURUF}`;
  c.fillStyle = '#FFFFFF';
  c.fillText('Tembus', P + 112, P + 44);
  c.fillStyle = '#F2A93B';
  c.fillText('SKD', P + 112 + c.measureText('Tembus').width, P + 44);

  c.textBaseline = 'alphabetic';
  c.fillStyle = '#B9C7DA';
  c.font = `600 40px ${HURUF}`;
  c.fillText(isi.judul, P, 300);

  if (isi.sembunyi) {
    const lolos = isi.tes.filter((t) => t.nilai >= INFO_MODUL[t.modul].ambang).length;
    c.fillStyle = '#FFFFFF';
    c.font = `800 120px ${HURUF}`;
    c.fillText(`Lolos ${lolos} dari ${isi.tes.length}`, P, 430);
  } else {
    c.fillStyle = '#FFFFFF';
    c.font = `800 176px ${HURUF}`;
    c.fillText(String(isi.skor), P, 460);
    const w = c.measureText(String(isi.skor)).width;
    c.fillStyle = '#B9C7DA';
    c.font = `600 52px ${HURUF}`;
    c.fillText(`/ ${isi.maks}`, P + w + 20, 460);
  }

  // Batang per tes: amber = lolos, biru muda = belum; garis putih = ambang batas.
  const xBatang = P + 150;
  const lebarBatang = UKURAN - P * 2 - 150 - 170;
  isi.tes.forEach((t, i) => {
    const { label, soal, ambang } = INFO_MODUL[t.modul];
    const maks = soal * 5;
    const y = 580 + i * 110;
    const lolos = t.nilai >= ambang;
    c.fillStyle = '#FFFFFF';
    c.font = `800 44px ${HURUF}`;
    c.fillText(label, P, y + 16);
    c.fillStyle = '#2D5288';
    bulat(c, xBatang, y - 12, lebarBatang, 26, 13);
    c.fillStyle = lolos ? '#F2A93B' : '#8FA6C4';
    bulat(c, xBatang, y - 12, Math.max(26, (lebarBatang * Math.min(t.nilai, maks)) / maks), 26, 13);
    c.fillStyle = '#FFFFFF';
    c.fillRect(xBatang + (lebarBatang * ambang) / maks - 3, y - 24, 6, 50);
    c.font = `700 40px ${HURUF}`;
    c.textAlign = 'right';
    c.fillStyle = lolos ? '#FFFFFF' : '#D5DEEA';
    c.fillText(lolos ? 'Lolos' : isi.sembunyi ? 'Belum' : `−${ambang - t.nilai}`, UKURAN - P, y + 14);
    c.textAlign = 'left';
  });

  c.fillStyle = '#B9C7DA';
  c.font = `600 34px ${HURUF}`;
  c.fillText(`Latihan SKD gratis, tanpa daftar · ${isi.situs}`, P, UKURAN - P);

  return new Promise((ok, gagal) => kanvas.toBlob((b) => (b ? ok(b) : gagal(new Error('gagal membuat gambar'))), 'image/png'));
}
