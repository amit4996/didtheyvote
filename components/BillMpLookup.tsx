'use client';

import Link from 'next/link';
import { Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { BillVoteRow } from '@/lib/types';
import { MPAvatar } from './MPAvatar';
import { VotePill } from './VotePill';

export function BillMpLookup({ votes }: { votes: BillVoteRow[] }) {
  const [query, setQuery] = useState('');
  const matches = useMemo(() => {
    const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
    if (!tokens.length) return [];
    return votes
      .filter((row) => {
        const text = [row.mp.name, row.mp.slug, row.mp.party_abbr, row.mp.constituency, row.mp.state].join(' ').toLowerCase();
        return tokens.every((token) => text.includes(token));
      })
      .slice(0, 5);
  }, [query, votes]);

  return (
    <section className="rounded-lg border bg-gradient-to-br from-teal-950 to-slate-900 p-5 text-white shadow-sm">
      <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <div>
          <p className="text-sm font-semibold uppercase text-amber-300">Find your MP</p>
          <h2 className="mt-2 text-2xl font-bold">Did my MP vote for this bill?</h2>
          <p className="mt-2 text-sm text-teal-50">Search by MP name, constituency, party, or state. Voice votes show the transparency gap clearly.</p>
        </div>
        <div>
          <label className="relative block">
            <span className="sr-only">Search for your MP on this bill</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" aria-hidden="true" />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try Rahul Gandhi, Varanasi, BJP, Kerala..." className="h-12 w-full rounded-md border border-white/20 bg-white pl-9 pr-3 text-sm text-slate-950 outline-none focus:ring-2 focus:ring-amber-300" />
          </label>
          <div className="mt-3 space-y-2">
            {matches.map((row) => (
              <Link key={row.id} href={`/mp/${row.mp.slug}`} className="flex items-center gap-3 rounded-md bg-white/10 p-3 hover:bg-white/15">
                <MPAvatar name={row.mp.name} party={row.mp.party_abbr} size="sm" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{row.mp.name}</span>
                  <span className="block truncate text-xs text-teal-50">{row.mp.party_abbr} - {row.mp.constituency}, {row.mp.state}</span>
                </span>
                <VotePill vote={row.vote} />
              </Link>
            ))}
            {query.trim().length > 1 && !matches.length ? <p className="rounded-md bg-white/10 p-3 text-sm text-teal-50">No MP matched that search in this seed dataset.</p> : null}
          </div>
        </div>
      </div>
    </section>
  );
}
