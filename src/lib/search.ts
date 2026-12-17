import MiniSearch from 'minisearch';
import type { CategorySlug } from '@/content.config';

export interface SearchDocument {
  id: string;
  name: string;
  aliasesText: string;
  category: CategorySlug;
  primaryPhone: string;
  hasWhatsapp: boolean;
  operatingHours: string;
}

export function createServiceSearch(docs: SearchDocument[]) {
  const miniSearch = new MiniSearch<SearchDocument>({
    fields: ['name', 'aliasesText', 'primaryPhone', 'category'],
    storeFields: [
      'id',
      'name',
      'category',
      'primaryPhone',
      'hasWhatsapp',
      'operatingHours',
    ],
    searchOptions: {
      boost: { name: 3, aliasesText: 2.5, primaryPhone: 2 },
      fuzzy: 0.25,
      prefix: true,
    },
  });

  miniSearch.addAll(docs);
  return miniSearch;
}
