import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X, ArrowUpRight, BadgeCheck } from 'lucide-react';
import { ICON_BOLD_STROKE } from '@/lib/icons';
import { createServiceSearch, type SearchDocument } from '@/lib/search';
import { CATEGORIES } from '@/lib/categories';
import { formatDateId, getMonogram } from '@/lib/format';
import { servicePath } from '@/lib/links';
import {
  MONOGRAM_SEAL_SIZES,
  SERVICE_ROW,
  cardClasses,
  monogramClasses,
  orbClasses,
} from '@/lib/ui-classes';

export default function SearchBar() {
  const [query, setQuery] = useState('');
  const [documents, setDocuments] = useState<SearchDocument[] | null>(null);
  const [failed, setFailed] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const requested = useRef(false);

  // Data baru diambil saat kotak cari dipakai, supaya HTML halaman tetap ringan.
  const load = () => {
    if (requested.current) return;
    requested.current = true;
    setFailed(false);
    fetch('/search.json')
      .then((response) => {
        if (!response.ok) throw new Error(String(response.status));
        return response.json() as Promise<SearchDocument[]>;
      })
      .then(setDocuments)
      .catch(() => {
        requested.current = false;
        setFailed(true);
      });
  };

  // Menampung fokus atau ketikan yang terjadi sebelum komponen aktif.
  useEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    if (input.value) setQuery(input.value);
    if (input.value || document.activeElement === input) load();
  }, []);

  const search = useMemo(
    () => (documents ? createServiceSearch(documents) : null),
    [documents]
  );
  const results = useMemo(() => search?.(query).slice(0, 8) ?? [], [query, search]);

  const hasQuery = query.trim().length > 0;

  return (
    <div className="relative w-full">
      <div className="relative flex items-center rounded-pill border border-border-strong bg-surface py-2 pl-6 pr-2 shadow-soft transition-colors focus-within:border-brand">
        <input
          ref={inputRef}
          type="search"
          value={query}
          onFocus={load}
          onChange={(e) => {
            setQuery(e.target.value);
            load();
          }}
          placeholder="Cari BCA, PLN, OJK, Shopee, J&T..."
          aria-label="Cari layanan pelanggan"
          className="w-full min-w-0 bg-transparent py-3 pr-3 text-lg text-ink-900 placeholder:text-ink-500 focus:outline-none md:text-xl lg:text-lg xl:text-xl [&::-webkit-search-cancel-button]:appearance-none"
        />
        {hasQuery && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Hapus pencarian"
            className="mr-1.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-pill text-ink-500 transition-colors hover:bg-page hover:text-ink-900"
          >
            <X className="h-5 w-5" strokeWidth={ICON_BOLD_STROKE} />
          </button>
        )}
        <span aria-hidden="true" className={orbClasses('brand', 'lg')}>
          <Search className="h-6 w-6" strokeWidth={ICON_BOLD_STROKE} />
        </span>
      </div>

      {hasQuery && (
        <div
          role="region"
          aria-label="Hasil pencarian"
          aria-live="polite"
          className={cardClasses('x', 'absolute inset-x-0 top-full z-40 mt-3 overflow-hidden')}
        >
          {results.length > 0 ? (
            <ul className="divide-y divide-border">
              {results.map((item) => (
                <li key={item.id}>
                  <a href={servicePath(item.id)} className={SERVICE_ROW.link}>
                    <div className="flex min-w-0 items-center gap-4">
                      <div className="relative inline-flex shrink-0 select-none">
                        <div className={monogramClasses(Boolean(item.logo), 'md')} aria-hidden="true">
                          {item.logo ? (
                            <img
                              src={item.logo}
                              alt=""
                              loading="lazy"
                              decoding="async"
                              className="h-full w-full object-contain"
                            />
                          ) : (
                            getMonogram(item.name)
                          )}
                        </div>
                        {item.lastVerified && (
                          <span
                            title={`Dicek ${formatDateId(item.lastVerified)}`}
                            aria-label={`Dicek ${formatDateId(item.lastVerified)}`}
                            className="absolute -bottom-1 -right-1 inline-flex items-center justify-center"
                          >
                            <BadgeCheck
                              className={`${MONOGRAM_SEAL_SIZES.md} fill-brand text-surface`}
                              strokeWidth={2.25}
                              aria-hidden="true"
                            />
                          </span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className={SERVICE_ROW.title}>{item.name}</p>
                        <div className={SERVICE_ROW.meta}>
                          <span>{CATEGORIES[item.category].shortLabel}</span>
                          {item.primaryPhone && (
                            <span className={SERVICE_ROW.phone}>{item.primaryPhone}</span>
                          )}
                          {item.hasWhatsapp && (
                            <span className={SERVICE_ROW.whatsapp}>WhatsApp</span>
                          )}
                        </div>
                      </div>
                    </div>
                    <span aria-hidden="true" className={orbClasses('surface', 'sm')}>
                      <ArrowUpRight className="h-4 w-4" strokeWidth={ICON_BOLD_STROKE} />
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <div className="py-5 text-sm text-ink-500">
              {search ? (
                <>
                  <strong className="text-ink-900">"{query}"</strong> belum ditemukan.
                </>
              ) : failed ? (
                'Pencarian belum bisa dimuat. Cek koneksi, lalu ketik lagi.'
              ) : (
                'Memuat...'
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
