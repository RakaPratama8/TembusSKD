import { z } from 'astro/zod';

export const SUBTIPE = [
  'deret-angka',
  'berhitung',
  'perbandingan-kuantitatif',
  'soal-cerita',
  'silogisme',
  'penalaran-induktif',
  'penalaran-analitis',
] as const;

export type Subtipe = (typeof SUBTIPE)[number];

/** Skema satu soal (tanpa id: id manual = nama file, id generated = `<subtipe>:<seed>`). */
export const soalSchema = z.object({
  subtipe: z.enum(SUBTIPE),
  pertanyaan: z.string().min(1),
  opsi: z
    .array(z.string().min(1))
    .length(5)
    .refine((o) => new Set(o).size === 5, 'opsi A–E harus unik'),
  kunci: z.number().int().min(0).max(4),
  pembahasan: z.string().min(1),
});

export type Soal = z.infer<typeof soalSchema> & {
  id: string;
  sumber: 'generated' | 'manual';
};
