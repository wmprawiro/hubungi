export type OrbTone = 'brand' | 'brand-soft' | 'success' | 'surface';
export type OrbSize = 'sm' | 'md' | 'lg';

const ORB_BASE =
  'inline-flex shrink-0 items-center justify-center rounded-pill transition-colors duration-150';

const ORB_TONES: Record<OrbTone, string> = {
  brand: 'bg-brand text-surface',
  'brand-soft': 'bg-brand-soft text-brand',
  success: 'bg-success text-surface',
  surface:
    'border border-border bg-surface text-ink-700 group-hover:border-brand group-hover:bg-brand group-hover:text-surface',
};

const ORB_SIZES: Record<OrbSize, string> = {
  sm: 'h-9 w-9 text-sm',
  md: 'h-10 w-10 text-sm',
  lg: 'h-12 w-12 text-base',
};

export function orbClasses(tone: OrbTone, size: OrbSize = 'sm', extra = ''): string {
  return [ORB_BASE, ORB_TONES[tone], ORB_SIZES[size], extra].filter(Boolean).join(' ');
}

const PILL_LINK_BASE =
  'inline-flex items-center gap-1.5 rounded-pill border px-4 py-2 text-sm font-semibold transition-colors';

export function pillLinkClasses(active = false): string {
  return [
    PILL_LINK_BASE,
    active
      ? 'border-ink-700 bg-ink-700 text-surface'
      : 'border-border bg-surface text-ink-700 hover:border-brand hover:text-brand',
  ].join(' ');
}

export type CardPadding = 'none' | 'x' | 'md';

const CARD_BASE = 'rounded-card border border-border bg-surface shadow-soft';

const CARD_PADDING: Record<CardPadding, string> = {
  none: '',
  x: 'px-6',
  md: 'p-6',
};

export function cardClasses(padding: CardPadding = 'md', extra = ''): string {
  return [CARD_BASE, CARD_PADDING[padding], extra].filter(Boolean).join(' ');
}

export type MonogramSize = 'md' | 'lg';

const MONOGRAM_BASE = 'inline-flex items-center justify-center overflow-hidden rounded-pill';

const MONOGRAM_SIZES: Record<MonogramSize, string> = {
  md: 'h-12 w-12 text-sm',
  lg: 'h-14 w-14 text-base',
};

export const MONOGRAM_SEAL_SIZES: Record<MonogramSize, string> = {
  md: 'h-5 w-5',
  lg: 'h-6 w-6',
};

export function monogramClasses(hasLogo: boolean, size: MonogramSize = 'md'): string {
  return [
    MONOGRAM_BASE,
    MONOGRAM_SIZES[size],
    hasLogo ? 'border border-border bg-surface p-1.5' : 'bg-accent-soft font-bold text-ink-700',
  ].join(' ');
}

/** Baris layanan di daftar dan di hasil pencarian (dipakai .astro dan .tsx). */
export const SERVICE_ROW = {
  link: 'group flex items-center justify-between gap-4 py-5',
  title: 'line-clamp-2 break-words text-base md:text-lg font-bold text-ink-900 transition-colors group-hover:text-brand',
  meta: 'mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-sm md:text-base text-ink-500',
  phone: 'font-semibold text-ink-700 tabular-nums',
  whatsapp: 'text-xs md:text-sm font-semibold text-success',
} as const;

export const DISPLAY_NUMBER_CLASSES = 'text-5xl font-bold leading-none text-brand tabular-nums';

export const PROSE_CLASSES = 'max-w-3xl space-y-5 text-base md:text-lg leading-relaxed text-ink-500';

export type PageTitleSize = 'sm' | 'md' | 'lg';

export const PAGE_TITLE_SIZES: Record<PageTitleSize, string> = {
  sm: 'text-3xl',
  md: 'text-3xl md:text-4xl',
  lg: 'text-4xl md:text-5xl xl:text-hero xl:leading-hero',
};

export type HeroSize = 'compact' | 'spacious' | 'home';

export const HERO_SIZES: Record<HeroSize, string> = {
  compact: 'py-12 md:py-16',
  spacious: 'py-20 md:py-28',
  // Proporsi hero Flip: 795px di HP, 949/1440 dari lebar layar (maks. 900px) di desktop.
  home: 'flex min-h-[795px] flex-col pt-8.5 *:w-full lg:justify-center lg:min-h-[min(65.9vw,900px)] lg:py-20',
};

export const FOOTER_TITLE_CLASSES = 'text-lg font-bold leading-footer-title text-surface';

export const FOOTER_LINK_CLASSES =
  'text-base font-normal leading-loose transition-colors hover:text-brand-soft';

export const FOOTER_LINK_COMPACT_CLASSES =
  'text-sm font-normal transition-colors hover:text-brand-soft';

export const ICON_BUTTON_CLASSES =
  'inline-flex h-9.75 w-15 items-center justify-center rounded-pill text-ink-900 lg:h-11.5 lg:w-20 transition-colors duration-150 hover:bg-brand-soft hover:text-brand';

export type ButtonVariant = 'pill-orb' | 'danger';
export type ButtonSize = 'md' | 'orb' | 'orb-row';

const BUTTON_BASE =
  'inline-flex cursor-pointer select-none items-center rounded-pill transition-colors duration-150';

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  'pill-orb': 'border border-border bg-surface text-ink-900 shadow-soft hover:border-brand',
  danger: 'border border-danger-border bg-danger-soft text-danger-ink hover:border-danger',
};

const BUTTON_SIZES: Record<ButtonSize, string> = {
  md: 'justify-center px-4 py-2.5 text-sm font-semibold gap-2',
  orb: 'py-1.5 pr-1.5 pl-5 text-base md:text-lg font-bold gap-3 justify-between',
  // Lebih rapat di desktop supaya deretan jalur kontak muat satu baris.
  'orb-row':
    'py-1.5 pr-1.5 pl-5 text-base md:text-lg lg:pl-4 lg:text-base font-bold gap-3 lg:gap-2 justify-between',
};

export function buttonClasses(
  variant: ButtonVariant = 'pill-orb',
  size: ButtonSize = 'orb'
): string {
  return [BUTTON_BASE, BUTTON_VARIANTS[variant], BUTTON_SIZES[size]].join(' ');
}
