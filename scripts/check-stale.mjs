import { writeFileSync } from 'node:fs';
import { loadServices } from './lib/load-services.mjs';

const MAX_AGE_DAYS = Number(process.env.STALE_DAYS ?? 180);
const DAY_MS = 24 * 60 * 60 * 1000;
const now = Date.now();

const stale = [];
let total = 0;

for (const data of loadServices()) {
  total += 1;
  const checks = [['kontak', data.last_verified]];
  if (data.ivr?.last_verified) checks.push(['IVR', data.ivr.last_verified]);

  for (const [label, date] of checks) {
    const age = Math.floor((now - new Date(`${date}T00:00:00Z`).getTime()) / DAY_MS);
    if (Number.isNaN(age) || age > MAX_AGE_DAYS) {
      stale.push({ id: data.id, name: data.name, label, date, age });
    }
  }
}

stale.sort((a, b) => b.age - a.age);
console.log(`Pemeriksaan data basi (${total} layanan, batas ${MAX_AGE_DAYS} hari): ${stale.length} perlu diperiksa ulang.`);

const lines = [
  `## Laporan Data Basi (${new Date().toISOString().slice(0, 10)})`,
  '',
  `- Total layanan: **${total}**`,
  `- Batas usia verifikasi: **${MAX_AGE_DAYS} hari**`,
  `- Perlu diperiksa ulang: **${stale.length}**`,
  '',
];

if (stale.length > 0) {
  lines.push('### Prioritas Pengecekan Ulang');
  for (const item of stale) {
    lines.push(`- [ ] **${item.name}** (\`${item.id}\`) — ${item.label} terakhir dicek ${item.date} (${item.age} hari lalu)`);
  }
  lines.push('');
}

if (process.env.STALE_REPORT_PATH) {
  writeFileSync(process.env.STALE_REPORT_PATH, lines.join('\n'), 'utf8');
}

if (stale.length > 0) {
  for (const item of stale) {
    console.error(`  - ${item.id} (${item.label}): ${item.date}, ${item.age} hari`);
  }
  process.exit(1);
}
