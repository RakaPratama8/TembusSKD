import { z } from 'astro/zod';

export const SUBTIPE = [
  'deret-angka',
  'berhitung',
  'perbandingan-kuantitatif',
  'soal-cerita',
  'silogisme',
  'penalaran-induktif',
  'penalaran-analitis',
  'figural',
  'nasionalisme',
  'integritas',
  'bela-negara',
  'pilar-negara',
  'bahasa-negara',
  'pelayanan-publik',
  'jejaring-kerja',
  'sosial-budaya',
  'tik',
  'profesionalisme',
  'anti-radikalisme',
] as const;

export type Subtipe = (typeof SUBTIPE)[number];

export const MODUL = ['twk', 'tiu', 'tkp'] as const;
export type Modul = (typeof MODUL)[number];

/** Info per modul (KepmenPANRB 674/2026): jumlah soal, nilai ambang batas, poin maksimum per soal. */
export const INFO_MODUL: Record<Modul, { label: string; soal: number; ambang: number }> = {
  twk: { label: 'TWK', soal: 30, ambang: 65 },
  tiu: { label: 'TIU', soal: 35, ambang: 80 },
  tkp: { label: 'TKP', soal: 45, ambang: 166 },
};

const TWK: readonly Subtipe[] = ['nasionalisme', 'integritas', 'bela-negara', 'pilar-negara', 'bahasa-negara'];
const TKP: readonly Subtipe[] = ['pelayanan-publik', 'jejaring-kerja', 'sosial-budaya', 'tik', 'profesionalisme', 'anti-radikalisme'];

export const modulDari = (t: Subtipe): Modul => (TWK.includes(t) ? 'twk' : TKP.includes(t) ? 'tkp' : 'tiu');

export const LABEL_SUBTIPE: Record<Subtipe, string> = {
  'deret-angka': 'Deret Angka',
  berhitung: 'Berhitung',
  'perbandingan-kuantitatif': 'Perbandingan Kuantitatif',
  'soal-cerita': 'Soal Cerita',
  silogisme: 'Silogisme',
  'penalaran-induktif': 'Penalaran Induktif',
  'penalaran-analitis': 'Penalaran Analitis',
  figural: 'Figural',
  nasionalisme: 'Nasionalisme',
  integritas: 'Integritas',
  'bela-negara': 'Bela Negara',
  'pilar-negara': 'Pilar Negara',
  'bahasa-negara': 'Bahasa Indonesia',
  'pelayanan-publik': 'Pelayanan Publik',
  'jejaring-kerja': 'Jejaring Kerja',
  'sosial-budaya': 'Sosial Budaya',
  tik: 'Teknologi Informasi dan Komunikasi',
  profesionalisme: 'Profesionalisme',
  'anti-radikalisme': 'Anti-Radikalisme',
};

/**
 * Skema satu soal (tanpa id: id manual = nama file, id generated = `<subtipe>:<seed>`).
 * TWK/TIU memakai `kunci`; TKP memakai `skor` (poin 1–5 per opsi, tiap poin tepat sekali).
 */
export const soalSchema = z
  .object({
    subtipe: z.enum(SUBTIPE),
    pertanyaan: z.string().min(1),
    opsi: z
      .array(z.string().min(1))
      .length(5)
      .refine((o) => new Set(o).size === 5, 'opsi A–E harus unik'),
    kunci: z.number().int().min(0).max(4).optional(),
    skor: z
      .array(z.number().int())
      .refine((x) => [...x].sort().join() === '1,2,3,4,5', 'skor harus berisi 1–5 masing-masing tepat sekali')
      .optional(),
    pembahasan: z.string().min(1),
    /** Soal figural: SVG untuk gambar di pertanyaan dan tiap opsi; teks `opsi` menjadi teks alternatifnya. */
    gambar: z
      .object({
        pertanyaan: z.array(z.string().startsWith('<svg')),
        opsi: z.array(z.string().startsWith('<svg')).length(5),
        /** Tata letak gambar pertanyaan sebagai kisi (mis. 3 untuk matriks 3×3); tanpa nilai berarti satu deret. */
        kolom: z.number().int().min(2).max(4).optional(),
      })
      .optional(),
  })
  .refine((s) => (modulDari(s.subtipe) === 'tkp' ? s.skor && s.kunci === undefined : s.kunci !== undefined && !s.skor), {
    message: 'soal TKP wajib `skor` tanpa `kunci`; soal TWK/TIU wajib `kunci` tanpa `skor`',
  });

/** Soal bacaan: paragraf terakhir (dipisah baris kosong) adalah pertanyaan, paragraf sebelumnya teks bacaan. */
export function pisahBacaan(teks: string): { bacaan: string | null; tanya: string } {
  const i = teks.lastIndexOf('\n\n');
  return i < 0 ? { bacaan: null, tanya: teks } : { bacaan: teks.slice(0, i), tanya: teks.slice(i + 2) };
}

/** Poin satu jawaban: TKP = skor opsi terpilih, TWK/TIU = 5 jika benar. Kosong = 0. */
export const poin = (q: Pick<Soal, 'kunci' | 'skor'>, dipilih: number | null): number =>
  dipilih === null ? 0 : q.skor ? q.skor[dipilih]! : dipilih === q.kunci ? 5 : 0;

export type Soal = z.infer<typeof soalSchema> & {
  id: string;
  sumber: 'generated' | 'manual';
};
