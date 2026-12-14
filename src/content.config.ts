import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { soalSchema } from './lib/soal';

// Satu file JSON = satu soal manual; nama file menjadi id.
const soal = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/soal' }),
  schema: soalSchema,
});

export const collections = { soal };
