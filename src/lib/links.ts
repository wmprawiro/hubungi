import type { CategorySlug } from '@/content.config';

// Selalu dengan garis miring di akhir, sama dengan canonical dan sitemap.
export const servicePath = (id: string) => `/${id}/`;
export const categoryPath = (slug: CategorySlug) => `/kategori/${slug}/`;

export function externalLinkProps(external: boolean) {
  return external ? ({ target: '_blank', rel: 'noopener noreferrer' } as const) : {};
}
