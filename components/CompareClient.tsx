'use client';

import { useMemo, useState } from 'react';
import type { Bill, MP, VoteRecord } from '@/lib/types';
import { VotePill } from './VotePill';

export function CompareClient({ mps, bills, votes }: { mps: MP[]; bills: Bill[]; votes: VoteRecord[] }) {
  const [leftSlug, setLeftSlug] = useState('rahul-gandhi');
  const [rightSlug, setRightSlug] = useState('narendra-modi');
  const left = mps.find((member) => member.slug === leftSlug)!;
  const right = mps.find((member) => member.slug === rightSlug)!;

  const comparison = useMemo(() => {
    const leftVotes = votes.filter((vote) => vote.mp_id === left.id);
    const rightVotes = votes.filter((vote) => vote.mp_id === right.id);
    const rows = [...bills].sort((a, b) => b.year - a.year || (b.vote_date || '').localeCompare(a.vote_date || '')).map((bill) => {
      const lv = leftVotes.find((vote) => vote.bill_id === bill.id)!;
      const rv = rightVotes.find((vote) => vote.bill_id === bill.id)!;
      return { bill, left: lv, right: rv, same: lv.vote === rv.vote };
    });
    const meaningful = rows.filter((row) => row.left.vote !== 'voice_only' && row.right.vote !== 'voice_only');
    const same = meaningful.filter((row) => row.same).length;
    const alignment = meaningful.length ? Math.round((same / meaningful.length) * 100) : 0;
    return { rows, alignment };
  }, [bills, left.id, right.id, votes]);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <MPSelect label="First MP" value={leftSlug} onChange={setLeftSlug} mps={mps} />
        <MPSelect label="Second MP" value={rightSlug} onChange={setRightSlug} mps={mps} />
      </div>
      <div className="grid gap-4 md:grid-cols-4">
        <Stat label="Voting alignment" value={`${comparison.alignment}%`} />
        <Stat label={`${left.name} attendance`} value={`${left.attendance_pct}%`} />
        <Stat label={`${right.name} attendance`} value={`${right.attendance_pct}%`} />
        <Stat label="Assets gap" value={`Rs ${Math.abs(left.declared_assets_cr - right.declared_assets_cr).toFixed(1)} Cr`} />
      </div>
      <section className="panel overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="text-xs uppercase text-slate-500">
            <tr>
              <th className="py-2">Major bill</th>
              <th>{left.name}</th>
              <th>{right.name}</th>
              <th>Aligned</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {comparison.rows.map((row) => (
              <tr key={row.bill.id}>
                <td className="py-3 font-medium">{row.bill.short_name}</td>
                <td><VotePill vote={row.left.vote} /></td>
                <td><VotePill vote={row.right.vote} /></td>
                <td>{row.same ? 'Yes' : 'No'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}

function MPSelect({ label, value, onChange, mps }: { label: string; value: string; onChange: (value: string) => void; mps: MP[] }) {
  return (
    <label className="text-sm font-medium">
      {label}
      <select value={value} onChange={(event) => onChange(event.target.value)} className="mt-1 h-11 w-full rounded-md border bg-white px-3">
        {mps.map((member) => (
          <option key={member.id} value={member.slug}>{member.name} ({member.party_abbr})</option>
        ))}
      </select>
    </label>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="panel">
      <p className="text-sm text-slate-600">{label}</p>
      <p className="mt-2 text-2xl font-bold">{value}</p>
    </div>
  );
}
