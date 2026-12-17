/**
 * Shared UI class maps used by both Astro (.astro) and React (.tsx) components
 * following flip-deals exact proportions and blue-harmony tokens.
 */

export type OrbTone = 'brand' | 'brand-soft' | 'success' | 'surface';
export type OrbSize = 'sm' | 'md' | 'lg';

export const ORB_BASE =
  'inline-flex shrink-0 items-center justify-center rounded-pill transition-colors duration-150';

export const ORB_TONES: Record<OrbTone, string> = {
  brand: 'bg-brand text-surface',
  'brand-soft': 'bg-brand-soft text-brand',
  success: 'bg-success text-surface',
  surface:
    'border border-border bg-surface text-ink-700 group-hover:border-brand group-hover:bg-brand group-hover:text-surface',
};

export const ORB_SIZES: Record<OrbSize, string> = {
  sm: 'h-9 w-9 text-sm',    /* 36px — flip-deals pill-orb CTA */
  md: 'h-10 w-10 text-sm',  /* 40px — flip-deals header emblem */
  lg: 'h-12 w-12 text-base', /* 48px — flip-deals feature card icon */
};

export function orbClasses(tone: OrbTone, size: OrbSize = 'sm', extra = ''): string {
  return [ORB_BASE, ORB_TONES[tone], ORB_SIZES[size], extra].filter(Boolean).join(' ');
}

export const PILL_LINK_BASE =
  'inline-flex items-center gap-1.5 rounded-pill border px-4 py-2 text-sm font-semibold transition-colors';

export function pillLinkClasses(active = false): string {
  return [
    PILL_LINK_BASE,
    active
      ? 'border-ink-700 bg-ink-700 text-surface'
      : 'border-border bg-tint text-ink-700 hover:border-brand hover:text-brand',
  ].join(' ');
}
