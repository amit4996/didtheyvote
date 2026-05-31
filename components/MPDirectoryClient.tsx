'use client';

import { Search, SlidersHorizontal } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { Party } from '@/lib/types';
import type { MP } from '@/lib/types';
import { MPCard } from './MPCard';

type SortKey = 'name' | 'attendance' | 'assets' | 'cases' | 'questions' | 'bills';

export function MPDirectoryClient({ mps, parties }: { mps: MP[]; parties: Party[] }) {
  const [query, setQuery] = useState('');
  const [party, setParty] = useState('');
  const [state, setState] = useState('');
  const [house, setHouse] = useState('');
  const [risk, setRisk] = useState('');
  const [sort, setSort] = useState<SortKey>('name');

  const partyOptions = [...new Set([...parties.map((item) => item.abbreviation), ...mps.map((mp) => mp.party_abbr)].filter(Boolean))].sort();
  const states = [...new Set(mps.map((mp) => mp.state))].sort();

  const filtered = useMemo(() => {
    const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
    return mps
      .filter((mp) => {
        const text = [mp.name, mp.slug, mp.party_abbr, mp.party_name, mp.constituency, mp.state, mp.house].join(' ').toLowerCase();
        return (
          tokens.every((token) => text.includes(token)) &&
          (!party || mp.party_abbr === party) &&
          (!state || mp.state === state) &&
          (!house || mp.house === house) &&
          (!risk || (risk === 'cases' ? mp.criminal_cases > 0 : mp.attendance_pct < 60))
        );
      })
      .sort((a, b) => {
        if (sort === 'attendance') return b.attendance_pct - a.attendance_pct;
        if (sort === 'assets') return b.declared_assets_cr - a.declared_assets_cr;
        if (sort === 'cases') return b.criminal_cases - a.criminal_cases;
        if (sort === 'questions') return b.questions_asked - a.questions_asked;
        if (sort === 'bills') return b.bills_voted - a.bills_voted;
        return a.name.localeCompare(b.name);
      });
  }, [house, mps, party, query, risk, sort, state]);

  return (
    <section className="space-y-5">
      <div className="rounded-lg border bg-white p-4 shadow-sm">
        <div className="flex items-center gap-2 text-sm font-semibold text-teal-900">
          <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          MP filters
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-6">
          <label className="relative lg:col-span-2">
            <span className="sr-only">Search MPs</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" aria-hidden="true" />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Name, party, state, constituency" className="h-11 w-full rounded-md border bg-slate-50 pl-9 pr-3 text-sm outline-none focus:bg-white focus:ring-2 focus:ring-teal-800" />
          </label>
          <Select value={party} onChange={setParty} options={partyOptions} placeholder="All parties" />
          <Select value={state} onChange={setState} options={states} placeholder="All states" />
          <Select value={house} onChange={setHouse} options={['lok_sabha', 'rajya_sabha']} placeholder="Both houses" />
          <Select value={risk} onChange={setRisk} options={['cases', 'low_attendance']} labels={{ cases: 'Has cases', low_attendance: 'Low attendance' }} placeholder="All records" />
          <Select value={sort} onChange={(value) => setSort(value as SortKey)} options={['name', 'attendance', 'assets', 'cases', 'questions', 'bills']} labels={{ name: 'Name', attendance: 'Attendance', assets: 'Assets', cases: 'Cases', questions: 'Questions', bills: 'Bills voted' }} placeholder="Sort by" />
        </div>
      </div>

      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-slate-700">{filtered.length} MP{filtered.length === 1 ? '' : 's'} found</p>
        <button type="button" onClick={() => { setQuery(''); setParty(''); setState(''); setHouse(''); setRisk(''); setSort('name'); }} className="rounded-md border bg-white px-3 py-2 text-sm text-slate-700 hover:border-teal-700">
          Reset
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((member) => <MPCard key={member.id} mp={member} />)}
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
