import { writeFileSync } from 'node:fs';
import { loadServices } from './lib/load-services.mjs';

const TIMEOUT_MS = 12000;
const CONCURRENCY = Number(process.env.AUDIT_CONCURRENCY ?? 20);
const WAF_STATUSES = new Set([403, 406, 429]);

async function checkUrl(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; hubungi-net-url-audit/1.0; +https://hubungi.net)',
        Accept: 'text/html,application/xhtml+xml',
      },
    });
    clearTimeout(timer);
    if (res.status >= 200 && res.status < 400) {
      return { state: 'ok', status: res.status };
    }
    if (WAF_STATUSES.has(res.status)) {
      return { state: 'waf', status: res.status };
    }
    return { state: 'broken', status: res.status };
  } catch (err) {
    clearTimeout(timer);
    return {
      state: 'broken',
      status: err?.name === 'AbortError' ? 'TIMEOUT' : err?.code ?? 'NETWORK_ERROR',
    };
  }
}

async function main() {
  const broken = [];
  const wafBlocked = [];
  let okCount = 0;

  const items = loadServices();
  const results = new Array(items.length);
  let cursor = 0;

  async function worker() {
    while (cursor < items.length) {
      const index = cursor;
      cursor += 1;
      results[index] = await checkUrl(items[index].source_url);
    }
  }

  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, items.length) }, worker));

  items.forEach((raw, index) => {
    const result = results[index];
    if (result.state === 'ok') {
      okCount += 1;
    } else if (result.state === 'waf') {
      wafBlocked.push({ id: raw.id, name: raw.name, url: raw.source_url, status: result.status });
    } else {
      broken.push({ id: raw.id, name: raw.name, url: raw.source_url, status: result.status });
    }
  });

  console.log(`Audit selesai (${items.length} layanan): ${okCount} OK, ${wafBlocked.length} WAF manual-check, ${broken.length} BROKEN.`);

  const reportLines = [
    `## Laporan Audit URL Bulanan (${new Date().toISOString().slice(0, 10)})`,
    '',
    `- Total diperiksa: **${items.length}**`,
    `- Aktif (2xx/3xx): **${okCount}**`,
    `- Perlu cek manual (WAF 403/406/429): **${wafBlocked.length}**`,
    `- Putus / Error (404/410/5xx/DNS): **${broken.length}**`,
    '',
  ];

  if (broken.length > 0) {
    reportLines.push('### Tautan Putus / Error');
    for (const item of broken) {
      reportLines.push(`- [ ] **${item.name}** (\`${item.id}\`) — \`${item.status}\` — ${item.url}`);
    }
    reportLines.push('');
  }

  if (wafBlocked.length > 0) {
    reportLines.push('### Perlu Cek Manual (Blokir WAF)');
    for (const item of wafBlocked) {
      reportLines.push(`- [ ] **${item.name}** (\`${item.id}\`) — \`${item.status}\` — ${item.url}`);
    }
    reportLines.push('');
  }

  const outFile = process.env.AUDIT_REPORT_PATH;
  if (outFile) {
    writeFileSync(outFile, reportLines.join('\n'), 'utf8');
  }

  if (broken.length > 0) {
    console.error('\nTautan putus ditemukan:');
    for (const item of broken) {
      console.error(`  - ${item.id}: ${item.status} (${item.url})`);
    }
    process.exit(1);
  }
  process.exit(0);
}

main();
