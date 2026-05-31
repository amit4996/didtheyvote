import Link from 'next/link';
import type { MP } from '@/lib/types';
import { MPAvatar } from './MPAvatar';
import { SourceBadge } from './SourceBadge';

export function MPCard({ mp }: { mp: MP }) {
  return (
    <article className="panel flex h-full gap-3">
      <MPAvatar name={mp.name} party={mp.party_abbr} />
      <div className="min-w-0 flex-1">
        <h3 className="font-semibold">
          <Link href={`/mp/${mp.slug}`} className="hover:underline">
            {mp.name}
          </Link>
        </h3>
        <p className="text-sm text-slate-600">{mp.party_abbr} - {mp.constituency}, {mp.state}</p>
        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          <span className="badge bg-slate-50">Attendance {mp.attendance_pct}%</span>
          <span className="badge bg-slate-50">Assets Rs {mp.declared_assets_cr} Cr</span>
          <span className="badge bg-slate-50">Cases {mp.criminal_cases}</span>
        </div>
        <div className="mt-3">
          <SourceBadge label="MyNeta / ADR" href="https://www.myneta.info" />
        </div>
      </div>
    </article>
  );
}
