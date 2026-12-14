import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Folder data lokal: selalu apps/api/.data, tidak ikut folder kerja perintah.
 * Bisa diganti lewat env KIZUNA_DATA_DIR.
 */
const DIR = process.env.KIZUNA_DATA_DIR ?? join(dirname(fileURLToPath(import.meta.url)), '..', '..', '.data');

export function readStore<T>(name: string, fallback: T): T {
  try {
    return JSON.parse(readFileSync(join(DIR, `${name}.json`), 'utf8')) as T;
  } catch {
    return fallback;
  }
}

export function writeStore(name: string, value: unknown) {
  try {
    mkdirSync(DIR, { recursive: true });
    writeFileSync(join(DIR, `${name}.json`), JSON.stringify(value, null, 2), 'utf8');
  } catch (error) {
    console.warn(`[kizuna:data] Gagal menyimpan ${name}.json`, error);
  }
}

export function storeDir() {
  return DIR;
}
