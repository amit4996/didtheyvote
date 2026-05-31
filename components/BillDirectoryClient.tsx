'use client';

import { Search, SlidersHorizontal } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { Bill } from '@/lib/types';
import { BillCard } from './BillCard';

type SortKey = 'newest' | 'oldest' | 'controversy' | 'support' | 'name';
const controversyRank = { high: 3, medium: 2, low: 1 };

export function BillDirectoryClient({ bills }: { bills: Bill[] }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  const [voteType, setVoteType] = useState('');
  const [controversy, setControversy] = useState('');
  const [sort, setSort] = useState<SortKey>('newest');

  const categories = [...new Set(bills.flatMap((bill) => bill.category))].sort();
  const statuses = [...new Set(bills.map((bill) => bill.status))].sort();
  const voteTypes = [...new Set(bills.map((bill) => bill.vote_type))].sort();

  const filtered = useMemo(() => {
    const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
    return bills
      .filter((bill) => {
        const text = [bill.name, bill.short_name, bill.slug, bill.summary, bill.year, bill.house, bill.status, bill.vote_type, ...bill.category].join(' ').toLowerCase();
        return (
          tokens.every((token) => text.includes(token)) &&
          (!category || bill.category.includes(category)) &&
          (!status || bill.status === status) &&
          (!voteType || bill.vote_type === voteType) &&
          (!controversy || bill.controversy_level === controversy)
        );
      })
      .sort((a, b) => {
        if (sort === 'oldest') return a.year - b.year;
        if (sort === 'controversy') return controversyRank[b.controversy_level] - controversyRank[a.controversy_level] || b.year - a.year;
        if (sort === 'support') return (b.ayes || 0) - (a.ayes || 0);
        if (sort === 'name') return a.short_name.localeCompare(b.short_name);
        return b.year - a.year;
      });
  }, [bills, category, controversy, query, sort, status, voteType]);

  return (
    <section className="space-y-5">
      <div className="rounded-lg border bg-white p-4 shadow-sm">
        <div className="flex items-center gap-2 text-sm font-semibold text-teal-900">
          <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          Bill filters
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-6">
          <label className="relative lg:col-span-2">
            <span className="sr-only">Search bills</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" aria-hidden="true" />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Bill, topic, category, year" className="h-11 w-full rounded-md border bg-slate-50 pl-9 pr-3 text-sm outline-none focus:bg-white focus:ring-2 focus:ring-teal-800" />
          </label>
          <Select value={category} onChange={setCategory} options={categories} placeholder="All categories" />
          <Select value={status} onChange={setStatus} options={statuses} placeholder="All statuses" />
          <Select value={voteType} onChange={setVoteType} options={voteTypes} placeholder="All vote types" />
          <Select value={controversy} onChange={setControversy} options={['high', 'medium', 'low']} placeholder="Any controversy" />
          <Select value={sort} onChange={(value) => setSort(value as SortKey)} options={['newest', 'oldest', 'controversy', 'support', 'name']} labels={{ newest: 'Newest', oldest: 'Oldest', controversy: 'Most controversial', support: 'Most ayes', name: 'Name' }} placeholder="Sort by" />
        </div>
      </div>
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-slate-700">{filtered.length} bill{filtered.length === 1 ? '' : 's'} found</p>
        <button type="button" onClick={() => { setQuery(''); setCategory(''); setStatus(''); setVoteType(''); setControversy(''); setSort('newest'); }} className="rounded-md border bg-white px-3 py-2 text-sm text-slate-700 hover:border-teal-700">
          Reset
        </button>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((bill) => <BillCard key={bill.id} bill={bill} />)}
      </div>
    </section>
  );
}

function Select({ value, onChange, options, placeholder, labels = {} }: { value: string; onChange: (value: string) => void; options: string[]; placeholder: string; labels?: Record<string, string> }) {
  return (
    <select value={value} onChange={(event) => onChange(event.target.value)} className="h-11 rounded-md border bg-slate-50 px-3 text-sm outline-none focus:bg-white focus:ring-2 focus:ring-teal-800">
      <option value="">{placeholder}</option>
      {options.map((option) => <option key={option} value={option}>{labels[option] || option.replace('_', ' ')}</option>)}
    </select>
  );
}
