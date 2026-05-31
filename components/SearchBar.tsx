'use client';

import { Loader2, Search } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Bill, MP } from '@/lib/types';

const suggestions = ['Farm Laws', 'CAA 2019', 'Data Protection', 'Electoral Bonds', 'Forest Amendment', 'GST', 'Article 370', 'Food Security Act'];
const cache = new Map<string, { bills: Bill[]; mps: MP[] }>();

export function SearchBar({ autoFocus = false, compact = false }: { autoFocus?: boolean; compact?: boolean }) {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<{ bills: Bill[]; mps: MP[] }>({ bills: [], mps: [] });
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  }, [autoFocus]);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults({ bills: [], mps: [] });
      setLoading(false);
      return;
    }

    const timer = window.setTimeout(async () => {
      if (cache.has(trimmed)) {
        setResults(cache.get(trimmed)!);
        return;
      }

      setLoading(true);
      try {
        const response = await fetch('/api/search', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: trimmed, type: 'all' })
        });
        const data = await response.json();
        const nextResults = { bills: data.bills || [], mps: data.mps || [] };
        if (cache.size >= 10) {
          const oldestKey = cache.keys().next().value;
          if (oldestKey) cache.delete(oldestKey);
        }
        cache.set(trimmed, nextResults);
        setResults(nextResults);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => window.clearTimeout(timer);
  }, [query]);

  const hasResults = results.bills.length > 0 || results.mps.length > 0;
  const showSuggestions = query.trim().length < 2;
  const wrapperClass = compact ? 'mx-auto w-full max-w-3xl' : 'mx-auto w-full max-w-4xl';

  const heading = useMemo(() => {
    if (loading) return 'Searching...';
    if (hasResults) return 'Results';
    return query.trim().length >= 2 ? 'No matches yet' : '';
  }, [hasResults, loading, query]);

  return (
    <div className={wrapperClass}>
      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" aria-hidden="true" />
        <input
          ref={inputRef}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search a bill, MP, topic, state, or party"
          className="h-14 w-full rounded-lg border bg-white pl-12 pr-12 text-base shadow-sm outline-none ring-teal-800 transition focus:ring-2"
          aria-label="Search Parliament records"
        />
        {loading ? <Loader2 className="absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 animate-spin text-teal-800" aria-hidden="true" /> : null}
      </div>

      {showSuggestions ? (
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {suggestions.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => setQuery(suggestion)}
              className="rounded-md border bg-white px-3 py-2 text-sm text-slate-700 hover:border-teal-700 hover:text-teal-900"
            >
              {suggestion}
            </button>
          ))}
        </div>
      ) : (
        <div className="mt-2 overflow-hidden rounded-lg border bg-white shadow-sm">
          <div className="border-b px-4 py-2 text-xs font-semibold uppercase text-slate-500">{heading}</div>
          {results.bills.map((bill) => (
            <Link key={bill.id} href={`/bills/${bill.slug}`} className="block border-b px-4 py-3 hover:bg-slate-50">
              <span className="block font-medium">{bill.short_name}</span>
              <span className="block text-sm text-slate-600">{bill.year} - {bill.summary}</span>
            </Link>
          ))}
          {results.mps.map((member) => (
            <Link key={member.id} href={`/mp/${member.slug}`} className="block border-b px-4 py-3 hover:bg-slate-50">
              <span className="block font-medium">{member.name}</span>
              <span className="block text-sm text-slate-600">{member.party_abbr} - {member.constituency}, {member.state}</span>
            </Link>
          ))}
          {!loading && !hasResults ? <p className="px-4 py-4 text-sm text-slate-600">Try a bill name, topic, constituency, party, or state.</p> : null}
        </div>
      )}
    </div>
  );
}
