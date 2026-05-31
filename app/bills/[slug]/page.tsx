import { CalendarDays, FileText, Gavel, IndianRupee, ShieldAlert } from 'lucide-react';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { BillMpLookup } from '@/components/BillMpLookup';
import { BillVoteTable } from '@/components/BillVoteTable';
import { DonorConflictAlert } from '@/components/DonorConflictAlert';
import { SourceBadge } from '@/components/SourceBadge';
import { VoiceVoteWarning } from '@/components/VoiceVoteWarning';
import { VoteBar } from '@/components/VoteBar';
import { bills, getConflictsForBill } from '@/lib/data';
import { getAllBills, getBillBySlug, getBillVoteRows } from '@/lib/repository';
import { formatCategory, formatStatus } from '@/lib/utils';

export const revalidate = 3600;

export function generateStaticParams() {
  return bills.map((bill) => ({ slug: bill.slug }));
}

export default async function BillPage({ params }: { params: { slug: string } }) {
  const [bill, allBills, rows] = await Promise.all([
    getBillBySlug(params.slug),
    getAllBills(),
    getBillVoteRows(params.slug)
  ]);
  if (!bill) notFound();

  const conflicts = getConflictsForBill(params.slug);
  const related = allBills
    .filter((item) => item.id !== bill.id && item.category.some((category) => bill.category.includes(category)))
    .sort((a, b) => b.year - a.year || (b.vote_date || '').localeCompare(a.vote_date || ''))
    .slice(0, 3);

  return (
    <main className="container-page space-y-6 py-8">
      <section className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="badge bg-teal-50 text-teal-800">{bill.year}</span>
          <span className="badge bg-slate-50 text-slate-700">{formatStatus(bill.status)}</span>
          <span className="badge bg-orange-50 text-orange-800">{bill.controversy_level} controversy</span>
        </div>
        <h1 className="max-w-4xl text-3xl font-bold tracking-normal sm:text-5xl">{bill.name}</h1>
        <p className="max-w-3xl text-lg text-slate-700">{bill.summary}</p>
        <div className="flex flex-wrap gap-2">
          {bill.category.map((category) => <span key={category} className="badge bg-white">{formatCategory(category)}</span>)}
          <SourceBadge label="PRS" href={bill.prs_url} />
          <SourceBadge label="Sansad.in" href={bill.sansad_url || 'https://sansad.in'} />
        </div>
      </section>

      {bill.vote_type === 'voice' ? <VoiceVoteWarning /> : null}

      <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <Fact icon={<CalendarDays className="h-5 w-5" />} label="Vote date" value={bill.vote_date} />
        <Fact icon={<Gavel className="h-5 w-5" />} label="House" value={bill.house.replace('_', ' ')} />
        <Fact icon={<FileText className="h-5 w-5" />} label="Vote type" value={bill.vote_type.replace('_', ' ')} />
        <Fact icon={<ShieldAlert className="h-5 w-5" />} label="Status" value={formatStatus(bill.status)} />
        <Fact icon={<IndianRupee className="h-5 w-5" />} label="Conflict flags" value={conflicts.length.toString()} />
      </section>

      <BillMpLookup votes={rows} />

      <section className="panel">
        <h2 className="mb-4 text-xl font-semibold">Vote breakdown</h2>
        <VoteBar bill={bill} />
      </section>

      <BillVoteTable votes={rows} />
      <DonorConflictAlert conflicts={conflicts} />

      <section className="panel">
        <h2 className="text-xl font-semibold">Related bills</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {related.map((item) => (
            <a key={item.id} href={`/bills/${item.slug}`} className="rounded-md border bg-white p-3 text-sm font-medium hover:border-teal-700">
              {item.short_name}
            </a>
          ))}
        </div>
      </section>
    </main>
  );
}

function Fact({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <article className="rounded-lg border bg-white p-4 shadow-sm">
      <div className="flex items-center gap-2 text-teal-800">{icon}<span className="text-xs font-semibold uppercase text-slate-500">{label}</span></div>
      <p className="mt-2 text-lg font-bold capitalize">{value}</p>
    </article>
  );
}
