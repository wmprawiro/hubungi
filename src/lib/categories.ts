import type { CategorySlug } from '@/content.config';

export interface CategoryMeta {
  slug: CategorySlug;
  label: string;
  shortLabel: string;
  description: string;
}

export const CATEGORIES: Record<CategorySlug, CategoryMeta> = {
  publik: {
    slug: 'publik',
    label: 'Layanan Publik & Darurat',
    shortLabel: 'Publik & Darurat',
    description: 'Instansi publik, regulator, dan nomor darurat.',
  },
  keuangan: {
    slug: 'keuangan',
    label: 'Keuangan',
    shortLabel: 'Keuangan',
    description: 'Bank, dompet digital, paylater, dan asuransi.',
  },
  belanja: {
    slug: 'belanja',
    label: 'Belanja & Pengiriman',
    shortLabel: 'Belanja',
    description: 'Marketplace dan jasa ekspedisi.',
  },
  perjalanan: {
    slug: 'perjalanan',
    label: 'Transportasi & Perjalanan',
    shortLabel: 'Perjalanan',
    description: 'Transportasi online, kereta api, maskapai, dan agen perjalanan.',
  },
  telekomunikasi: {
    slug: 'telekomunikasi',
    label: 'Telekomunikasi & Internet',
    shortLabel: 'Telekomunikasi',
    description: 'Operator seluler dan penyedia internet.',
  },
};

export const CATEGORY_LIST: CategoryMeta[] = Object.values(CATEGORIES);
