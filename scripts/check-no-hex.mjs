import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';

const TARGET_DIRS = ['src/components', 'src/pages', 'src/layouts', 'src/lib'];
const EXTENSIONS = new Set(['.astro', '.tsx', '.ts', '.jsx', '.js']);
const HEX_PATTERN = /#[0-9a-fA-F]{3,8}\b/g;

function walk(dir, files = []) {
  for (const entry of readdirSync(dir)) {
    const fullPath = join(dir, entry);
    const stat = statSync(fullPath);
    if (stat.isDirectory()) {
      walk(fullPath, files);
    } else if (EXTENSIONS.has(extname(fullPath))) {
      files.push(fullPath);
    }
  }
  return files;
}

const violations = [];

for (const dir of TARGET_DIRS) {
  let files = [];
  try {
    files = walk(dir);
  } catch {
    continue;
  }

  for (const file of files) {
    const lines = readFileSync(file, 'utf8').split(/\r?\n/);
    lines.forEach((line, idx) => {
      // Pengecualian yang disengaja ditandai komentar check-style-allow.
      const matches = line.includes('check-style-allow') ? null : line.match(HEX_PATTERN);
      if (matches) {
        violations.push(`${file}:${idx + 1} -> ${matches.join(', ')}`);
      }
    });
  }
}

if (violations.length > 0) {
  console.error('Ditemukan kode hex mentah (gunakan semantic token di src/styles/tokens.css):');
  for (const v of violations) console.error(`  - ${v}`);
  process.exit(1);
}

console.log('OK: Tidak ada kode hex mentah di components/pages/layouts/lib.');
