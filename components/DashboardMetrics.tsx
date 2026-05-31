import { BarChart3, Landmark, Scale, Users } from 'lucide-react';
import type { ReactNode } from 'react';
import type { Bill, MP, VoteRecord } from '@/lib/types';

export function DashboardMetrics({ bills, mps, votes }: { bills: Bill[]; mps: MP[]; votes: VoteRecord[] }) {
  const voiceVotes = bills.filter((bill) => bill.vote_type === 'voice').length;
  const highControversy = bills.filter((bill) => bill.controversy_level === 'high').length;
  const avgAttendance = Math.round(mps.reduce((sum, mp) => sum + mp.attendance_pct, 0) / mps.length);
  const absentVotes = votes.filter((vote) => vote.vote === 'absent').length;
  const partyCounts = [...new Set(mps.map((mp) => mp.party_abbr))]
    .map((party) => ({ label: party, value: mps.filter((mp) => mp.party_abbr === party).length }))
    .sort((a, b) => b.value - a.value);
  const billTypes = [
    { label: 'Division', value: bills.filter((bill) => bill.vote_type === 'division').length, color: 'bg-teal-700' },
    { label: 'Voice', value: voiceVotes, color: 'bg-amber-500' }
  ];

  return (
    <section className="container-page py-10">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Metric icon={<Landmark className="h-5 w-5" />} label="Bills tracked" value={bills.length.toString()} detail={`${highControversy} high controversy`} />
        <Metric icon={<Users className="h-5 w-5" />} label="MP records" value={mps.length.toString()} detail={`${avgAttendance}% avg attendance`} />
        <Metric icon={<Scale className="h-5 w-5" />} label="Voice votes" value={voiceVotes.toString()} detail="No individual MP record" />
        <Metric icon={<BarChart3 className="h-5 w-5" />} label="Absent vote records" value={absentVotes.toString()} detail="Across seeded votes" />
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <Chart title="MPs by party" rows={partyCounts} />
        <Chart title="Bill vote types" rows={billTypes} />
      </div>
    </section>
  );
}

function Metric({ icon, label, value, detail }: { icon: ReactNode; label: string; value: string; detail: string }) {
  return (
    <article className="rounded-lg border bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-slate-600">{label}</p>
        <span className="rounded-md bg-teal-50 p-2 text-teal-800">{icon}</span>
      </div>
      <p className="mt-3 text-3xl font-bold text-slate-950">{value}</p>
      <p className="mt-1 text-sm text-slate-600">{detail}</p>
    </article>
  );
}

function Chart({ title, rows }: { title: string; rows: Array<{ label: string; value: number; color?: string }> }) {
  const max = Math.max(...rows.map((row) => row.value), 1);
  return (
    <article className="rounded-lg border bg-white p-4 shadow-sm">
      <h3 className="font-semibold">{title}</h3>
      <div className="mt-4 space-y-3">
        {rows.map((row) => (
          <div key={row.label} className="grid grid-cols-[84px_1fr_36px] items-center gap-3 text-sm">
            <span className="truncate text-slate-700">{row.label}</span>
            <div className="h-3 overflow-hidden rounded-full bg-slate-100">
              <div className={`h-full rounded-full ${row.color || 'bg-teal-700'}`} style={{ width: `${Math.max((row.value / max) * 100, 5)}%` }} />
            </div>
            <span className="text-right font-semibold">{row.value}</span>
          </div>
        ))}
      </div>
    </article>
  );
}
