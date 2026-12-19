import { getCollection } from 'astro:content';
import type { ServiceData } from '@/content.config';
import { normalizeNumber, type SearchDocument } from '@/lib/search';

export async function getAllServices(): Promise<ServiceData[]> {
  const entries = await getCollection('services');
  return entries
    .map((entry) => entry.data)
    .sort((a, b) => a.name.localeCompare(b.name, 'id'));
}

export function toSearchDocuments(services: ServiceData[]): SearchDocument[] {
  return services.map((service) => {
    const { phones, whatsapp } = service.channels;
    const numbers = [...phones, ...(whatsapp ? [whatsapp] : [])].flatMap((channel) =>
      normalizeNumber(channel.number)
    );
    return {
      id: service.id,
      name: service.name,
      aliases: service.aliases,
      category: service.category,
      primaryPhone: phones[0]?.number ?? '',
      numbers: [...new Set(numbers)],
      hasWhatsapp: Boolean(whatsapp),
      featured: service.featured,
      ...(service.logo ? { logo: service.logo } : {}),
      lastVerified: service.last_verified,
    };
  });
}
