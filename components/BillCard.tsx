import Link from 'next/link';
import type { Bill } from '@/lib/types';
import { formatStatus } from '@/lib/utils';
import { SourceBadge } from './SourceBadge';

export function BillCard({ bill }: { bill: Bill }) {
  return (
    <article className="panel flex h-full flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="badge bg-teal-50 text-teal-800">{bill.year}</span>
        <span className="badge bg-slate-50 text-slate-700">{formatStatus(bill.status)}</span>
        <span className="badge bg-orange-50 text-orange-800">{bill.controversy_level} controversy</span>
      </div>
      <div>
        <h3 className="text-lg font-semibold">
          <Link href={`/bills/${bill.slug}`} className="hover:underline">
            {bill.short_name}
          </Link>
        </h3>
        <p className="mt-2 text-sm text-slate-600">{bill.summary}</p>
      </div>
      <div className="mt-auto">
        <SourceBadge label="PRS / Sansad" href={bill.prs_url || bill.sansad_url} />
      </div>
    </article>
  );
}
