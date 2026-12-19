import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const SERVICES_DIR = 'data/services';

/** Semua data layanan, urut nama berkas. */
export function loadServices() {
  return readdirSync(SERVICES_DIR)
    .filter((file) => file.endsWith('.json'))
    .sort()
    .map((file) => JSON.parse(readFileSync(join(SERVICES_DIR, file), 'utf8')));
}
