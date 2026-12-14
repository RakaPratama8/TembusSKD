// Tanpa @ts-check: hook build memakai modul Node, dan proyek ini tidak memasang @types/node.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';

/** Isi daftar aset dan versi cache di dist/sw.js setelah build, agar semua halaman bisa dibuka offline. */
const serviceWorker = {
  name: 'service-worker',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      const root = fileURLToPath(dir);
      const berkas = (await readdir(root, { recursive: true, withFileTypes: true }))
        .filter((f) => f.isFile())
        .map((f) => `${f.parentPath ?? f.path}/${f.name}`.slice(root.length).replace(/^\/?/, '/'))
        .filter((p) => p !== '/sw.js' && !p.endsWith('.ico'))
        .map((p) => p.replace(/index\.html$/, ''))
        .sort();
      const sw = `${root}/sw.js`;
      const isi = (await readFile(sw, 'utf8'))
        .replace("'__VERSI__'", JSON.stringify(`tembusskd-${Date.now()}`))
        .replace('__ASET__', JSON.stringify(berkas));
      await writeFile(sw, isi);
    },
  },
};

// https://astro.build/config
export default defineConfig({ integrations: [serviceWorker] });
