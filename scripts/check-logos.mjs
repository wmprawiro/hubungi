import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { loadServices } from './lib/load-services.mjs';

const missing = [];
let withLogo = 0;
let total = 0;

for (const data of loadServices()) {
  total += 1;
  if (!data.logo) continue;
  withLogo += 1;
  if (!existsSync(join('public', data.logo))) {
    missing.push(`${data.id}: ${data.logo}`);
  }
}

if (missing.length > 0) {
  console.error('Berkas logo tidak ditemukan (gambar akan rusak di halaman):');
  for (const item of missing) console.error(`  - ${item}`);
  process.exit(1);
}

console.log(`OK: ${withLogo} dari ${total} layanan memakai logo, semua berkasnya ada. Sisanya memakai monogram.`);
