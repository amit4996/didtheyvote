'use client';

import { useMemo, useState } from 'react';
import type { BillVoteRow } from '@/lib/types';
import { formatCategory, formatStatus } from '@/lib/utils';
import { VotePill } from './VotePill';

type SortKey = 'newest' | 'oldest' | 'name' | 'vote' | 'status';

export function MPVoteTable({ votes }: { votes: BillVoteRow[] }) {
  const [category, setCategory] = useState('');
  const [year, setYear] = useState('');
  const [vote, setVote] = useState('');
  const [sort, setSort] = useState<SortKey>('newest');
  const categories = [...new Set(votes.flatMap((row) => row.bill.category))].sort();
  const years = [...new Set(votes.map((row) => row.bill.year.toString()))].sort((a, b) => Number(b) - Number(a));

  const filtered = useMemo(() => {
    return votes
      .filter((row) =>
        (!category || row.bill.category.includes(category)) &&
        (!year || row.bill.year.toString() === year) &&
        (!vote || row.vote === vote)
      )
      .sort((a, b) => {
        if (sort === 'oldest') return a.bill.year - b.bill.year || a.bill.short_name.localeCompare(b.bill.short_name);
        if (sort === 'name') return a.bill.short_name.localeCompare(b.bill.short_name);
        if (sort === 'vote') return a.vote.localeCompare(b.vote) || b.bill.year - a.bill.year;
        if (sort === 'status') return a.bill.status.localeCompare(b.bill.status) || b.bill.year - a.bill.year;
        return b.bill.year - a.bill.year || (b.bill.vote_date || '').localeCompare(a.bill.vote_date || '');
      });
  }, [category, sort, year, vote, votes]);

  return (
    <section className="panel space-y-4">
      <div className="flex flex-wrap gap-3">
        <Select label="Category" value={category} onChange={setCategory} options={categories.map((cat) => [cat, formatCategory(cat)] as const)} />
        <Select label="Year" value={year} onChange={setYear} options={years.map((item) => [item, item] as const)} />
        <Select label="Vote" value={vote} onChange={setVote} options={['aye', 'no', 'abstain', 'absent', 'voice_only'].map((item) => [item, item] as const)} />
        <Select label="Sort" value={sort} onChange={(value) => setSort(value as SortKey)} options={[['newest', 'Newest first'], ['oldest', 'Oldest first'], ['name', 'Bill name'], ['vote', 'Vote'], ['status', 'Status']]} />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead className="text-xs uppercase text-slate-500">
            <tr>
              <th className="py-2">Bill name</th>
              <th>Year</th>
              <th>Category</th>
              <th>Vote</th>
              <th>Bill status</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filtered.map((row) => (
              <tr key={row.id}>
                <td className="py-3 font-medium">{row.bill.short_name}</td>
                <td>{row.bill.year}</td>
                <td>{row.bill.category.map(formatCategory).join(', ')}</td>
                <td><VotePill vote={row.vote} /></td>
                <td>{formatStatus(row.bill.status)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function Select({ label, value, onChange, options }: { label: string; value: string; onChange: (value: string) => void; options: ReadonlyArray<readonly [string, string]> }) {
  return (
    <label className="min-w-36 text-sm font-medium">
      {label}
      <select value={value} onChange={(event) => onChange(event.target.value)} className="mt-1 h-10 w-full rounded-md border bg-white px-2">
        <option value="">All</option>
        {options.map(([value, label]) => (
          <option key={value} value={value}>{label}</option>
        ))}
      </select>
    </label>
  );
}
