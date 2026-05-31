import type { VoteValue } from '@/lib/types';

const styles: Record<VoteValue, string> = {
  aye: 'border-green-200 bg-green-50 text-green-800',
  no: 'border-red-200 bg-red-50 text-red-800',
  abstain: 'border-yellow-200 bg-yellow-50 text-yellow-800',
  absent: 'border-slate-200 bg-slate-100 text-slate-700',
  voice_only: 'border-amber-200 bg-amber-50 text-amber-800'
};

export function VotePill({ vote }: { vote: VoteValue }) {
  return <span className={`badge ${styles[vote]}`}>{vote.replace('_', ' ')}</span>;
}
