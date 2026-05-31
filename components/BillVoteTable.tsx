'use client';

import { useMemo, useState } from 'react';
import type { BillVoteRow, VoteValue } from '@/lib/types';
import { VotePill } from './VotePill';

type SortKey = 'name' | 'party' | 'vote' | 'assets' | 'attendance' | 'cases';

export function BillVoteTable({ votes }: { votes: BillVoteRow[] }) {
  const [party, setParty] = useState('');
  const [state, setState] = useState('');
  const [vote, setVote] = useState('');
  const [risk, setRisk] = useState('');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortKey>('name');

  const parties = [...new Set(votes.map((row) => row.mp.party_abbr))].sort();
  const states = [...new Set(votes.map((row) => row.mp.state))].sort();

  const filteredVotes = useMemo(() => {
    return votes
      .filter((row) =>
        (!party || row.mp.party_abbr === party) &&
        (!state || row.mp.state === state) &&
        (!vote || row.vote === vote) &&
        (!risk || (risk === 'cases' ? row.mp.criminal_cases > 0 : row.mp.attendance_pct < 60)) &&
        (!query || [row.mp.name, row.mp.constituency, row.mp.state].join(' ').toLowerCase().includes(query.toLowerCase()))
      )
      .sort((a, b) => {
        if (sort === 'party') return a.mp.party_abbr.localeCompare(b.mp.party_abbr) || a.mp.name.localeCompare(b.mp.name);
        if (sort === 'vote') return a.vote.localeCompare(b.vote) || a.mp.name.localeCompare(b.mp.name);
        if (sort === 'assets') return b.mp.declared_assets_cr - a.mp.declared_assets_cr;
        if (sort === 'attendance') return b.mp.attendance_pct - a.mp.attendance_pct;
        if (sort === 'cases') return b.mp.criminal_cases - a.mp.criminal_cases;
        return a.mp.name.localeCompare(b.mp.name);
      });
  }, [party, query, risk, sort, state, vote, votes]);

  return (
    <section className="panel space-y-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-end">
        <label className="flex-1 text-sm font-medium">
          Search MPs
          <input value={query} onChange={(event) => setQuery(event.target.value)} className="mt-1 h-10 w-full rounded-md border bg-white px-3" />
        </label>
        <Select label="Party" value={party} onChange={setParty} options={parties} />
        <Select label="State" value={state} onChange={setState} options={states} />
        <Select label="Vote" value={vote} onChange={setVote} options={['aye', 'no', 'abstain', 'absent', 'voice_only']} />
        <Select label="Record" value={risk} onChange={setRisk} options={['cases', 'low_attendance']} labels={{ cases: 'Has cases', low_attendance: 'Low attendance' }} />
        <Select label="Sort" value={sort} onChange={(value) => setSort(value as SortKey)} options={['name', 'party', 'vote', 'assets', 'attendance', 'cases']} labels={{ name: 'Name', party: 'Party', vote: 'Vote', assets: 'Assets', attendance: 'Attendance', cases: 'Cases' }} />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="text-xs uppercase text-slate-500">
            <tr>
              <th className="py-2">MP Name</th>
              <th>Party</th>
              <th>Constituency</th>
              <th>Vote</th>
              <th>Attendance</th>
              <th>Assets</th>
              <th>Criminal Cases</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filteredVotes.map((row) => (
              <tr key={row.id}>
                <td className="py-3 font-medium">{row.mp.name}</td>
                <td>{row.mp.party_abbr}</td>
                <td>{row.mp.constituency}, {row.mp.state}</td>
                <td><VotePill vote={row.vote} /></td>
                <td>{row.mp.attendance_pct}%</td>
                <td>Rs {row.mp.declared_assets_cr} Cr</td>
                <td>{row.mp.criminal_cases}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function Select({ label, value, onChange, options, labels = {} }: { label: string; value: string; onChange: (value: string) => void; options: string[]; labels?: Record<string, string> }) {
  return (
    <label className="min-w-32 text-sm font-medium">
      {label}
      <select value={value} onChange={(event) => onChange(event.target.value)} className="mt-1 h-10 w-full rounded-md border bg-white px-2">
        <option value="">All</option>
        {options.map((option) => (
          <option key={option} value={option}>{labels[option] || option.replace('_', ' ')}</option>
        ))}
      </select>
    </label>
  );
}
