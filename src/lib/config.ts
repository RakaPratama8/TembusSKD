/** Link traktir (Saweria/Trakteer). Kosong = kotak traktir tidak ditampilkan. */
export const TRAKTIR_URL = 'https://trakteer.id/tama172/tip';

/**
 * Link form Tally untuk laporan soal; `{soalId}` diganti ID soal dan masuk ke hidden field `soalId`.
 * Contoh: `https://tally.so/r/abc123?soalId={soalId}`. Kosong = tombol "Laporkan soal" tidak ditampilkan.
 */
export const LAPOR_URL = 'https://tally.so/r/2j45KD?soalId={soalId}';

export const urlLapor = (soalId: string, templat = LAPOR_URL): string | null =>
  templat ? templat.replaceAll('{soalId}', encodeURIComponent(soalId)) : null;

/** Token Cloudflare Web Analytics (tanpa cookie; token ini memang publik di halaman). Kosong = tidak dipasang. */
export const CF_ANALYTICS_TOKEN = '';
