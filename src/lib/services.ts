import { getCollection } from 'astro:content';
import type { ServiceData } from '@/content.config';
import type { SearchDocument } from '@/lib/search';

export async function getAllServicesWithCounts(): Promise<{
  services: ServiceData[];
  counts: Record<string, number>;
}> {
  const entries = await getCollection('services');
  const services = entries
    .map((entry) => entry.data)
    .sort((a, b) => a.name.localeCompare(b.name, 'id'));

  const counts = services.reduce<Record<string, number>>((acc, item) => {
    acc[item.category] = (acc[item.category] ?? 0) + 1;
    return acc;
  }, {});

  return { services, counts };
}

export function toSearchDocuments(services: ServiceData[]): SearchDocument[] {
  return services.map((service) => ({
    id: service.id,
    name: service.name,
    aliasesText: service.aliases.join(' '),
    category: service.category,
    primaryPhone: service.channels.phones[0]?.number ?? '',
    hasWhatsapp: Boolean(service.channels.whatsapp),
    operatingHours: service.operating_hours,
  }));
}
