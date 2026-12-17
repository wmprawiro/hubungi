import { useMemo, useState } from 'react';
import { Search, X, ArrowUpRight } from 'lucide-react';
import { createServiceSearch, type SearchDocument } from '@/lib/search';
import { CATEGORIES } from '@/lib/categories';
import { orbClasses } from '@/lib/ui-classes';

interface Props {
  documents: SearchDocument[];
}

export default function SearchBar({ documents }: Props) {
  const [query, setQuery] = useState('');

  const searchIndex = useMemo(() => createServiceSearch(documents), [documents]);

  const results = useMemo(() => {
    const trimmed = query.trim();
    if (!trimmed) return [];
    return searchIndex.search(trimmed).slice(0, 8) as unknown as SearchDocument[];
  }, [query, searchIndex]);

  const hasQuery = query.trim().length > 0;

  return (
    <div className="relative w-full">
      {/* Flip-deals pill-orb proportions: py-1.5 pr-1.5 pl-5 (~50px) + 36px orb */}
      <div className="relative flex items-center rounded-pill border border-border bg-surface py-1.5 pl-5 pr-1.5 shadow-[var(--shadow-flip)] transition-colors focus-within:border-brand">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari BCA, PLN, OJK, Shopee, J&T..."
          aria-label="Cari layanan pelanggan"
          className="w-full bg-transparent py-1.5 pr-3 text-base text-ink-900 placeholder:text-ink-500/75 focus:outline-none"
        />
        {hasQuery && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Hapus pencarian"
            className="mr-1.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-pill text-ink-500 hover:bg-tint hover:text-ink-900"
          >
            <X className="h-4 w-4" />
          </button>
        )}
        <span aria-hidden="true" className={orbClasses('brand', 'sm')}>
          <Search className="h-4 w-4" />
        </span>
      </div>

      {hasQuery && (
        <div
          role="region"
          aria-live="polite"
          className="mt-3 overflow-hidden rounded-card border border-border bg-surface px-6 shadow-[var(--shadow-flip)]"
        >
          {results.length > 0 ? (
            <ul className="divide-y divide-border">
              {results.map((item) => (
                <li key={item.id}>
                  <a
                    href={`/${item.id}`}
                    className="group flex items-center justify-between gap-4 py-4 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-base font-bold text-ink-900 transition-colors group-hover:text-brand">
                        {item.name}
                      </p>
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-sm text-ink-500">
                        <span>{CATEGORIES[item.category].shortLabel}</span>
                        <span className="font-semibold text-ink-700 tabular-phone">
                          {item.primaryPhone}
                        </span>
                        {item.hasWhatsapp && (
                          <span className="text-xs font-semibold text-success">WhatsApp</span>
                        )}
                      </div>
                    </div>
                    <span aria-hidden="true" className={orbClasses('surface', 'sm')}>
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <div className="py-5 text-sm text-ink-500">
              <strong className="text-ink-900">"{query}"</strong> belum ditemukan.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
