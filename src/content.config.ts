import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Tanggal wajib format YYYY-MM-DD');

const httpsUrl = z
  .url('URL tidak valid')
  .refine((val) => val.startsWith('https://'), 'URL sumber wajib menggunakan https://');

export const CATEGORY_SLUGS = [
  'publik',
  'keuangan',
  'belanja',
  'perjalanan',
  'telekomunikasi',
] as const;

const COST_TYPES = [
  'toll_free',
  'local',
  'voip_free',
  'international',
] as const;

const phoneChannelSchema = z.object({
  number: z.string().min(3, 'Nomor telepon minimal 3 karakter'),
  label: z.string().min(2),
  // Kosongkan bila tarifnya tidak diketahui; jangan menebak.
  cost_type: z.enum(COST_TYPES).optional(),
  notes: z.string().optional(),
});

const whatsappChannelSchema = z.object({
  number: z
    .string()
    .regex(/^62[0-9]{8,13}$/, 'Nomor WhatsApp wajib format internasional 62... tanpa spasi/+'),
  label: z.string().min(2).optional(),
  verified_official: z.boolean().default(true),
});

const ivrSchema = z.object({
  steps: z.array(z.string().min(2)).min(1),
  source: z.enum(['official', 'community']),
  last_verified: isoDate,
});

const serviceSchema = z.object({
  id: z
    .string()
    .regex(/^[a-z0-9-]+$/, 'ID wajib huruf kecil, angka, dan tanda hubung'),
  name: z.string().min(2),
  aliases: z.array(z.string().min(1)).default([]),
  category: z.enum(CATEGORY_SLUGS),
  channels: z.object({
    phones: z.array(phoneChannelSchema).default([]),
    whatsapp: whatsappChannelSchema.nullable(),
    email: z.email().nullable().optional(),
    web_help_url: httpsUrl.nullable().optional(),
    app_help_note: z.string().nullable().optional(),
  }),
  scam_warnings: z.array(z.string().min(5)).default([]),
  operating_hours: z.string().min(2),
  ivr: ivrSchema.nullable().optional(),
  source_url: httpsUrl,
  last_verified: isoDate,
  featured: z.boolean().default(false),
  logo: z.string().startsWith('/logos/', 'Path logo wajib diawali /logos/').optional(),
});

export type ServiceData = z.infer<typeof serviceSchema>;
export type CategorySlug = (typeof CATEGORY_SLUGS)[number];

const services = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './data/services' }),
  schema: serviceSchema,
});

export const collections = { services };
