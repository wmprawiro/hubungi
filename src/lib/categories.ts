import type { CategorySlug } from '@/content.config';

export interface CategoryMeta {
  slug: CategorySlug;
  label: string;
  shortLabel: string;
  description: string;
}

export const CATEGORIES: Record<CategorySlug, CategoryMeta> = {
  perbankan: {
    slug: 'perbankan',
    label: 'Perbankan',
    shortLabel: 'Perbankan',
    description: 'Bank nasional, syariah, dan bank digital.',
  },
  ewallet: {
    slug: 'ewallet',
    label: 'E-Wallet & Pembayaran',
    shortLabel: 'E-Wallet',
    description: 'Dompet digital dan layanan pembayaran.',
  },
  ecommerce: {
    slug: 'ecommerce',
    label: 'E-Commerce & Transportasi',
    shortLabel: 'E-Commerce',
    description: 'Marketplace dan transportasi online.',
  },
  ekspedisi: {
    slug: 'ekspedisi',
    label: 'Ekspedisi & Logistik',
    shortLabel: 'Ekspedisi',
    description: 'Jasa pengiriman paket dan logistik.',
  },
  publik: {
    slug: 'publik',
    label: 'Layanan Publik & Darurat',
    shortLabel: 'Publik & Darurat',
    description: 'Instansi publik, regulator, dan nomor darurat.',
  },
};

export const CATEGORY_LIST: CategoryMeta[] = Object.values(CATEGORIES);
