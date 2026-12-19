import { createLucideIcon } from 'lucide-react';

/*
 * Gaya ikon solid. Lucide tidak punya varian fill, jadi:
 * - bentuk tertutup diisi warna teks (ICON_SOLID);
 * - garis di dalam bentuk diberi warna latar supaya tetap terbaca (ICON_CUTOUT);
 * - ikon garis (panah, cari, X, plus, minus) tetap outline, hanya ditebalkan (ICON_BOLD_STROKE).
 */
export const ICON_SOLID = 'fill-current';

export const ICON_CUTOUT = {
  surface: 'fill-current [&>*:not(:first-child)]:stroke-surface',
  brandSoft: 'fill-current [&>*:not(:first-child)]:stroke-brand-soft',
  dangerSoft: 'fill-current [&>*:not(:first-child)]:stroke-danger-soft',
} as const;

export const ICON_BOLD_STROKE = 3;

/* Mail bawaan menggambar lipatan sebelum amplop, sehingga tertutup saat diisi. Urutannya dibalik. */
export const MailSolid = createLucideIcon('mail-solid', [
  ['rect', { x: '2', y: '4', width: '20', height: '16', rx: '2', key: 'body' }],
  ['path', { d: 'm22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7', key: 'flap' }],
]);
