import { getCollection } from 'astro:content';
import type { Soal } from './soal';

/** Semua soal manual dari content collection, dalam bentuk Soal. */
export async function soalManual(): Promise<Soal[]> {
  return (await getCollection('soal')).map((e) => ({ ...e.data, id: e.id, sumber: 'manual' }));
}
