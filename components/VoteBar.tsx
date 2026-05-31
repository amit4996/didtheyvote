import type { Bill } from '@/lib/types';
import { percent } from '@/lib/utils';

export function VoteBar({ bill }: { bill: Bill }) {
  if (bill.vote_type === 'voice') {
    return <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm font-medium text-amber-800">Voice vote - no breakdown available</div>;
  }

  const ayes = bill.ayes ?? 0;
  const noes = bill.noes ?? 0;
  const abstain = bill.abstain ?? 0;
  const absent = Math.max((bill.total_strength ?? ayes + noes + abstain) - ayes - noes - abstain, 0);
  const total = ayes + noes + abstain + absent;

  return (
    <div className="space-y-3">
      <div className="flex h-6 overflow-hidden rounded-md bg-slate-200" aria-label="Vote breakdown">
        <div className="bg-green-600" style={{ width: `${percent(ayes, total)}%` }} />
        <div className="bg-red-600" style={{ width: `${percent(noes, total)}%` }} />
        <div className="bg-yellow-500" style={{ width: `${percent(abstain, total)}%` }} />
        <div className="bg-slate-400" style={{ width: `${percent(absent, total)}%` }} />
      </div>
      <div className="grid grid-cols-2 gap-2 text-xs text-slate-700 sm:grid-cols-4">
        <span>Ayes: {ayes}</span>
        <span>Noes: {noes}</span>
        <span>Abstain: {abstain}</span>
        <span>Absent/unrecorded: {absent}</span>
      </div>
    </div>
  );
}
