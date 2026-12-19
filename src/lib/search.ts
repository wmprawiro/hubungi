import MiniSearch from 'minisearch';
import type { CategorySlug } from '@/content.config';

export interface SearchDocument {
  id: string;
  name: string;
  aliases: string[];
  category: CategorySlug;
  primaryPhone: string;
  /** Semua nomor telepon dan WhatsApp, sudah dinormalkan. */
  numbers: string[];
  hasWhatsapp: boolean;
  featured: boolean;
  logo?: string;
  lastVerified?: string;
}

/** Hanya angka; nomor 62... juga disimpan dalam bentuk 0... */
export function normalizeNumber(value: string): string[] {
  const digits = value.replace(/\D/g, '');
  return digits.startsWith('62') ? [digits, `0${digits.slice(2)}`] : [digits];
}

const NUMBER_QUERY = /^[\d\s()+.-]+$/;
const normalizeText = (value: string) => value.toLowerCase().replace(/\s+/g, ' ').trim();

function searchNumbers(docs: SearchDocument[], query: string): SearchDocument[] {
  const digits = query.replace(/\D/g, '');
  if (digits.length < 3) return [];
  const terms = normalizeNumber(digits);

  const rank = (number: string) =>
    Math.max(
      ...terms.map((term) => {
        if (number === term) return 3;
        if (number.startsWith(term)) return 2;
        return term.length >= 4 && number.includes(term) ? 1 : 0;
      })
    );

  return docs
    .map((doc) => ({ doc, score: Math.max(0, ...doc.numbers.map(rank)) }))
    .filter((hit) => hit.score > 0)
    .sort((a, b) => b.score - a.score || Number(b.doc.featured) - Number(a.doc.featured))
    .map((hit) => hit.doc);
}

export function createServiceSearch(docs: SearchDocument[]) {
  const miniSearch = new MiniSearch<SearchDocument>({
    fields: ['name', 'aliases', 'category'],
    extractField: (doc, field) =>
      field === 'aliases' ? doc.aliases.join(' ') : String(doc[field as keyof SearchDocument]),
    searchOptions: {
      boost: { name: 3, aliases: 2.5 },
      // Tanpa fuzzy untuk kata berangka, supaya "112" tidak cocok dengan "110".
      fuzzy: (term) => (/\d/.test(term) ? false : 0.25),
      prefix: true,
    },
  });
  miniSearch.addAll(docs);
  const byId = new Map(docs.map((doc) => [doc.id, doc]));

  return (query: string): SearchDocument[] => {
    const q = normalizeText(query);
    if (!q) return [];
    if (NUMBER_QUERY.test(q)) return searchNumbers(docs, q);

    // Urutan: nama/alias persis, lalu awalan (featured dulu), lalu skor.
    return miniSearch
      .search(q)
      .map((result) => {
        const doc = byId.get(result.id)!;
        const terms = [doc.name, ...doc.aliases].map(normalizeText);
        const prefix = terms.some((term) => term.startsWith(q));
        const tier = terms.includes(q) ? 3 : prefix ? (doc.featured ? 2 : 1) : 0;
        return { doc, tier, score: result.score };
      })
      .sort(
        (a, b) =>
          b.tier - a.tier ||
          (a.tier > 0 ? Number(b.doc.featured) - Number(a.doc.featured) : 0) ||
          b.score - a.score
      )
      .map((hit) => hit.doc);
  };
}
